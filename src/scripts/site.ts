/**
 * Site-wide interactions, registered once and delegated at the document
 * level. Handlers query the *current* DOM on every event, so they keep
 * working after Astro's ClientRouter swaps page content during
 * view-transition navigations (no per-page scripts to re-run).
 */

const root = document.documentElement;

/* ---------------------------------------------------------------
   Theme toggle
   --------------------------------------------------------------- */

function toggleTheme() {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;

  try {
    localStorage.setItem('theme', next);
  } catch {
    // Ignore storage failures (private mode, disabled storage).
  }
}

/* ---------------------------------------------------------------
   Mobile article bar + outline pop-up
   --------------------------------------------------------------- */

function setTocOpen(open: boolean) {
  if (!document.getElementById('article-outline')) return;

  root.classList.toggle('toc-open', open);
  document
    .querySelector('[data-mobile-toc-button]')
    ?.setAttribute('aria-expanded', String(open));
  document.body.style.overflow = open ? 'hidden' : '';

  /* Sync the highlight with the current scroll position when the
     mobile pop-up opens (scroll events pause while it is open). */
  if (open) updateScrollspy();
}

function updateMobileBar() {
  const bar = document.querySelector('[data-mobile-toc-bar]');
  const title = document.querySelector('.entry-page-header h1');

  if (!bar || !title) return;

  /* Show once the title's top edge scrolls up to the bar line (72px).
     Using the top edge (not the bottom) means even short entries on
     tall tablet viewports can trigger it before max scroll. */
  bar.classList.toggle('is-visible', title.getBoundingClientRect().top < 72);
}

/* ---------------------------------------------------------------
   TOC scrollspy
   --------------------------------------------------------------- */

function updateScrollspy() {
  const links = document.querySelectorAll('[data-toc-link]');
  if (links.length === 0) return;

  let current: string | null = null;

  links.forEach((link) => {
    const slug = link.getAttribute('data-toc-link');
    if (!slug) return;

    const heading = document.getElementById(slug);
    if (heading && heading.getBoundingClientRect().top <= 120) {
      current = slug;
    }
  });

  /* At the very bottom of the page the last heading may never reach
     the probe line — highlight it anyway. */
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  if (maxScroll > 0 && scrollY >= maxScroll - 2 && links.length > 0) {
    current = links[links.length - 1].getAttribute('data-toc-link') ?? current;
  }

  links.forEach((link) => {
    link.classList.toggle('is-active', link.getAttribute('data-toc-link') === current);
  });
}

/* ---------------------------------------------------------------
   "Time for me" clock (diary home) — Asia/Jakarta, ticks every
   second; queried fresh each tick so it survives client navigations.
   --------------------------------------------------------------- */

const jakartaTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Jakarta',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function updateLocalTime() {
  const el = document.getElementById('local-time');
  if (el) el.textContent = jakartaTime.format(new Date());
}

setInterval(updateLocalTime, 1000);
updateLocalTime();

/* ---------------------------------------------------------------
   Delegated events (survive client-side navigations)
   --------------------------------------------------------------- */

document.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null;
  if (!target?.closest) return;

  if (target.closest('#theme-toggle')) {
    toggleTheme();
    return;
  }

  if (target.closest('[data-mobile-toc-button]')) {
    setTocOpen(!root.classList.contains('toc-open'));
    return;
  }

  if (target.closest('.toc-close') || target.closest('.toc-item a')) {
    setTocOpen(false);
    return;
  }

  const aside = document.getElementById('article-outline');
  if (aside && target === aside) {
    setTocOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setTocOpen(false);
});

let ticking = false;

function onScrollOrResize() {
  if (ticking) return;
  ticking = true;

  requestAnimationFrame(() => {
    updateMobileBar();
    updateScrollspy();
    ticking = false;
  });
}

addEventListener('scroll', onScrollOrResize, { passive: true });
addEventListener('resize', onScrollOrResize);

/* Re-evaluate after every client-side navigation (astro router event). */
document.addEventListener('astro:page-load', () => {
  setTocOpen(false);
  updateMobileBar();
  updateScrollspy();
  updateLocalTime();
});

updateMobileBar();
updateScrollspy();
