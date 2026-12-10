/* Head over Hills microsite. GSAP + ScrollTrigger for scenes, Lenis as the only smooth-scroll engine.
   Reduced motion: no Lenis, no scrubbed scenes, final states shown at once. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGsap = window.gsap && window.ScrollTrigger;
  root.classList.add('js');
  if (reduce || !hasGsap) root.classList.add('no-motion');

  /* ---------- split headings into words (accessible name kept on the parent) ---------- */
  function split(el) {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var w = document.createElement('span');
            w.className = 'w'; w.setAttribute('aria-hidden', 'true'); w.textContent = part;
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'A') { walk(n); }
      });
    })(el);
  }

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && hasGsap && window.Lenis) {
    ScrollTrigger.config({ ignoreMobileResize: true }); // v16: the phone address bar showing/hiding no longer re-measures pinned scenes mid-scroll
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function goTo(target) {
    var el = typeof target === 'string' ? document.querySelector(target) : target;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -64 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  // v37: Enquire buttons land on the form. On desktop the form sits in the middle of the screen, so the banner heading and
  // the contact details show around it; on phones (and short screens) its top sits just under the nav.
  function goForm() {
    var f = document.getElementById('form');
    if (!f) return goTo('#contact');
    document.querySelectorAll('#contact img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; }); // banner photo starts loading now, not on arrival
    var off = 64;
    if (window.innerWidth >= 900) off = Math.max(64, (window.innerHeight - f.offsetHeight) / 2);
    if (lenis) lenis.scrollTo(f, { offset: -off });
    else window.scrollTo({ top: f.getBoundingClientRect().top + window.pageYOffset - off, behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var menu = document.getElementById('menu');
  function onScroll() { nav.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  window.addEventListener('load', onScroll);
  if (lenis) lenis.on('scroll', onScroll);
  // v17: Okutala-style menu. Classes drive the wipe; menu-closing keeps the header clear until the panel has wiped away
  function menuIsOpen() { return root.classList.contains('menu-open'); }
  function setMenu(open) {
    clearTimeout(setMenu.t);
    if (!open && menuIsOpen()) { root.classList.add('menu-closing'); setMenu.t = setTimeout(function () { root.classList.remove('menu-closing'); }, reduce ? 0 : 1050); }
    else if (open) root.classList.remove('menu-closing');
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) { var f = menu.querySelector('a'); if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 300); }
  }
  burger.addEventListener('click', function () { setMenu(!menuIsOpen()); });
  // v30: the burger is hidden above 1100 px, so close the menu if the screen grows past that while it is open (tablet rotated)
  var deskMQ = window.matchMedia('(min-width:1101px)');
  function onDesk() { if (deskMQ.matches && menuIsOpen()) setMenu(false); }
  if (deskMQ.addEventListener) deskMQ.addEventListener('change', onDesk); else deskMQ.addListener(onDesk);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuIsOpen()) { setMenu(false); burger.focus(); } });

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var el = document.querySelector(id);
      if (!el) return;
      e.preventDefault();
      if (menuIsOpen()) setMenu(false);
      if (a.dataset.enquire) prefill(a.dataset.enquire);
      if (a.dataset.enquire) goForm(); else goTo(id === '#top' ? document.body : el);
    });
  });

  /* ---------- reveals ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    reveals.forEach(function (r) { r.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (r, i) { r.style.transitionDelay = (i % 4) * 0.08 + 's'; io.observe(r); });
  }

  /* ---------- motion scenes ---------- */
  if (hasGsap && !reduce) {
    document.querySelectorAll('[data-split]').forEach(split);

    // hero intro: photo settles, logo and line rise, buttons follow. Content is readable throughout.
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero__img', { scale: 1.08, duration: 2.4, ease: 'power2.out' }, 0)
      .from('.hero__logo', { y: 24, opacity: 0, duration: 1.4 }, 0.2)
      .from('.hero__line .w', { yPercent: 60, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.6)
      .from('.hero__btns', { y: 16, opacity: 0, duration: 1 }, 1.1);
    gsap.to('.hero__media', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // pinned scenes are created in page order so later triggers measure the right spacing
    // Place: the four photos dissolve into each other, one guide sentence each
    var place = document.querySelector('.place');
    if (place) {
      place.classList.add('is-pinned');
      var steps = place.querySelectorAll('.place__step');
      var pt = gsap.timeline({ scrollTrigger: { trigger: place, start: 'top top', end: '+=' + (steps.length * 80) + '%', scrub: 0.6, pin: '.place__pin', anticipatePin: 1 } });
      steps.forEach(function (st, i) {
        var im = st.querySelector('img'), ln = st.querySelector('.place__line');
        pt.fromTo(im, { scale: 1.08 }, { scale: 1, ease: 'none', duration: 1.2 }, i);
        if (i) {
          pt.to(steps[i - 1].querySelector('.place__line'), { opacity: 0, y: -24, duration: 0.2 }, i - 0.35);
          pt.to(st, { opacity: 1, duration: 0.4, ease: 'none' }, i - 0.2);
        }
        pt.from(ln, { y: 32, opacity: 0, duration: 0.3 }, i + (i ? 0.05 : 0));
      });
    }

    // headings: word by word, restrained
    document.querySelectorAll('[data-split]').forEach(function (el) {
      if (el.closest('.hero') || el.closest('.hastens')) return;
      gsap.from(el.querySelectorAll('.w'), {
        yPercent: 50, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.05,
        scrollTrigger: { trigger: el, start: 'top 88%', once: true }
      });
    });

    // Hästens: the framed photo opens to full screen, then the words arrive
    // v16: phones skip the pin (the address bar resizing the screen made it jump); the photo opens as it scrolls in
    var haPhone = window.matchMedia('(max-width:760px)').matches;
    var ha = gsap.timeline({ scrollTrigger: haPhone
      ? { trigger: '.hastens', start: 'top 90%', end: 'top 10%', scrub: 0.8 }
      : { trigger: '.hastens', start: 'top top', end: '+=120%', scrub: 0.6, pin: '.hastens__pin', anticipatePin: 1 } });
    // v16: start written out in full: the browser reports inset(8% 6%) in shorthand and GSAP then opened only two sides (the gap on the left)
    var haFrom = haPhone ? 'inset(8% 6% 8% 6%)' : 'inset(12% 18% 12% 18%)';
    ha.fromTo('.hastens__frame', { clipPath: haFrom }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', duration: 1 }, 0)
      .to('.hastens__frame img', { scale: 1, ease: 'none', duration: 1 }, 0)
      .to('.hastens__shade', { opacity: 1, duration: 0.5 }, 0.55)
      .to('.hastens__copy', { opacity: 1, duration: 0.01 }, 0.6)
      .from('.hastens__copy h2 .w', { yPercent: 50, opacity: 0, stagger: 0.03, duration: 0.3 }, 0.6)
      .from('.hastens__line, .hastens__sub, .hastens__copy .btns', { y: 24, opacity: 0, stagger: 0.08, duration: 0.3 }, 0.8);

    // gentle drift on the cellar photo
    gsap.fromTo('.cellar__media img', { yPercent: -4, scale: 1.06 }, { yPercent: 4, scale: 1.06, ease: 'none', scrollTrigger: { trigger: '.cellar', start: 'top bottom', end: 'bottom top', scrub: true } });

    window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ---------- pop-up ---------- */
  var BOOK = 'https://services.semper.co.za/BookingEngine/full-layout/date-selection?VenueID=17385&ChannelID=1';
  var pop = document.getElementById('pop');
  var slides = document.getElementById('popSlides');
  var popText = document.getElementById('popText');
  var prev = document.getElementById('popPrev');
  var next = document.getElementById('popNext');
  var lastFocus = null;
  var dots = document.createElement('div'); dots.className = 'pop__dots'; dots.setAttribute('aria-hidden', 'true');
  slides.parentNode.appendChild(dots);
  slides.addEventListener('scroll', function () {
    var i = Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth));
    Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); });
    // v30: fetch the next two photos ahead of the one on screen, so none is seen loading
    Array.prototype.slice.call(slides.querySelectorAll('img'), i + 1, i + 3).forEach(function (im) { im.loading = 'eager'; });
  }, { passive: true });

  function imgsFor(src) {
    var j = src.querySelector('.pop-imgs');
    if (j) { try { return JSON.parse(j.textContent); } catch (e) {} }
    var im = src.querySelector('img');
    return im ? [im.getAttribute('src')] : [];
  }
  function openPop(src) {
    var tpl = src.querySelector('.pop-src'); // v38: pop-up text is a hidden block in the page (was a <template>, which search engines do not read)
    if (!tpl) return;
    lastFocus = document.activeElement;
    var list = imgsFor(src);
    slides.innerHTML = '';
    list.forEach(function (u, i) {
      var f = document.createElement('figure');
      var im = document.createElement('img');
      if (i > 1) im.loading = 'lazy'; // v30: a long gallery (Dining has 18 photos) no longer downloads in one go
      im.alt = i === 0 ? (src.querySelector('img') || {}).alt || '' : '';
      im.decoding = 'async';
      im.onload = function () {
        // never stretch a photo past its own pixel size; a small one sits on a blurred copy of itself
        var box = slides.getBoundingClientRect();
        if (im.naturalWidth < box.width || im.naturalHeight < box.height) {
          f.style.setProperty('--bg', 'url("' + new URL(u, document.baseURI).href + '")');
          im.classList.add('is-small'); f.classList.add('is-small');
        }
      };
      im.src = u;
      f.appendChild(im); slides.appendChild(f);
    });
    prev.hidden = next.hidden = list.length < 2;
    dots.innerHTML = list.length < 2 ? '' : list.map(function (_, i) { return '<i' + (i ? '' : ' class="on"') + '></i>'; }).join('');
    popText.innerHTML = '';
    var copy = document.createDocumentFragment();
    Array.prototype.forEach.call(tpl.children, function (el) { copy.appendChild(el.cloneNode(true)); });
    popText.appendChild(copy);
    var h = popText.querySelector('h3');
    if (h) h.id = 'popTitle';
    var name = h ? h.textContent.trim() : 'General enquiry';
    var btns = document.createElement('div');
    btns.className = 'btns';
    var isRoom = src.classList.contains('room');
    btns.innerHTML = '<a class="btn btn--blue" target="_blank" rel="noopener" href="' + BOOK + '">Book Now</a>' +
      '<a class="btn btn--ghost" href="#contact">' + (isRoom ? 'Enquire about ' + name.replace(/^The /, 'the ') : 'Enquire Now') + '</a>';
    // v36: scroll starts straight away, while the pop-up fades out (v35's exit animation kept Lenis stopped, so the old delayed scroll never ran)
    btns.lastChild.addEventListener('click', function (e) { e.preventDefault(); prefill(name); if (lenis) lenis.start(); goForm(); closePop(); });
    // copy scrolls inside .pop__body; the booking buttons stay pinned below it
    var pc = popText.querySelector('.pop__copy');
    var body = document.createElement('div'); body.className = 'pop__body';
    while (pc.firstChild) body.appendChild(pc.firstChild);
    pc.appendChild(body); pc.appendChild(btns);
    body.scrollTop = 0; slides.scrollLeft = 0;
    if (lenis) lenis.stop();
    pop.showModal();
    fitPop();
  }
  // v27: every pop-up should be readable without scrolling. Same layout; on tablet and desktop, if the text still runs
  // past the bottom, the whole text block scales down in small steps (never below 82%). Phones scroll as before.
  function fitPop() {
    var body = pop.querySelector('.pop__body');
    if (!body) return;
    var inner = body.firstElementChild;
    if (!inner || !inner.classList.contains('pop__inner')) {
      inner = document.createElement('div'); inner.className = 'pop__inner';
      while (body.firstChild) inner.appendChild(body.firstChild);
      body.appendChild(inner);
    }
    inner.style.zoom = ''; body.classList.remove('is-fit');
    if (phoneMQ.matches) return;
    var z = 1;
    while (body.scrollHeight > body.clientHeight + 1 && z > 0.83) { z -= 0.02; inner.style.zoom = z.toFixed(2); }
    if (body.scrollHeight <= body.clientHeight + 1) body.classList.add('is-fit');
  }
  window.addEventListener('resize', function () { if (pop.open) fitPop(); });
  function closePop() { if (pop.open) pop.close(); }
  pop.addEventListener('close', function () { if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); });
  pop.addEventListener('click', function (e) { if (e.target === pop) closePop(); });
  document.getElementById('popClose').addEventListener('click', closePop);
  function step(d) { slides.scrollBy({ left: d * slides.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });
  pop.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });

  document.querySelectorAll('[data-pop]').forEach(function (card) {
    var h = card.querySelector('h3');
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    if (h) card.setAttribute('aria-label', h.textContent.trim() + ', learn more');
    card.addEventListener('click', function () { openPop(card); });
    // v30: fetch the pop-up's first photo as soon as a card is pointed at, touched or focused, so the pop-up opens with it ready
    var warmed = false;
    function warmPop() { if (warmed) return; warmed = true; var l = imgsFor(card); if (l[0]) new Image().src = l[0]; }
    card.addEventListener('pointerenter', warmPop); card.addEventListener('touchstart', warmPop, { passive: true }); card.addEventListener('focus', warmPop);
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPop(card); } });
  });
  /* ---------- v16: one carousel engine for every sideways row ----------
     Same behaviour as the original Accommodation row: slow drift on a seamless loop, pauses while the mouse is over it,
     stops for good once touched, clicked or an arrow is used. Arrows glide one card at a time, half as fast as before.
     autoplay: 'all' = phones and desktop (Accommodation), 'desk' = desktop only (Hästens photo row). */
  var phoneMQ = window.matchMedia('(max-width:760px)');
  function glide(el, to, ms) {
    var from = el.scrollLeft, t0 = performance.now(), id = (el._glideId || 0) + 1;
    el._glideId = id; el._glideTo = to; // v26: a newer glide replaces this one, so quick arrow clicks add up instead of fighting
    if (reduce) { el.scrollLeft = to; el._glideTo = null; return; }
    (function step(now) {
      if (el._glideId !== id) return;
      var k = Math.min(1, (now - t0) / ms), e = .5 - Math.cos(Math.PI * k) / 2; // v21: sine ease, soft start and soft landing
      el.scrollLeft = from + (to - from) * e;
      if (k < 1) requestAnimationFrame(step); else el._glideTo = null;
    })(t0);
  }
  function carousel(track, autoplay, label) {
    var items = Array.prototype.slice.call(track.children);
    if (!items.length) return;
    var wrap = document.createElement('div'); wrap.className = 'rowwrap';
    track.parentNode.insertBefore(wrap, track); wrap.appendChild(track);
    var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    var p = document.createElement('button'), n = document.createElement('button');
    p.type = n.type = 'button'; p.className = 'pop__arrow pop__arrow--prev'; n.className = 'pop__arrow pop__arrow--next';
    p.setAttribute('aria-label', 'Previous ' + label); n.setAttribute('aria-label', 'Next ' + label);
    p.innerHTML = arrow; n.innerHTML = arrow.replace('M15 5l-7 7 7 7', 'M9 5l7 7-7 7');
    wrap.appendChild(p); wrap.appendChild(n);
    // v26: no copies. Each card appears once; the drift stops at the last card, pauses, then eases back to the first
    var loop = !reduce;
    function maxPos() { return Math.max(0, track.scrollWidth - track.clientWidth); }
    function stepW() { return items[0].getBoundingClientRect().width + 16; }
    var vel = 0, pos = 0, lastSet = 0, idleUntil = 0, rewindAt = 0, hover = false, inView = false, last = 0, stopped = false;
    // px per second: half the old 18 / 26. v19: the Hästens photos are ~2.6x narrower than room cards, so that row drifts at 6 px/s to feel as calm as Accommodation
    // v21: slower again (Apple-calm): Accommodation 8 px/s desktop, 6 phone; narrow-photo rows 4
    function speed() { return autoplay === 'desk' ? 4 : (phoneMQ.matches ? 6 : 8); }
    function plays() { return autoplay === 'all' || (autoplay === 'desk' && !phoneMQ.matches); }
    // v21: scrollLeft only moves in whole pixels, which made a slow drift tick. Whole pixels go to scrollLeft, the remainder to a sub-pixel shift on the cards
    function sub(f) { track.style.setProperty('--sub', (-f).toFixed(3) + 'px'); }
    function apply() { var whole = Math.floor(pos); track.scrollLeft = whole; lastSet = track.scrollLeft; sub(pos - whole); }
    function paused(now) { return stopped || !plays() || hover || now < idleUntil || !inView || pop.open || (lb && lb.open) || document.hidden || !!track.querySelector(':focus-visible'); }
    function upd() { p.disabled = track.scrollLeft < 4; n.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 4; }
    track.addEventListener('scroll', function () {
      if (Math.abs(track.scrollLeft - lastSet) > 1) { pos = track.scrollLeft; sub(0); }
      upd();
    }, { passive: true });
    function go(d) {
      stopped = true;
      sub(0); var base = track._glideTo != null ? track._glideTo : track.scrollLeft;
      glide(track, Math.max(0, Math.min(maxPos(), base + d * stepW())), 1600);
    }
    p.addEventListener('click', function () { go(-1); }); n.addEventListener('click', function () { go(1); });
    window.addEventListener('resize', upd); upd();
    if (!loop) return;
    wrap.addEventListener('mouseenter', function () { hover = true; });
    wrap.addEventListener('mouseleave', function () { hover = false; idleUntil = performance.now() + 600; });
    function stop() { stopped = true; vel = 0; sub(0); }
    track.addEventListener('touchstart', stop, { passive: true });
    track.addEventListener('pointerdown', stop);
    function tick(now) {
      var dt = last ? Math.min(now - last, 64) : 0; last = now;
      var r = track.getBoundingClientRect(); inView = r.bottom > 0 && r.top < window.innerHeight;
      // v21: speed eases in and out (about 0.8 s) instead of starting and stopping dead on hover
      var target = paused(now) ? 0 : speed();
      if (stopped) vel = 0; else vel += (target - vel) * (1 - Math.exp(-dt / 280));
      // v26: at the last card, wait 2.5 s, glide back to the first over 1.8 s, then drift again
      if (rewindAt) {
        if (paused(now)) rewindAt = Math.max(rewindAt, now + 1200); // never rewind under the mouse or while a pop-up is open
        else if (now >= rewindAt) { rewindAt = 0; vel = 0; sub(0); glide(track, 0, 1800); idleUntil = now + 2400; }
      } else if (vel > 0.02 && now >= idleUntil) {
        pos += vel * dt / 1000;
        if (pos >= maxPos()) { pos = maxPos(); rewindAt = now + 2500; }
        apply();
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  var lb = document.getElementById('lb');
  var roomsTrack = document.getElementById('roomsTrack');
  if (roomsTrack) carousel(roomsTrack, 'all', 'rooms');
  document.querySelectorAll('.strip--scroll').forEach(function (row) { carousel(row, 'desk', 'photos'); });
  var expTrack = document.getElementById('expTrack');
  if (expTrack) carousel(expTrack, 'desk', 'experiences'); // v20: Experiences drifts on desktop like the Hästens photos

  document.querySelectorAll('[data-pop-btn]').forEach(function (b) {
    b.addEventListener('click', function () { openPop(b.closest('.split__copy, .cellar__inner')); });
  });

  /* ---------- v30: photos below the first screen load quietly in the background ----------
     Only the hero photo loads with the page. Once the page has loaded, every other photo on it is fetched in page order,
     two at a time, so each is ready before the visitor scrolls to it and nothing is seen popping in. The browser's own
     lazy loading stays as the safety net for anyone who scrolls faster than the downloads. Hidden album photos are
     skipped until View More Images is pressed. Visitors on Data Saver or a 2G connection keep plain lazy loading. */
  var warmQueue = [], warmActive = 0;
  function warmNext() {
    while (warmActive < 2 && warmQueue.length) {
      var im = warmQueue.shift();
      if (im.loading !== 'lazy') continue;
      im.loading = 'eager';
      if (im.complete) continue;
      warmActive++;
      im.addEventListener('load', warmDone, { once: true }); im.addEventListener('error', warmDone, { once: true });
    }
  }
  function warmDone() { warmActive--; warmNext(); }
  function warmImages() {
    var c = navigator.connection;
    if (c && (c.saveData || /2g/.test(c.effectiveType || ''))) return;
    Array.prototype.forEach.call(document.querySelectorAll('main img[loading="lazy"]'), function (im) {
      if (im.offsetParent !== null && warmQueue.indexOf(im) < 0) warmQueue.push(im);
    });
    warmNext();
  }
  if (document.readyState === 'complete') setTimeout(warmImages, 400);
  else window.addEventListener('load', function () { setTimeout(warmImages, 400); });

  /* ---------- v17: album shows six photos until View More Images is pressed ---------- */
  (function () {
    var grid = document.getElementById('albumGrid'), more = document.getElementById('albumMore');
    if (!grid || !more) return;
    more.addEventListener('click', function () {
      grid.classList.remove('is-collapsed');
      more.setAttribute('aria-expanded', 'true');
      more.parentNode.hidden = true;
      var first = grid.children[6];
      if (first) first.focus({ preventScroll: true });
      warmImages();
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  })();

  /* ---------- photo album lightbox ---------- */
  var lbImg = document.getElementById('lbImg');
  var items = Array.prototype.slice.call(document.querySelectorAll('.album__item img, .strip img, .cellar__strip img'));
  var cur = 0;
  // v31: tiles use small versions of each photo; the lightbox asks for the size that suits the screen
  var LB_SIZES = '(max-width:760px) 100vw, calc(100vw - 144px)';
  function lbSet(target, i) {
    var im = items[(i + items.length) % items.length];
    target.sizes = LB_SIZES; target.srcset = im.getAttribute('srcset') || ''; target.src = im.getAttribute('src');
  }
  function showLb(i) {
    cur = (i + items.length) % items.length; lbSet(lbImg, cur); lbImg.alt = items[cur].alt;
    lbSet(new Image(), cur + 1); lbSet(new Image(), cur - 1); // v30: neighbours ready for the next swipe or arrow
  }
  items.forEach(function (im, i) {
    var hit = im.parentNode.classList.contains('album__item') ? im.parentNode : im;
    if (hit === im) { im.setAttribute('tabindex', '0'); im.setAttribute('role', 'button'); }
    hit.setAttribute('aria-label', 'Open photo: ' + im.alt);
    function open() { lastFocus = hit; showLb(i); if (lenis) lenis.stop(); lb.showModal(); }
    hit.addEventListener('click', open);
    if (hit === im) im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  document.getElementById('lbPrev').addEventListener('click', function () { showLb(cur - 1); });
  document.getElementById('lbNext').addEventListener('click', function () { showLb(cur + 1); });
  document.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showLb(cur - 1); if (e.key === 'ArrowRight') showLb(cur + 1); });
  // v30: swipe left or right on a touch screen to move between photos (a two-finger pinch is left alone)
  var lbX = null, lbY = 0;
  lb.addEventListener('touchstart', function (e) { if (e.touches.length === 1) { lbX = e.touches[0].clientX; lbY = e.touches[0].clientY; } else lbX = null; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (lbX === null) return;
    var t = e.changedTouches[0], dx = t.clientX - lbX, dy = t.clientY - lbY; lbX = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) showLb(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });
  lb.addEventListener('close', function () { if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); });

  /* ---------- form: prefill from Enquire buttons, send through the ca-forms handler ----------
     v32: the form posts in the background to its action address (forms.conversionadvantage.com) and shows the result in place.
     If the send fails, the visitor is offered a ready-written email instead, so no enquiry is lost. Without JavaScript the
     form still posts normally and the handler shows its own thank-you page. */
  var form = document.getElementById('form');
  var about = document.getElementById('formAbout');
  var formStatus = document.getElementById('formStatus');
  var formBtn = form.querySelector('button[type="submit"]');
  function prefill(text) {
    about.value = text;
    form.classList.remove('is-flash'); void form.offsetWidth; form.classList.add('is-flash');
  }
  function say(text, mailto) {
    formStatus.textContent = text;
    if (mailto) { var a = document.createElement('a'); a.href = mailto; a.textContent = 'Send it by email instead'; formStatus.appendChild(document.createTextNode(' ')); formStatus.appendChild(a); }
    formStatus.hidden = !text;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    var email = f.email.value.trim();
    [[f.name, f.name.value.trim() !== ''], [f.email, /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)]].forEach(function (p) {
      p[0].setAttribute('aria-invalid', p[1] ? 'false' : 'true'); if (!p[1]) ok = false;
    });
    document.getElementById('formErr').hidden = ok;
    if (!ok) { say(''); (f.name.value.trim() ? f.email : f.name).focus(); return; }
    var subject = 'Website enquiry: ' + (f.enquiry.value.trim() || 'General enquiry');
    var body = 'Name: ' + f.name.value + ' ' + f.surname.value + '\nEmail: ' + email + '\nContact number: ' + f.phone.value + '\nEnquiry: ' + f.enquiry.value + '\n\n' + f.message.value;
    var mailto = 'mailto:info@headoverhills.co.za?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    var data = new FormData(form); data.set('_subject', subject);
    formBtn.disabled = true; say('Sending…');
    fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      .then(function (res) { return res.json().then(function (out) { return { status: res.status, out: out }; }); })
      .then(function (r) {
        if (r.out && r.out.ok) { form.reset(); say('Thank you. Your enquiry has been sent and we will be in touch soon.'); }
        else if (r.status === 429) say('Too many enquiries were sent from this connection. Please try again in a few minutes.', mailto);
        else say('Sorry, your enquiry could not be sent.', mailto);
      })
      .catch(function () { say('Sorry, your enquiry could not be sent.', mailto); })
      .then(function () { formBtn.disabled = false; });
  });
  /* ---------- v39: newsletter sign-up (footer). Sends to the client's Brevo form in the background ----------
     Brevo handles the list, the double opt-in email and the consent record. The result shows in place.
     If the background send cannot be made at all, the form is posted the ordinary way and Brevo shows its own page.
     Without JavaScript the form also posts the ordinary way. */
  (function () {
    var nl = document.getElementById('nlForm');
    if (!nl) return;
    var nlErr = document.getElementById('nlErr'), nlStatus = document.getElementById('nlStatus');
    var nlBtn = nl.querySelector('button[type="submit"]');
    function nlSay(el, text) { el.textContent = text; el.hidden = !text; }
    // an error message goes away as soon as the visitor fixes the field it was about
    function nlClear(e) { if (e.target.getAttribute('aria-invalid') === 'true') { e.target.setAttribute('aria-invalid', 'false'); nlSay(nlErr, ''); } }
    nl.addEventListener('input', nlClear); nl.addEventListener('change', nlClear);
    nl.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = nl.elements;
      var emailOk = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.EMAIL.value.trim());
      var agreed = f.OPT_IN.checked;
      f.EMAIL.setAttribute('aria-invalid', emailOk ? 'false' : 'true');
      f.OPT_IN.setAttribute('aria-invalid', agreed ? 'false' : 'true');
      nlSay(nlStatus, '');
      if (!emailOk) { nlSay(nlErr, 'Please add a valid email address.'); f.EMAIL.focus(); return; }
      if (!agreed) { nlSay(nlErr, 'Please tick the box to agree to receive our newsletter.'); f.OPT_IN.focus(); return; }
      nlSay(nlErr, '');
      nlBtn.disabled = true; nlSay(nlStatus, 'Sending…');
      fetch(nl.action + '?isAjax=1', { method: 'POST', body: new FormData(nl) })
        .then(function (res) { return res.json(); })
        .then(function (out) {
          nlBtn.disabled = false;
          if (out && out.success) { nl.reset(); nlSay(nlStatus, 'Thank you for signing up.'); }
          else { nlSay(nlStatus, ''); nlSay(nlErr, 'Your subscription could not be saved. Please try again.'); }
        })
        .catch(function () { nl.submit(); }); // no usable reply: post the ordinary way; Brevo shows its own result page
    });
  })();

  /* ---------- privacy: cookie consent (lightweight, no plugin) ----------
     How to add a tracking script later, without code changes here:
       <script type="text/plain" data-consent="analytics" src="..."></script>   (or inline)
       <iframe data-consent="marketing" data-src="..."></iframe>
     then set inUse: true on that category below and bump VERSION so visitors are asked again. */
  (function () {
    var KEY = 'hoh-consent', VERSION = '2026-11-19';
    var CATS = [
      { id: 'essential', name: 'Essential', required: true, inUse: true,
        text: 'Needed for the website to work and to remember your cookie choice. These cannot be switched off.' },
      { id: 'analytics', name: 'Analytics', inUse: false, cookies: [/^_ga/, /^_gid$/, /^_gat/],
        text: 'Help us understand how visitors use the website so we can improve it.' },
      { id: 'marketing', name: 'Marketing', inUse: false, cookies: [/^_fbp$/, /^_fbc$/, /^_gcl/],
        text: 'Used to show relevant offers from Head over Hills on other platforms.' }
    ];
    var ck = document.getElementById('ck'), pol = document.getElementById('pol');
    var list = document.getElementById('ckpList');
    if (!ck) return;
    var state = null, opener = null;
    var views = { main: ck.querySelector('[data-ck-view="main"]'), pick: ck.querySelector('[data-ck-view="pick"]') };

    function read() {
      try { var r = JSON.parse(localStorage.getItem(KEY)); return r && r.v === VERSION && r.choices ? r : null; } catch (e) { return null; }
    }
    function choices(all) {
      var c = {}; CATS.forEach(function (k) { c[k.id] = !!(k.required || all); }); return c;
    }
    function allowed(id) { return !!(state && state.choices[id]); }
    // run consented scripts once; data-ck-done stops duplicates
    function activate() {
      document.querySelectorAll('script[type="text/plain"][data-consent]:not([data-ck-done])').forEach(function (old) {
        if (!allowed(old.dataset.consent)) return;
        old.setAttribute('data-ck-done', '');
        var n = document.createElement('script');
        Array.prototype.forEach.call(old.attributes, function (a) { if (a.name !== 'type' && a.name !== 'data-ck-done') n.setAttribute(a.name, a.value); });
        if (!old.src) n.text = old.text;
        old.parentNode.insertBefore(n, old.nextSibling);
      });
      document.querySelectorAll('iframe[data-consent][data-src]:not([src])').forEach(function (f) { if (allowed(f.dataset.consent)) f.src = f.dataset.src; });
    }
    // withdrawing: clear that category's cookies; scripts already running need a reload to stop
    function clearCookies(cat) {
      var host = location.hostname, parts = host.split('.'), doms = ['', host];
      for (var i = 1; i < parts.length - 1; i++) doms.push('.' + parts.slice(i).join('.'));
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (!cat.cookies || !cat.cookies.some(function (r) { return r.test(name); })) return;
        doms.forEach(function (d) { document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : ''); });
      });
    }
    function save(c) {
      var before = state ? state.choices : null;
      state = { v: VERSION, ts: new Date().toISOString(), choices: c };
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
      var withdrew = false;
      CATS.forEach(function (k) {
        if (before && before[k.id] && !c[k.id]) { clearCookies(k); if (document.querySelector('[data-consent="' + k.id + '"][data-ck-done]')) withdrew = true; }
      });
      window.dispatchEvent(new CustomEvent('hoh:consent', { detail: c }));
      if (withdrew) { location.reload(); return; }
      activate();
      hide();
    }

    // small card in the corner, like the Conversion Advantage site: no overlay, page stays usable
    function view(name) {
      if (name === 'pick') renderPrefs();
      views.main.hidden = name !== 'main'; views.pick.hidden = name !== 'pick';
    }
    function show(name, from) {
      opener = from || null;
      view(name || 'main');
      ck.hidden = false;
      ck.classList.remove('is-out');
      if (!reduce) { void ck.offsetWidth; ck.classList.add('is-in'); }
      // only move focus when someone asked for the card (footer link); never steal it on first visit
      if (from) { var f = ck.querySelector('[data-ck-view]:not([hidden]) [role="switch"]:not([disabled]), [data-ck-view]:not([hidden]) .ck__btn'); if (f) f.focus({ preventScroll: true }); }
    }
    function hide() {
      if (ck.hidden) return;
      var had = ck.contains(document.activeElement);
      function done() { ck.hidden = true; ck.classList.remove('is-in', 'is-out'); }
      if (reduce) done(); else { ck.classList.remove('is-in'); ck.classList.add('is-out'); setTimeout(done, 400); }
      if (had) { if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); else document.activeElement.blur(); }
    }

    function renderPrefs() {
      var cur = state ? state.choices : choices(false);
      // show every category with its switch, like the Conversion Advantage card (v11)
      list.innerHTML = CATS.map(function (k) {
        var on = !!(k.required || cur[k.id]);
        return '<li class="ck__row"><span id="ckc-' + k.id + '"><b>' + k.name + '</b><i>' + k.text + '</i></span>' +
          (k.required ? '<span class="ck__on">Always on</span>'
            : '<button type="button" class="ck__sw" role="switch" aria-checked="' + on + '" aria-labelledby="ckc-' + k.id + '" data-cat="' + k.id + '"><i></i></button>') + '</li>';
      }).join('');
    }
    function openPolicy(from) {
      opener = from;
      if (lenis) lenis.stop();
      pol.showModal();
      pol.querySelector('.pol__body').scrollTop = 0;
    }
    pol.addEventListener('close', function () { if (lenis && !pop.open) lenis.start(); if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); });
    pol.addEventListener('click', function (e) { if (e.target === pol) pol.close(); });

    document.addEventListener('click', function (e) {
      var sw = e.target.closest('.ck__sw');
      if (sw) { sw.setAttribute('aria-checked', sw.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); return; }
      var b = e.target.closest('[data-ck]'); if (!b) return;
      var a = b.dataset.ck;
      if (a === 'accept') save(choices(true));
      else if (a === 'reject') save(choices(false));
      else if (a === 'save') {
        var c = choices(false);
        ck.querySelectorAll('.ck__sw').forEach(function (i) { c[i.dataset.cat] = i.getAttribute('aria-checked') === 'true'; });
        save(c);
      }
      else if (a === 'manage') {
        if (ck.contains(b)) { view('pick'); var f = views.pick.querySelector('[role="switch"], .ck__btn'); if (f) f.focus({ preventScroll: true }); }
        else { if (pol.open) pol.close(); show('pick', b); }
      }
      else if (a === 'policy') openPolicy(b);
      else if (a === 'polclose') pol.close();
    });
    // Escape inside the card closes it with optional cookies off (or just closes it when reopened from the footer)
    ck.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (state) hide(); else save(choices(false));
    });

    // small public hook: window.hohConsent.open(), .get(), .has('analytics')
    window.hohConsent = { open: function () { show('pick', document.activeElement); }, get: function () { return state; }, has: allowed };

    state = read();
    if (state) { activate(); document.addEventListener('DOMContentLoaded', activate); } else show('main');
  })();
})();

// v35: soft entrance and exit for every pop-up. Any close (the X, a click outside, Esc, or code) plays the exit first,
// then really closes the dialog, so focus return and scroll unlock still happen on the normal 'close' event.
(function () {
  ['pop', 'pol', 'lb'].forEach(function (id) {
    var d = document.getElementById(id);
    if (!d || d._soft) return;
    d._soft = true;
    var nativeClose = d.close.bind(d), nativeShow = d.showModal.bind(d), timer = 0;
    function stop() { clearTimeout(timer); timer = 0; d.removeEventListener('animationend', onEnd); d.classList.remove('is-closing'); }
    function finish() { stop(); if (d.open) nativeClose(); }
    function onEnd(e) { if (e.target === d && !e.pseudoElement) finish(); }
    d.close = function () {
      if (!d.open || d.classList.contains('is-closing')) return;
      d.classList.add('is-closing');
      d.addEventListener('animationend', onEnd);
      timer = setTimeout(finish, 700);
    };
    d.showModal = function () {
      if (d.classList.contains('is-closing')) finish();
      nativeShow();
    };
    d.addEventListener('cancel', function (e) { e.preventDefault(); d.close(); });
  });
})();

