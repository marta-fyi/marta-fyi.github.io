#!/usr/bin/env node
/* Builds what search engines and AI assistants read alongside the pages, from
   the pages themselves, so none of it is a second copy to keep in step:

     sitemap.xml     every public page, plus the CV
     llms.txt        a short index: who, what, where (llmstxt.org)
     llms-full.txt   the text of every public page, as Markdown
     JSON-LD         each page's Schema.org block, between the ld markers
                     in its <head> (Person / ProfilePage / WebSite on the
                     homepage, CreativeWork on each case study)

     node tools/build-crawl.mjs           write them
     node tools/build-crawl.mjs --check   exit 1 if any is out of date

   Run it after changing any page's copy or links, adding a case study, or
   rebuilding the CV or miro.design (build-miro-design.sh runs it). No
   dependencies.

   Pages are found the way a crawler finds them: from the homepage, following
   root-relative links to HTML files in this repo, in the order they appear.
   Pages marked noindex (cv.html, 404.html) stay out. The CV is in as its PDF,
   with its text taken from cv.html, the page tools/build-cv.sh prints it from.
   miro.design's text is the prerender tools/prerender-miro-design.mjs writes
   into its #root. Nothing here invents copy: every line comes from a page. */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "https://marta.fyi";
const CV = { path: "/assets/marta-domingo-cv.pdf", source: "cv.html" };
const LD_START = "<!-- ld:start: tools/build-crawl.mjs writes this from the page -->";
const LD_END = "<!-- ld:end -->";
const CHECK = process.argv.includes("--check");

/* ---------- a small HTML parser: strict, so a malformed page fails loudly ---------- */

