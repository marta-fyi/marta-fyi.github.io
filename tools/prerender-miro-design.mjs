#!/usr/bin/env node
/* Writes the miro.design story's text into work/miro-design/index.html, so the
   page has its content in the HTML before any JavaScript runs.

     node tools/prerender-miro-design.mjs          (build-miro-design.sh runs it)

   The page is a React build: its HTML is an empty #root, which left crawlers
   and AI assistants that read HTML without running scripts (most of them) with
   a title and nothing else. This renders the page the way a reader with
   reduced motion gets it -- the plain read, every line of the story in order --
   and writes that text, as plain semantic HTML, inside #root between the
   prerender markers. On load React replaces #root's contents with the story
   (createRoot clears its container), so nothing changes for anyone running
   JavaScript; an inline script in the head keeps the text off screen until it
   does. Without JavaScript the text is the page.

   No dependencies: it drives the Chrome that build-cv.sh already uses through
   the DevTools protocol, and serves the repo itself on a free local port. */
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const PAGE = "work/miro-design/index.html";
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const START = "<!-- prerender:start: tools/prerender-miro-design.mjs writes this; React replaces it on load -->";
const END = "<!-- prerender:end -->";

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg",
  ".woff2": "font/woff2", ".ico": "image/x-icon", ".pdf": "application/pdf", ".json": "application/json",
};

/* Runs in the page. Walks the rendered #root and keeps only what carries
   meaning: headings, paragraphs, lists, the details list and links. Wrappers
   are flattened; a block-level span or b inside a line becomes a word break. */
function serialize() {
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const attr = (s) => esc(s).replace(/"/g, "&quot;");
  const tidy = (s) => s.replace(/\s+/g, " ").trim();
  const SKIP = new Set(["SCRIPT", "STYLE", "svg", "SVG", "IMG", "PICTURE", "VIDEO", "CANVAS", "TEMPLATE", "SUMMARY", "IFRAME"]);
  const LINE = new Set(["H1", "H2", "H3", "H4", "H5", "H6", "P", "LI", "DT", "DD"]);
  const LIST = new Set(["OL", "UL", "DL", "NAV", "FOOTER"]);
  const skip = (el) => SKIP.has(el.tagName) || el.getAttribute("aria-hidden") === "true";
  const isInline = (el) => {
    const d = getComputedStyle(el).display;
    return d === "inline" || d === "contents" || el.tagName === "BR";
  };
  const inline = (n) => {
    let out = "";
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { out += esc(c.textContent); continue; }
      if (c.nodeType !== 1 || skip(c)) continue;
      const t = c.tagName;
      let s = inline(c);
      if (t === "A" && c.getAttribute("href")) s = s.trim() ? `<a href="${attr(c.getAttribute("href"))}">${tidy(s)}</a>` : "";
      else if (t === "B" || t === "STRONG") s = `<strong>${tidy(s)}</strong>`;
      else if (t === "EM" || t === "I") s = `<em>${tidy(s)}</em>`;
      else if (t === "BR") s = " ";
      out += isInline(c) ? s : ` ${s} `;
    }
    return out;
  };
  // a wrapper holding only text and inline pieces (or spans of them) is one line of its own
  const leaf = (el) => [...el.children].every((c) => skip(c) || isInline(c) ||
    ["A", "B", "SPAN"].includes(c.tagName) && [...c.children].every(isInline));
  const out = [];
  const walk = (el) => {
    for (const c of el.children) {
      if (skip(c)) continue;
      const t = c.tagName;
      if (LINE.has(t)) {
        const s = tidy(inline(c));
        if (s) out.push(`<${t.toLowerCase()}>${s}</${t.toLowerCase()}>`);
      } else if (LIST.has(t)) {
        const at = out.length;
        out.push(`<${t.toLowerCase()}>`);
        walk(c);
        if (out.length === at + 1) out.pop(); else out.push(`</${t.toLowerCase()}>`);
      } else if (t === "A" || t === "BUTTON" || (c.textContent.trim() && leaf(c))) {
        const s = tidy(inline({ childNodes: [c] }));
        if (s) out.push(`<p>${s}</p>`);
      } else walk(c);
    }
  };
  walk(document.getElementById("root"));
  return out.join("\n");
}

