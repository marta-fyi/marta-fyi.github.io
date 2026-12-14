// The mascot never moves on its own (14 Dec 2026): fixed at the bottom, still.
const mark = document.querySelector('.spinner');

// Email copies to the clipboard; the glyph confirms it briefly.
const copyBtn = document.querySelector('.copy');
const copyStatus = document.querySelector('footer [role="status"]');
let resetGlyph;
copyBtn?.addEventListener('click', async () => {
  const text = copyBtn.dataset.clip;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Older browsers, or a non-secure context.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
  }
  copyBtn.dataset.copied = '';
  copyStatus.textContent = 'Email address copied';
  clearTimeout(resetGlyph);
  resetGlyph = setTimeout(() => {
    delete copyBtn.dataset.copied;
    copyStatus.textContent = '';
  }, 1600);
});

// The mascot on the homepage: a click turns it once, a full spin, and takes a
// scrolled page (a phone) back to the top. The href="#top" anchor is the no-JS
// fallback; this keeps the hash out of the URL. On a case study it is a plain
// link home.
const toTop = document.querySelector('.home[href="#top"]');
toTop?.addEventListener('click', event => {
  event.preventDefault();
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mark && !still) {
    mark.classList.remove('is-spinning');
    void mark.offsetWidth;   // restart the turn on a click mid-spin
    mark.classList.add('is-spinning');
  }
  if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
});
mark?.addEventListener('animationend', () => mark.classList.remove('is-spinning'));

// Homepage nudge: after five seconds without scrolling, a blinking arrow says
// there is more below. Any scroll hides it and restarts the wait; at the bottom
// it stays away. Clicking moves down a screen and the snap picks the section.
const nudge = document.querySelector('.nudge');
if (nudge) {
  let idle;
  const atBottom = () =>
    window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2;
  const wait = () => {
    nudge.hidden = true;
    clearTimeout(idle);
    idle = setTimeout(() => { nudge.hidden = atBottom(); }, 5000);
  };
  window.addEventListener('scroll', wait, { passive: true });
  wait();
  nudge.addEventListener('click', () => {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({ top: window.innerHeight, behavior: smooth ? 'smooth' : 'auto' });
  });
}
