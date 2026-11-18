/**
 * main.js — Anuradha Dulal Portfolio
 *
 * Modules (all self-contained, no external dependencies):
 *   1. Cursor       — custom dot + lagging ring cursor
 *   2. Navbar       — frosted-glass effect on scroll
 *   3. MobileMenu   — hamburger / drawer open & close
 *   + Theme toggle, typing effect, particles, scroll spy (further down)
 *   4. ScrollReveal — fade-in elements when they enter the viewport
 *   5. SkillBars    — animate progress bars on scroll
 *   6. HeroChips    — staggered entrance for the tech chips
 *   7. ContactForm  — basic validation + mock send with toast
 */

'use strict';

/* ── 1. Cursor ─────────────────────────────────────────────────
   Two elements:
   • #cursor-dot  — snaps to mouse position instantly
   • #cursor-ring — lerp-follows the dot for a lag effect

   The ring grows when hovering interactive elements via
   the .cursor-grow class on <body>.
   ──────────────────────────────────────────────────────────── */
function initCursor() {
  const dot  = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  // Skip on touch / very small screens (CSS also hides the elements)
  if (!dot || !ring || window.matchMedia('(max-width: 420px)').matches) return;

  let mouseX = 0, mouseY = 0;   // current mouse position
  let ringX  = 0, ringY  = 0;   // ring's smoothed position

  // Track mouse — move the dot immediately
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.left = mouseX + 'px';
    dot.style.top  = mouseY + 'px';
  });

  // Lerp helper — smooth interpolation between two values
  function lerp(from, to, factor) {
    return from + (to - from) * factor;
  }

  // rAF loop — ring chases the dot at 12% per frame
  function animateRing() {
    ringX = lerp(ringX, mouseX, 0.12);
    ringY = lerp(ringY, mouseY, 0.12);
    ring.style.left = ringX + 'px';
    ring.style.top  = ringY + 'px';
    requestAnimationFrame(animateRing);
  }

  animateRing();

  // Grow the ring when hovering cards / buttons / links
  const hoverTargets = document.querySelectorAll('a, button, .project-card, .skill-card');

  hoverTargets.forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-grow'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-grow'));
  });
}


// ── 2. Navbar ─────────────────────────────
function initNavbar() {
  const nav = document.getElementById('nav');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    nav.classList.toggle('stuck', window.scrollY > 50);
  }, { passive: true });
}


/* ── 3. MobileMenu ─────────────────────────────────────────────
   Toggles .open on both the hamburger button and the full-screen
   drawer. Locks body scroll while the drawer is open.
   Closes when any drawer link is clicked.
   ──────────────────────────────────────────────────────────── */
function initMobileMenu() {
  const ham    = document.getElementById('ham');
  const drawer = document.getElementById('drawer');
  if (!ham || !drawer) return;

  function openMenu() {
    ham.classList.add('open');
    drawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    ham.classList.remove('open');
    drawer.classList.remove('open');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    drawer.classList.contains('open') ? closeMenu() : openMenu();
  }

  ham.addEventListener('click', toggleMenu);

  // Close on any nav link click inside the drawer
  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}


/* ── 4. ScrollReveal ───────────────────────────────────────────
   Uses IntersectionObserver to add .up to elements with
   .sr / .sr-left / .sr-right once they enter the viewport.

   Each element is unobserved after revealing — no wasted cycles.
   ──────────────────────────────────────────────────────────── */
function initScrollReveal() {
  const targets = document.querySelectorAll('.sr, .sr-left, .sr-right');
  if (!targets.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('up');
        observer.unobserve(entry.target); // fire once only
      }
    });
  }, { threshold: 0.13 });

  targets.forEach((el) => observer.observe(el));
}


/* ── 5. SkillBars ──────────────────────────────────────────────
   Each .bar-fill has a data-w attribute (e.g. data-w="85").
   The bar width stays at 0 until the element scrolls into view,
   then CSS transition animates it to the target percentage.
   ──────────────────────────────────────────────────────────── */