function serve() {
  return new Promise((resolve) => {
    const server = createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const file = normalize(join(SITE, p));
      if (!file.startsWith(SITE) || !existsSync(file) || !statSync(file).isFile()) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
      res.end(readFileSync(file));
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = () => fail(new Error("DevTools socket failed")); });
  let id = 0;
  const pending = new Map(), waiters = [];
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) {
      const { ok, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : ok(msg.result);
    } else if (msg.method) {
      for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].method === msg.method) waiters.splice(i, 1)[0].ok(msg.params);
    }
  };
  return {
    send: (method, params = {}) => new Promise((ok, fail) => {
      pending.set(++id, { ok, fail });
      ws.send(JSON.stringify({ id, method, params }));
    }),
    once: (method) => new Promise((ok) => waiters.push({ method, ok })),
    close: () => ws.close(),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  if (!existsSync(CHROME)) throw new Error(`Chrome not found at ${CHROME} (set CHROME=...)`);
  const html = readFileSync(join(SITE, PAGE), "utf8");
  const root = html.match(/<div id="root">[\s\S]*?<\/div>\n<\/body>/);
  if (!root) throw new Error(`${PAGE}: no <div id="root"> right before </body>`);

  const server = await serve();
  const url = `http://127.0.0.1:${server.address().port}/work/miro-design/`;
  const profile = mkdtempSync(join(tmpdir(), "prerender-"));
  // Chrome on this Mac doesn't exit by itself after headless work, so it's killed below.
  const chrome = spawn(CHROME, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
    "--no-first-run", "--no-default-browser-check", "--force-prefers-reduced-motion", "about:blank"], { stdio: "ignore" });
  try {
    let port;
    for (let i = 0; i < 100 && !port; i++) {
      await sleep(100);
      const f = join(profile, "DevToolsActivePort");
      if (existsSync(f)) port = readFileSync(f, "utf8").split("\n")[0].trim();
    }
    if (!port) throw new Error("Chrome didn't open a DevTools port");
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = targets.find((t) => t.type === "page");
    const c = await cdp(page.webSocketDebuggerUrl);
    await c.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await c.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await c.send("Page.enable");
    const loaded = c.once("Page.loadEventFired");
    await c.send("Page.navigate", { url });
    await loaded;
    // Ready once React has replaced the old prerender and the closing text is there.
    let ready = false;
    for (let i = 0; i < 150 && !ready; i++) {
      const r = await c.send("Runtime.evaluate", {
        expression: `!document.querySelector('#root .md-prerender') && !!document.querySelector('#root dl') && document.getElementById('root').innerText.length > 500`,
        returnByValue: true,
      });
      ready = r.result.value === true;
      if (!ready) await sleep(100);
    }
    if (!ready) throw new Error("the story didn't render within 15 s");
    await sleep(500);
    const r = await c.send("Runtime.evaluate", { expression: `(${serialize})()`, returnByValue: true });
    if (r.exceptionDetails) throw new Error("serializer failed: " + r.exceptionDetails.text);
    c.close();
    const body = r.result.value;
    const lines = body.split("\n").length;
    if (!/<h1>/.test(body) || !/<dl>/.test(body) || lines < 20) throw new Error(`implausible prerender (${lines} lines):\n${body}`);

    const block = `<div id="root">${START}\n<main class="md-prerender">\n${body}\n</main>\n${END}</div>\n</body>`;
    const next = html.replace(root[0], () => block);
    if (next === html) {
      console.log(`${PAGE}: prerender unchanged (${lines} lines)`);
    } else {
      writeFileSync(join(SITE, PAGE), next);
      console.log(`${PAGE}: prerender written (${lines} lines, ${html.length} -> ${next.length} bytes)`);
    }
  } finally {
    chrome.kill("SIGKILL");
    server.close();
    await sleep(300);
    rmSync(profile, { recursive: true, force: true });
  }
}

main().catch((e) => { console.error("prerender-miro-design:", e.message); process.exit(1); });
