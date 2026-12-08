/* Portfolio interactions: Lenis smooth scroll + GSAP/ScrollTrigger.
   Everything degrades gracefully if a library fails to load or motion is reduced. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap =
    typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const animate = hasGsap && !reduce;
  if (animate) document.documentElement.classList.add('js');

  $('#year').textContent = new Date().getFullYear();

  /* ---- Split hero name into words for a staggered reveal ---- */
  const h1 = $('.split');
  const words = h1.textContent.trim().split(/\s+/);
  h1.setAttribute('aria-label', h1.textContent.trim());
  h1.innerHTML = words
    .map((w) => `<span class="w" aria-hidden="true"><span>${w}</span></span>`)
    .join(' ');

  /* ---- Dropdown menu ---- */
  const nav = $('#nav');
  const burger = $('#burger');
  const menu = $('#menu');
  const isOpen = () => menu.classList.contains('open');
  const toggleMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('open', open);
  };
  // Button toggles open/closed
  burger.addEventListener('click', () => toggleMenu(!isOpen()));
  // Selecting any link closes the menu
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) toggleMenu(false);
  });
  // Clicking anywhere outside the menu/button closes it
  document.addEventListener('click', (e) => {
    if (isOpen() && !menu.contains(e.target) && !burger.contains(e.target))
      toggleMenu(false);
  });
  // Escape closes it and returns focus to the button
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) {
      toggleMenu(false);
      burger.focus();
    }
  });
  // Crossing the 900px breakpoint resets the menu (no stuck-open state)
  matchMedia('(min-width: 901px)').addEventListener('change', () =>
    toggleMenu(false),
  );
  // Tabbing out of the header closes it too
  nav.addEventListener('focusout', (e) => {
    if (isOpen() && e.relatedTarget && !nav.contains(e.relatedTarget))
      toggleMenu(false);
  });

  /* ---- Smooth scrolling (Lenis) ---- */
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !reduce) {
    lenis = new Lenis({ duration: 1.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => {
        lenis.raf(t);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const target = id.length > 1 && $(id);
      if (!target) return; // placeholder links like "#"
      e.preventDefault();
      toggleMenu(false);
      lenis
        ? lenis.scrollTo(target, { offset: -60 })
        : target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    }),
  );

  /* ---- Nav background + active link ---- */
  const onScroll = () => nav.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const links = $$('.menu a');
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((en) => {
        if (en.isIntersecting)
          links.forEach((l) => {
            const on = l.getAttribute('href') === '#' + en.target.id;
            l.classList.toggle('active', on);
            if (on) l.setAttribute('aria-current', 'true');
            else l.removeAttribute('aria-current');
          });
      }),
    { rootMargin: '-45% 0px -50% 0px' },
  );
  ['home', 'about', 'projects', 'skills', 'contact'].forEach(
    (id) => $('#' + id) && io.observe($('#' + id)),
  );

  /* ---- Loader + hero entrance (the one orchestrated moment) ---- */
  const loader = $('#loader');
  const finish = () => loader.remove();
  if (!animate) {
    finish();
    return;
  }

  const tl = gsap.timeline();
  tl.to('.loader-bar i', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' })
    .to(loader, {
      yPercent: -100,
      duration: 0.8,
      ease: 'power4.inOut',
      onComplete: finish,
    })
    .from(
      '.split .w span',
      { yPercent: 110, duration: 1, stagger: 0.12, ease: 'power4.out' },
      '-=.3',
    )
    .from(
      '.hello,.role,.hero .lead,.actions',
      { y: 24, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' },
      '-=.7',
    )
    .from(
      '.frame',
      { y: 40, opacity: 0, scale: 0.96, duration: 1.1, ease: 'power3.out' },
      '-=1.2',
    )
    .from('.glow,.float', { opacity: 0, duration: 1.2 }, '-=.8');

  /* ---- Scroll reveals ---- */
  ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    once: true,
    onEnter: (b) =>
      gsap.to(b, {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
      }),
  });

  /* ---- Subtle parallax ---- */
  gsap.to('.portrait', {
    yPercent: -8,
    ease: 'none',
    scrollTrigger: {
      trigger: '.hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });
  gsap.to('.o1', {
    yPercent: 25,
    ease: 'none',
    scrollTrigger: { scrub: true, start: 0, end: 'max' },
  });

  /* ---- Magnetic buttons ---- */
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.25,
          y: (e.clientY - r.top - r.height / 2) * 0.35,
          duration: 0.4,
          ease: 'power3.out',
        });
      });
      el.addEventListener('mouseleave', () =>
        gsap.to(el, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1,.4)' }),
      );
    });

    /* ---- Custom cursor ---- */
    const cur = $('#cursor');
    const qx = gsap.quickTo(cur, 'x', { duration: 0.2, ease: 'power3' });
    const qy = gsap.quickTo(cur, 'y', { duration: 0.2, ease: 'power3' });
    addEventListener('mousemove', (e) => {
      qx(e.clientX);
      qy(e.clientY);
    });
    $$('a,button,.card').forEach((el) => {
      el.addEventListener('mouseenter', () => cur.classList.add('big'));
      el.addEventListener('mouseleave', () => cur.classList.remove('big'));
    });
  }
})();