function initSkillBars() {
  const bars = document.querySelectorAll('.bar-fill');
  if (!bars.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.width = entry.target.dataset.w + '%';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  bars.forEach((bar) => observer.observe(bar));
}


/* ── 7. ContactForm ────────────────────────────────────────────
   Validates name, email, and message fields.
   Simulates an async send (1.4 s delay) then shows a toast.
   Resets the form after 4 s.

   Note: wire this up to a real backend / Formspree / EmailJS
   by replacing the setTimeout block with an actual fetch() call.
   ──────────────────────────────────────────────────────────── */
function initContactForm() {
  const btn   = document.getElementById('sendBtn');
  const toast = document.getElementById('toast');
  if (!btn || !toast) return;

  // Read and trim a field by id
  function field(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : '';
  }

  // Reset the form fields back to empty
  function resetFields() {
    ['name', 'email', 'subject', 'message'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  }

  btn.addEventListener('click', () => {
    const name    = field('name');
    const email   = field('email');
    const message = field('message');

    if (!name || !email || !message) {
      alert('Please fill in your name, email, and message.');
      return;
    }

    // Show loading state
    btn.disabled   = true;
    btn.innerHTML  = '<i class="fa-solid fa-spinner fa-spin"></i> Sending…';

    // Simulate network delay — replace with real API call here
    setTimeout(() => {
      btn.innerHTML        = '<i class="fa-solid fa-check"></i> Sent!';
      toast.style.display  = 'block';

      // Reset after 4 s
      setTimeout(() => {
        btn.disabled   = false;
        btn.innerHTML  = '<i class="fa-solid fa-paper-plane"></i> Send Message';
        toast.style.display = 'none';
        resetFields();
      }, 4000);

    }, 1400);
  });
}


/* ── Theme toggle ──────────────────────────────────────────────
   Dark is the default (:root). Light = class "light" on <body>.
   The choice is saved in localStorage so it survives a refresh. */
function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const KEY = 'portfolio-theme';

  function apply(theme, save) {
    const light = theme === 'light';
    document.body.classList.toggle('light', light);
    btn.textContent = light ? '☀️' : '🌙';          // shows the current theme
    btn.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    btn.title = btn.getAttribute('aria-label');
    if (save) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
    document.dispatchEvent(new Event('themechange')); // lets the particles recolour
  }

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  apply(saved || (systemDark ? 'dark' : 'light'), false);

  btn.addEventListener('click', () => {
    const root = document.documentElement;
    root.classList.add('theme-transition');           // smooth fade, removed below
    apply(document.body.classList.contains('light') ? 'dark' : 'light', true);
    setTimeout(() => root.classList.remove('theme-transition'), 500);
  });
}

/* ── Typing effect ─────────────────────────────────────────────
   Types a role, pauses, deletes it, then moves to the next one. */
function initTyping() {
  const el = document.getElementById('typed');
  if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const roles = ['Web Development', 'UI/UX Design', 'QA Testing', 'SEO & Blogging'];
  let role = 0, chars = 0, deleting = false;

  function tick() {
    const word = roles[role];
    chars += deleting ? -1 : 1;
    el.textContent = word.slice(0, chars);
    let delay = deleting ? 45 : 90;
    if (!deleting && chars === word.length) { deleting = true; delay = 1400; }
    else if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; delay = 350; }
    setTimeout(tick, delay);
  }
  el.textContent = '';
  tick();
}

/* ── Particle network (hero background) ────────────────────────
   Dots drift slowly; nearby dots are joined by faint lines.
   Pauses when the hero is off-screen to save battery. */
function initParticles() {
  const canvas = document.getElementById('particles');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = canvas.getContext('2d');
  const LINK = 130;                                   // max distance for a line
  let dots = [], w = 0, h = 0, rgb = '232,144,122', running = false, frame;

  const readColor = () => { rgb = getComputedStyle(document.body).getPropertyValue('--particle').trim() || rgb; };

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(70, Math.floor((w * h) / 16000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: 1.5 + Math.random() * 1.5
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},0.55)`; ctx.fill();
    }
    for (let i = 0; i < dots.length; i++) {
      for (let k = i + 1; k < dots.length; k++) {
        const dist = Math.hypot(dots[i].x - dots[k].x, dots[i].y - dots[k].y);
        if (dist < LINK) {
          ctx.strokeStyle = `rgba(${rgb},${0.25 * (1 - dist / LINK)})`;
          ctx.beginPath(); ctx.moveTo(dots[i].x, dots[i].y); ctx.lineTo(dots[k].x, dots[k].y); ctx.stroke();
        }
      }
    }
    if (running) frame = requestAnimationFrame(draw);
  }

  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) draw(); else cancelAnimationFrame(frame);
  }).observe(canvas);

  readColor(); resize();
  window.addEventListener('resize', resize);
  document.addEventListener('themechange', readColor);
}

/* ── Scroll spy: highlights the nav link of the section in view ─ */
function initScrollSpy() {
  const links = document.querySelectorAll('.nav-links a[data-spy]');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle('active', l.dataset.spy === e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => obs.observe(s));
}

/* ── Avatar fallback: if the photo is missing, the AD initials show ─ */
function initAvatarFallback() {
  const img = document.querySelector('.avatar-img');
  if (!img) return;
  const hide = () => { img.style.display = 'none'; };
  img.addEventListener('error', hide);
  if (img.complete && img.naturalWidth === 0) hide();
}

/* ── Bootstrap: run every module once the page is ready ───────── */
document.addEventListener('DOMContentLoaded', () => {
  initThemeToggle();
  initCursor();
  initNavbar();
  initMobileMenu();
  initScrollReveal();
  initSkillBars();
  initContactForm();
  initTyping();
  initParticles();
  initScrollSpy();
  initAvatarFallback();
});