const VOID = new Set("area base br col embed hr img input link meta source track wbr".split(" "));
const ENT = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "’", lsquo: "‘",
  ldquo: "“", rdquo: "”", hellip: "…", rarr: "→", larr: "←", middot: "·",
  ndash: "–", mdash: "—", eacute: "é", aacute: "á", iacute: "í", oacute: "ó",
  uacute: "ú", ntilde: "ñ", ccedil: "ç", agrave: "à", egrave: "è", times: "×",
};
function decode(s, where) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1));
    if (!(e in ENT)) throw new Error(`${where}: unknown entity ${m} (add it to ENT in build-crawl.mjs)`);
    return ENT[e];
  });
}
function parse(html, where) {
  const root = { tag: "#root", attrs: {}, kids: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const text = (s) => { if (s) top().kids.push({ text: decode(s, where) }); };
  const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/([a-z][\w-]*)\s*>|<([a-z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/gi;
  let last = 0, m;
  while ((m = re.exec(html))) {
    text(html.slice(last, m.index));
    last = re.lastIndex;
    if (m[1]) {
      const t = m[1].toLowerCase();
      if (top().tag !== t) throw new Error(`${where}: </${t}> where <${top().tag}> is open (byte ${m.index})`);
      stack.pop();
    } else if (m[2]) {
      const t = m[2].toLowerCase(), attrs = {};
      for (const a of m[3].matchAll(/([^\s=\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g))
        attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? "", where);
      const el = { tag: t, attrs, kids: [] };
      top().kids.push(el);
      if (t === "script" || t === "style") {
        const end = html.indexOf(`</${t}>`, last);
        if (end < 0) throw new Error(`${where}: unclosed <${t}>`);
        el.kids.push({ text: html.slice(last, end) });
        re.lastIndex = last = end + t.length + 3;
      } else if (!VOID.has(t) && !m[4]) stack.push(el);
    }
  }
  text(html.slice(last));
  if (stack.length !== 1) throw new Error(`${where}: <${top().tag}> never closed`);
  return root;
}

const isEl = (n) => n && n.tag;
const classes = (n) => (n.attrs?.class || "").split(/\s+/);
const hasClass = (n, c) => isEl(n) && classes(n).includes(c);
function* walk(n) { for (const k of n.kids || []) { yield k; if (isEl(k)) yield* walk(k); } }
const findAll = (n, pred) => [...walk(n)].filter((k) => isEl(k) && pred(k));
const find = (n, pred) => findAll(n, pred)[0];
const byTag = (t) => (k) => k.tag === t;
function plain(n) { // text as a reader sees it: no scripts, labelled SVGs and alt text included
  if (!isEl(n)) return n.text;
  if (n.tag === "script" || n.tag === "style") return "";
  if (n.tag === "svg") return n.attrs.role === "img" && n.attrs["aria-label"] ? ` ${n.attrs["aria-label"]} ` : "";
  if (n.tag === "img") return n.attrs.alt || "";
  if (n.tag === "br") return " ";
  return n.kids.map(plain).join("");
}
const squash = (s) => s.replace(/[\s ]+/g, " ").trim();
const textOf = (n) => squash(plain(n));

/* ---------- HTML to Markdown, for the shapes these pages use ---------- */

const BLOCK = new Set("address article aside blockquote details dd div dl dt figcaption figure footer form h1 h2 h3 h4 h5 h6 header li main nav ol p section summary table ul".split(" "));
const DROP = new Set(["script", "style", "nav", "footer", "summary", "template", "iframe", "canvas", "video"]);
const mdEscape = (s) => s.replace(/([\\`*\[\]])/g, "\\$1");

function dropped(n) {
  if (!isEl(n)) return false;
  if (DROP.has(n.tag) || n.attrs["aria-hidden"] === "true") return true;
  if (n.tag === "a" && (n.attrs.href || "").startsWith("#")) return true; // skip links, back to top
  return false;
}

function inline(n, base, inHeading) {
  if (!isEl(n)) return mdEscape(n.text.replace(/[\s ]+/g, " "));
  if (dropped(n)) return "";
  if (n.tag === "br") return " ";
  if (n.tag === "svg") return n.attrs.role === "img" && n.attrs["aria-label"] ? ` ${mdEscape(n.attrs["aria-label"])} ` : "";
  if (n.tag === "img") {
    const alt = squash(n.attrs.alt || "");
    if (!alt) return "";
    return inHeading ? mdEscape(alt) : `![${mdEscape(alt)}](${new URL(n.attrs.src, base).href})`;
  }
  const inner = n.kids.map((k) => inline(k, base, inHeading)).join("");
  const t = squash(inner);
  if (!t) return n.kids.some((k) => !isEl(k) && /\s/.test(k.text)) ? " " : "";
  if (n.tag === "a" && n.attrs.href && !inHeading) return `[${t}](${new URL(n.attrs.href, base).href})`;
  if (n.tag === "strong" || n.tag === "b") return `**${t}**`;
  if (n.tag === "em" || n.tag === "i") return `*${t}*`;
  return inner;
}
const inlineOf = (n, base, h) => squash(inline(n, base, h));

/* A list item reads as one line: its parts joined with " · " (dates · title ·
   school), images on their own lines under it, sub-lists indented. */
function listItem(li, base, indent, marker) {
  const parts = [""], images = [], subs = [];
  for (const k of li.kids) {
    if (dropped(k)) continue;
    if (isEl(k) && (k.tag === "ul" || k.tag === "ol")) subs.push(list(k, base, indent + "  "));
    else if (isEl(k) && k.tag === "img") { const s = inline(k, base, false); if (s) images.push(s); }
    else if (isEl(k) && BLOCK.has(k.tag)) parts.push(inlineOf(k, base, false), "");
    else parts[parts.length - 1] += inline(k, base, false);
  }
  const line = parts.map(squash).filter(Boolean).join(" · ");
  const under = indent + " ".repeat(marker.length + 1);
  return [`${indent}${marker} ${line}`, ...images.map((s) => under + s), ...subs].join("\n");
}
function list(n, base, indent = "") {
  let i = 0;
  return n.kids.filter((k) => isEl(k) && k.tag === "li" && !dropped(k))
    .map((li) => listItem(li, base, indent, n.tag === "ol" ? `${++i}.` : "-")).join("\n");
}

// A page's h1 is its section's "# title" in llms-full.txt, so levels stay as they are.
function blocks(n, base, out = [], shift = 0) {
  let run = "";
  const flush = () => { const s = squash(run); if (s) out.push(s); run = ""; };
  for (const k of n.kids) {
    if (!isEl(k)) { run += inline(k, base, false); continue; }
    if (dropped(k)) continue;
    if (!BLOCK.has(k.tag) && k.tag !== "img") { run += inline(k, base, false); continue; }
    flush();
    const h = /^h([1-6])$/.exec(k.tag);
    if (h) { const s = inlineOf(k, base, true); if (s) out.push(`${"#".repeat(Math.min(6, +h[1] + shift))} ${s}`); }
    else if (k.tag === "p" || k.tag === "figcaption" || k.tag === "blockquote") { const s = inlineOf(k, base, false); if (s) out.push(k.tag === "blockquote" ? `> ${s}` : s); }
    else if (k.tag === "img") { const s = inline(k, base, false); if (s) out.push(s); }
    else if (k.tag === "ul" || k.tag === "ol") { const s = list(k, base); if (s) out.push(s); }
    else if (k.tag === "dl") { const s = definitions(k).map(([t, d]) => `- **${mdEscape(t)}:** ${mdEscape(d)}`).join("\n"); if (s) out.push(s); }
    else {
      if (k.attrs.role === "region" && k.attrs["aria-label"]) out.push(`${"#".repeat(2 + shift)} ${k.attrs["aria-label"]}`);
      blocks(k, base, out, shift);
    }
  }
  flush();
  return out;
}

function definitions(dl) {
  const pairs = [];
  for (const k of walk(dl)) {
    if (!isEl(k)) continue;
    if (k.tag === "dt") pairs.push([textOf(k), ""]);
    if (k.tag === "dd" && pairs.length) pairs[pairs.length - 1][1] = squash(`${pairs[pairs.length - 1][1]} ${textOf(k)}`);
  }
  return pairs;
}

/* ---------- the site ---------- */

function fileFor(path) {
  if (path.endsWith("/")) path += "index.html";
  const f = join(SITE, path);
  if (existsSync(f) && statSync(f).isFile()) return path.slice(1);
  if (existsSync(f) && statSync(f).isDirectory() && existsSync(join(f, "index.html"))) return null; // reached only via a redirect
  return undefined;
}

function load(file) {
  const html = readFileSync(join(SITE, file), "utf8");
  const doc = parse(html, file);
  const head = find(doc, byTag("head")), body = find(doc, byTag("body"));
  const meta = (attr, v) => find(head, (k) => k.tag === "meta" && k.attrs[attr] === v)?.attrs.content || "";
  return {
    file, html, doc, head, body,
    title: textOf(find(head, byTag("title"))),
    description: meta("name", "description"),
    robots: meta("name", "robots"),
    image: meta("property", "og:image"),
    canonical: find(head, (k) => k.tag === "link" && k.attrs.rel === "canonical")?.attrs.href || "",
  };
}

function crawl() {
  const pages = new Map(), docs = new Map(), elsewhere = new Map(), names = new Map();
  const queue = ["/"];
  while (queue.length) {
    const path = queue.shift();
    if (pages.has(path)) continue;
    const page = load(fileFor(path));
    page.path = path;
    pages.set(path, page);
    if (/noindex/i.test(page.robots)) throw new Error(`${page.file} is linked but marked noindex`);
    const url = ORIGIN + path;
    if (page.canonical !== url) throw new Error(`${page.file}: canonical is "${page.canonical}", expected ${url}`);
    for (const a of findAll(page.body, (k) => k.tag === "a" && k.attrs.href)) {
      const u = new URL(a.attrs.href, url);
      if (u.origin !== ORIGIN || u.pathname === path && !u.search) continue;
      const file = fileFor(u.pathname), label = textOf(a);
      if (file === undefined) { // served from another repo (marta.fyi/<repo>/), e.g. the Chicho app
        if (!elsewhere.has(u.href)) elsewhere.set(u.href, { label, from: path });
      } else if (file === null) { // a folder without its slash: Pages redirects to the slash
        queue.push(u.pathname + "/");
      } else if (file.endsWith(".html")) {
        if (!names.has(u.pathname) && label) names.set(u.pathname, label);
        queue.push(u.pathname);
      } else if (!docs.has(u.pathname)) docs.set(u.pathname, { file, label, type: a.attrs.type || "" });
    }
  }
  return { pages: [...pages.values()], docs, elsewhere, names };
}

// Today's date when the files have uncommitted changes (or are about to: changing
// says this run will rewrite one), else the date of their last commit.
function lastmod(files, changing = false) {
  const git = (...a) => execFileSync("git", ["-C", SITE, ...a], { encoding: "utf8" }).trim();
  if (changing || git("status", "--porcelain", "--", ...files)) return new Date().toLocaleDateString("sv-SE");
  return git("log", "-1", "--format=%cs", "--", ...files) || new Date().toLocaleDateString("sv-SE");
}

/* ---------- what each page says about itself ---------- */

function homeFacts(home) {
  const ledes = findAll(home.body, (k) => k.tag === "p" && hasClass(k, "lede")).map(textOf);
  const groups = findAll(home.body, (k) => hasClass(k, "group")).map((g) => ({
    heading: textOf(find(g, byTag("h2"))),
    markdown: blocks({ kids: g.kids.filter((k) => !(isEl(k) && k.tag === "h2")) }, ORIGIN + "/").join("\n\n"),
    node: g,
  }));
  const exp = groups.find((g) => g.heading === "Experience");
  const run = exp && find(exp.node, (k) => hasClass(k, "run"));
  const role = run && find(run, (k) => k.tag === "li" && find(k, (d) => hasClass(d, "dates")));
  if (!role) throw new Error("index.html: no Experience entry to take the current role from");
  const current = {
    org: textOf(find(run, (k) => hasClass(k, "org"))),
    title: textOf(find(role, byTag("h3"))),
    dates: textOf(find(role, (k) => hasClass(k, "dates"))),
  };
  const footer = find(home.body, byTag("footer"));
  const email = find(footer, (k) => k.attrs["data-clip"]?.includes("@"))?.attrs["data-clip"];
  const links = findAll(footer, (k) => k.tag === "a" && k.attrs.href)
    .map((a) => ({ label: textOf(a), href: new URL(a.attrs.href, ORIGIN + "/").href, type: a.attrs.type || "" }));
  const name = textOf(find(home.body, byTag("h1")));
  // where she is: the about text if it says, else the summary ("…based in Barcelona.")
  const place = /based in ([A-Z][\p{L} ]*?)[.,]/u.exec([...ledes, home.description || HOME_SUMMARY].join(" "))?.[1];
  return { name, ledes, groups, current, email, links, place };
}

function studyFacts(page) {
  const main = find(page.body, byTag("main")) || page.body;
  const dl = find(main, byTag("dl"));
  const details = dl ? Object.fromEntries(definitions(dl)) : {};
  // the first paragraph after the details that isn't just a link (View live): the about text's opening
  let about = "";
  if (dl) {
    const all = [...walk(main)], i = all.indexOf(dl);
    for (const k of all.slice(i)) {
      if (!isEl(k) || k.tag !== "p") continue;
      const links = findAll(k, byTag("a")).map(textOf).join("");
      const t = textOf(k);
      if (t && t !== links) { about = t; break; }
    }
  }
  return { main, details, about };
}

/* The homepage's one-line summary, for llms.txt and its JSON-LD. The pages carry no description of their own any more
   (Marta, 14 Dec 2026: link previews show only the title and the mascot), so the summary lives here. */
const HOME_SUMMARY = "Marta Domingo is a designer based in Barcelona. Design Manager for Core Experiences and AI Platform at Miro.";

const ld = (graph) => JSON.stringify({ "@context": "https://schema.org", "@graph": graph }, null, 2).replace(/<\//g, "<\\/");

function personNode(h) {
  const p = {
    "@type": "Person", "@id": `${ORIGIN}/#person`, name: h.name, url: `${ORIGIN}/`,
    description: h.ledes[0],
  };
  if (/present/i.test(h.current.dates)) {
    p.jobTitle = h.current.title;
    p.worksFor = { "@type": "Organization", name: h.current.org };
  }
  if (h.place) p.homeLocation = { "@type": "Place", name: h.place };
  if (h.email) p.email = `mailto:${h.email}`;
  const same = h.links.filter((l) => new URL(l.href).origin !== ORIGIN).map((l) => l.href);
  if (same.length) p.sameAs = same;
  return p;
}

function homeLd(home, h, studies) {
  return ld([
    { "@type": "WebSite", "@id": `${ORIGIN}/#website`, url: `${ORIGIN}/`, name: h.name, inLanguage: "en", publisher: { "@id": `${ORIGIN}/#person` } },
    {
      "@type": "ProfilePage", "@id": `${ORIGIN}/#profile`, url: `${ORIGIN}/`, name: h.name, description: home.description || HOME_SUMMARY,
      inLanguage: "en", isPartOf: { "@id": `${ORIGIN}/#website` }, mainEntity: { "@id": `${ORIGIN}/#person` },
      hasPart: studies.map((s) => ({ "@id": `${ORIGIN}${s.path}#work` })),
    },
    personNode(h),
  ]);
}

function studyLd(s, h) {
  const work = {
    "@type": "CreativeWork", "@id": `${ORIGIN}${s.path}#work`, name: s.name, url: ORIGIN + s.path,
    mainEntityOfPage: ORIGIN + s.path, description: s.description || undefined, inLanguage: "en",
    author: { "@id": `${ORIGIN}/#person` }, isPartOf: { "@id": `${ORIGIN}/#website` },
  };
  if (s.image) work.image = s.image;
  if (/^\d{4}$/.test(s.facts.details.Timeline || "")) work.dateCreated = s.facts.details.Timeline;
  return ld([work, { "@type": "Person", "@id": `${ORIGIN}/#person`, name: h.name, url: `${ORIGIN}/` }]);
}

function withLd(page, json) {
  const block = `${LD_START}\n<script type="application/ld+json">\n${json}\n</script>\n${LD_END}`;
  const at = page.html.indexOf(LD_START), end = page.html.indexOf(LD_END);
  if (at >= 0 && end > at) return page.html.slice(0, at) + block + page.html.slice(end + LD_END.length);
  const anchor = page.html.match(/<meta name="twitter:card"[^>]*>\n/);
  if (!anchor) throw new Error(`${page.file}: no ld markers and no twitter:card meta to put them after`);
  return page.html.replace(anchor[0], () => anchor[0] + block + "\n");
}

/* ---------- the files ---------- */

function pageMarkdown(page, name) {
  const out = blocks(page.facts?.main || page.body, ORIGIN + page.path);
  // the page's h1 is already the section's title (cv.html's "Marta Domingo" sits inside "marta domingo \u2014 CV", case aside)
  if (/^# /.test(out[0] || "") && name.toLowerCase().includes(out[0].slice(2).toLowerCase())) out.shift();
  return out;
}

function build() {
  const { pages, docs, elsewhere, names } = crawl();
  const [home, ...rest] = pages;
  const h = homeFacts(home);
  // a case study's name is its own title's ("HP PrintOS Production Hub — Marta Domingo"); the homepage's link text can be shorter
  const studies = rest.map((p) => ({ ...p, name: p.title.split(" — ")[0] || names.get(p.path), facts: studyFacts(p) }));
  const cvDoc = docs.get(CV.path);
  if (!cvDoc) throw new Error(`the CV (${CV.path}) isn't linked from any page`);
  const cvPage = { ...load(CV.source), path: CV.path };
  const files = new Map();

  // JSON-LD into each page
  files.set(home.file, withLd(home, homeLd(home, h, studies)));
  for (const s of studies) files.set(s.file, withLd(s, studyLd(s, h)));

  // sitemap.xml
  const pageFiles = (p) => (p.path === "/" ? [p.file] : [dirname(p.file) + "/"]);
  const urls = [
    ...pages.map((p) => ({ loc: ORIGIN + p.path, lastmod: lastmod(pageFiles(p), files.get(p.file) !== p.html) })),
    ...[...docs.entries()].map(([path, d]) => ({ loc: ORIGIN + path, lastmod: lastmod([d.file]) })),
  ];
  files.set("sitemap.xml", [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`),
    "</urlset>", "",
  ].join("\n"));

  // llms.txt
  const cvFacts = cvPage.body ? findAll(find(cvPage.body, (k) => hasClass(k, "profile")) || { kids: [] }, byTag("p")).map(textOf) : [];
  const summary = (s) => {
    const d = s.facts.details;
    const facts = ["Role", "Focus", "Timeline"].filter((k) => d[k]).map((k) => `${k}: ${d[k]}.`).join(" ");
    return [facts, s.facts.about || s.description].filter(Boolean).join(" ");
  };
  const focus = studies.filter((s) => s.facts.details.Focus).map((s) => `${s.facts.details.Focus} (${s.name})`);
  const link = (label, href) => `[${mdEscape(label)}](${href})`;
  const llms = [
    `# ${h.name}`, "",
    `> ${home.description || HOME_SUMMARY}`, "",
    h.ledes[0], "",
    ...(cvFacts.length ? [`From her CV: ${cvFacts.join(" ")}`, ""] : []),
    `Current role: ${h.current.title}, ${h.current.org} (${h.current.dates}).`, "",
    ...(focus.length ? [`Areas of focus, as her case studies name them: ${focus.join("; ")}.`, ""] : []),
    "## Case studies", "",
    ...studies.map((s) => `- ${link(s.name, ORIGIN + s.path)}${summary(s) ? ": " + summary(s) : ""}`),
    ...[...elsewhere.entries()].map(([href, e]) => `- ${link(e.label, href)}: linked from the ${studies.find((s) => s.path === e.from)?.name || e.from} case study.`),
    "",
    ...h.groups.flatMap((g) => [`## ${g.heading}`, "", g.markdown, ""]),
    "## About and contact", "",
    `- ${link(h.name, ORIGIN + "/")}: the homepage, with ${h.groups.map((g) => g.heading).join(", ")}.`,
    ...h.links.map((l) => `- ${link(l.label + (/pdf/.test(l.type) ? " (PDF)" : ""), l.href)}`),
    ...(h.email ? [`- Email: ${h.email}`] : []),
    "",
    "## Optional", "",
    `- ${link("Full text of every page", ORIGIN + "/llms-full.txt")}: the pages above and the CV, as Markdown.`,
    `- ${link("Sitemap", ORIGIN + "/sitemap.xml")}`,
    "",
  ];
  files.set("llms.txt", llms.join("\n"));

  // llms-full.txt
  const section = (title, url, description, body) =>
    [`# ${title}`, "", `URL: ${url}`, ...(description ? ["", `> ${description}`] : []), "", ...body.flatMap((b) => [b, ""])].join("\n");
  const contact = [
    "## Contact",
    [...(h.email ? [`- Email: ${h.email}`] : []), ...h.links.map((l) => `- ${link(l.label + (/pdf/.test(l.type) ? " (PDF)" : ""), l.href)}`)].join("\n"),
  ];
  const full = [
    `# ${h.name}: the text of marta.fyi`, "",
    `> Every public page on ${ORIGIN}, as Markdown, in the order the site links them, then the CV. Generated from the pages; they are the source. Index: ${ORIGIN}/llms.txt`, "",
    "---", "",
    section(h.name, ORIGIN + "/", home.description, [...pageMarkdown(home, h.name), ...contact]),
    ...studies.flatMap((s) => ["---", "", section(s.name, ORIGIN + s.path, s.description, pageMarkdown(s, s.name))]),
    "---", "",
    section(cvPage.title, ORIGIN + CV.path, "", pageMarkdown({ ...cvPage, facts: { main: find(cvPage.body, byTag("main")) } }, cvPage.title)),
  ];
  files.set("llms-full.txt", full.join("\n").replace(/\n{3,}/g, "\n\n"));

  return files;
}

const files = build();
let stale = 0;
for (const [file, content] of files) {
  const path = join(SITE, file);
  const now = existsSync(path) ? readFileSync(path, "utf8") : null;
  if (now === content) continue;
  stale++;
  if (CHECK) { console.log(`out of date: ${file}`); continue; }
  // a page may only ever change inside its ld block
  const outside = (s) => s.replace(/<!-- ld:start[\s\S]*?<!-- ld:end -->\n?/, "");
  if (now && file.endsWith(".html") && outside(now) !== outside(content)) throw new Error(`${file}: would change outside the ld block; not writing`);
  writeFileSync(path, content);
  console.log(`wrote ${file} (${content.length} bytes)`);
}
if (CHECK && stale) { console.log("run: node tools/build-crawl.mjs"); process.exit(1); }
if (!stale) console.log("crawl files up to date");
