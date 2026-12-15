(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state, mobile menu ---------- */
  var header = document.querySelector('[data-header]');
  var toTop = document.querySelector('[data-to-top]');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
    toTop.classList.toggle('is-visible', y > window.innerHeight * 0.8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var burger = document.querySelector('[data-burger]');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    nav.classList.toggle('is-open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* current section highlight in nav */
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('ul a'));
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var href = '#' + en.target.id;
        navLinks.forEach(function (a) {
          if (en.isIntersecting) a.classList.toggle('is-current', a.getAttribute('href') === href);
          else if (a.getAttribute('href') === href) a.classList.remove('is-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = document.querySelector(a.getAttribute('href')); if (s) secObs.observe(s); });
  }

  /* ---------- Hero video ---------- */
  var video = document.querySelector('[data-hero-video]');
  var hero = document.querySelector('.hero');
  if (video) {
    var mobileMq = window.matchMedia('(max-width: 900px)');
    /* mobile shows a gradient instead of the background video, so only load it on larger screens */
    var loadBg = function () {
      if (mobileMq.matches || video.getAttribute('src')) return;
      video.src = video.dataset.srcDesktop;
      if (!reduceMotion) { var pp = video.play(); if (pp && pp.catch) pp.catch(function () {}); }
    };
    loadBg();
    if (mobileMq.addEventListener) mobileMq.addEventListener('change', loadBg);
    /* respect reduced motion: no autoplay for people who ask for less movement */
    if (reduceMotion) video.removeAttribute('autoplay');
  }
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('is-in'); }); });


  /* ---------- Hero video lightbox ---------- */
  var lb = document.querySelector('[data-lightbox]');
  var lbOpen = document.querySelector('[data-lightbox-open]');
  if (lb && lbOpen) {
    var lbFrame = lb.querySelector('[data-lightbox-frame]');
    var lbClose = lb.querySelector('.lightbox__close');
    var bgWasPlaying = false;
    var openLb = function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + lbOpen.dataset.videoId + '?autoplay=1&rel=0&modestbranding=1';
      f.title = 'Total Body Mapping at Sunstate Family Practice';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      lbFrame.appendChild(f);
      lb.hidden = false;
      document.body.classList.add('has-lightbox');
      if (video && !video.paused) { bgWasPlaying = true; video.pause(); }
      lbClose.focus();
    };
    var closeLb = function () {
      if (lb.hidden) return;
      lb.hidden = true;
      lbFrame.innerHTML = '';
      document.body.classList.remove('has-lightbox');
      if (video && bgWasPlaying) { video.play(); bgWasPlaying = false; }
      lbOpen.focus();
    };
    lbOpen.addEventListener('click', openLb);
    lb.querySelectorAll('[data-lightbox-close]').forEach(function (el) { el.addEventListener('click', closeLb); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'Tab') { e.preventDefault(); lbClose.focus(); }
    });
  }


  /* ---------- Inline hero video (mobile) ----------
     A self-hosted clip plays muted with no player chrome (YouTube's iOS player
     always shows its own buttons). "Watch with sound" swaps in the YouTube video. */
  var inline = document.querySelector('[data-inline-video]');
  if (inline) {
    var clip = inline.querySelector('video');
    if (window.matchMedia('(max-width: 900px)').matches) {
      clip.src = clip.dataset.src;
      if (!reduceMotion) { var cp = clip.play(); if (cp && cp.catch) cp.catch(function () {}); }
    }
    inline.querySelector('.hero__inline-sound').addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + inline.dataset.videoId + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
      f.title = 'Total Body Mapping at Sunstate Family Practice';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      inline.innerHTML = '';
      inline.appendChild(f);
    });
  }

  /* ---------- Image reveals ---------- */
  /* observe the unclipped parent: a fully clipped target may never report as intersecting */
  var reveals = document.querySelectorAll('.reveal-img');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var rObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.querySelectorAll('.reveal-img').forEach(function (el) { el.classList.add('is-visible'); });
        rObs.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    var parents = [];
    reveals.forEach(function (el) { if (parents.indexOf(el.parentElement) < 0) parents.push(el.parentElement); });
    parents.forEach(function (p) { rObs.observe(p); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Services tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  var tablist = document.querySelector('.tabs');
  function selectTab(tab, focus) {
    var key = tab.dataset.tab;
    tabs.forEach(function (t) {
      var on = t === tab;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      panel.classList.toggle('is-active', on);
    });
    tablist.dataset.active = key;
    document.querySelectorAll('[data-svc-bg]').forEach(function (img) { img.classList.toggle('is-active', img.dataset.svcBg === key); });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true);
      }
    });
  });

  /* ---------- Bodyscan demo ---------- */
  var stage = document.querySelector('[data-scan]');
  if (stage) {
    var rings = stage.querySelectorAll('.scan__rings span');
    rings.forEach(function (r, i) { r.style.setProperty('--i', i); });
    var counts = {
      baseline: { unchanged: 0, changed: 0, 'new': 0 },
      followup: { unchanged: 0, changed: 0, 'new': 0 }
    };
    rings.forEach(function (r) {
      var s = r.dataset.s;
      if (s !== 'n') counts.baseline.unchanged++;
      counts.followup[s === 'u' ? 'unchanged' : s === 'c' ? 'changed' : 'new']++;
    });
    var segBtns = Array.prototype.slice.call(document.querySelectorAll('[data-visit]'));
    var label = document.querySelector('[data-label="unchanged"]');
    function setVisit(v) {
      stage.dataset.visit = v;
      segBtns.forEach(function (b) {
        var on = b.dataset.visit === v;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-checked', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      Object.keys(counts[v]).forEach(function (k) { document.querySelector('[data-count="' + k + '"]').textContent = counts[v][k]; });
      label.textContent = v === 'baseline' ? 'mapped at baseline' : 'unchanged';
      if (!reduceMotion) {
        stage.classList.remove('is-sweeping');
        void stage.offsetWidth;
        stage.classList.add('is-sweeping');
      }
    }
    segBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { setVisit(b.dataset.visit); });
      b.addEventListener('keydown', function (e) {
        if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].indexOf(e.key) > -1) {
          e.preventDefault();
          var nb = segBtns[(i + 1) % segBtns.length];
          setVisit(nb.dataset.visit); nb.focus();
        }
      });
    });
    setVisit('baseline');
    stage.classList.remove('is-sweeping');

    /* play the comparison once when it first scrolls into view */
    if ('IntersectionObserver' in window && !reduceMotion) {
      var played = false;
      var sObs = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting && !played) {
          played = true;
          stage.classList.add('is-sweeping');
          setTimeout(function () { if (stage.dataset.visit === 'baseline') setVisit('followup'); }, 1800);
          sObs.disconnect();
        }
      }, { threshold: 0.5 });
      sObs.observe(stage);
    }
  }

  /* ---------- Process steps ---------- */
  var steps = document.querySelectorAll('.step');
  var stepImgs = document.querySelectorAll('[data-step-img]');
  if ('IntersectionObserver' in window) {
    var stObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var n = en.target.dataset.step;
        steps.forEach(function (s) { s.classList.toggle('is-active', s === en.target); });
        stepImgs.forEach(function (im) { im.classList.toggle('is-active', im.dataset.stepImg === n); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { stObs.observe(s); });
  }

  /* ---------- Compare slider ---------- */
  var cmp = document.querySelector('[data-compare]');
  if (cmp) {
    var range = cmp.querySelector('input');
    var set = function () { cmp.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', set);
    set();
  }

  /* ---------- Parallax on full-bleed images ---------- */
  var para = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (para.length && !reduceMotion) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      para.forEach(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var progress = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        img.style.transform = 'translate3d(0,' + (progress * -16 - 8).toFixed(2) + '%,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  }

  /* ---------- YouTube playlist (loads player only on click) ---------- */
  var yt = document.querySelector('[data-yt]');
  if (yt) {
    var thumb = yt.querySelector('[data-yt-thumb]');
    var playBtn = yt.querySelector('[data-yt-play]');
    var titleEl = document.querySelector('[data-yt-title]');
    var list = Array.prototype.slice.call(document.querySelectorAll('[data-video]'));
    var load = function (id, autoplay) {
      var old = yt.querySelector('iframe');
      if (old) old.remove();
      if (!autoplay) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1';
      f.title = titleEl.textContent;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      yt.appendChild(f);
      playBtn.hidden = true;
    };
    playBtn.addEventListener('click', function () { load(yt.dataset.id, true); });
    list.forEach(function (b) {
      b.addEventListener('click', function () {
        list.forEach(function (x) { x.classList.toggle('is-active', x === b); });
        yt.dataset.id = b.dataset.video;
        titleEl.textContent = b.querySelector('span').textContent;
        thumb.src = 'https://i.ytimg.com/vi/' + b.dataset.video + '/hqdefault.jpg';
        playBtn.setAttribute('aria-label', 'Play video: ' + titleEl.textContent);
        load(b.dataset.video, true);
      });
    });
  }

  /* ---------- Back to top (the #top header is sticky, so jump to 0 explicitly) ---------- */
  document.querySelectorAll('a[href="#top"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  /* ---------- Contact form embed (LeadConnector) ----------
     form_embed.js resizes the iframe to its content. As a fallback, also apply
     any height the form posts, so the card never shows a gap or a scrollbar. */
  var embed = document.getElementById('inline-QX8FTP0S2dR2yb7Zq6Bx');
  if (embed) {
    window.addEventListener('message', function (e) {
      if (!/(leadconnectorhq\.com|msgsndr\.com)$/.test(String(e.origin).replace(/^https?:\/\//, '').replace(/:\d+$/, ''))) return;
      var d = e.data, h = null;
      if (typeof d === 'string') { try { d = JSON.parse(d); } catch (err) { return; } }
      if (Array.isArray(d) && /height/i.test(String(d[0])) && d[1]) h = d[1].height || d[1];
      else if (d && typeof d === 'object' && d.height) h = d.height;
      h = parseInt(h, 10);
      if (h > 100) embed.style.height = h + 'px';
    });
  }

  /* ---------- HotDoc booking popup + click tracking ----------
     Every "Book" button carries data-book-open. One click listener pushes
     the hotdoc_booking_click event for GTM and opens the booking popup,
     which holds the HotDoc widget so visitors stay on this page. */
  var booking = document.querySelector('[data-booking]');
  var bookingClose = booking && booking.querySelector('.booking__close');
  var bookingOpener = null;
  var openBooking = function (opener) {
    if (!booking) return;
    bookingOpener = opener;
    booking.hidden = false;
    document.body.classList.add('has-booking');
    bookingClose.focus();
  };
  var closeBooking = function () {
    if (!booking || booking.hidden) return;
    booking.hidden = true;
    document.body.classList.remove('has-booking');
    if (bookingOpener) bookingOpener.focus();
  };
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-book-open]');
    if (!btn) return;
    var where = btn.closest('.hdr__nav') ? 'menu' : btn.closest('header') ? 'header' : (function () {
      var s = btn.closest('section, footer');
      return s ? (s.id || s.className.split(' ')[0]) : 'page';
    })();
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'hotdoc_booking_click',
      cta_location: where,
      cta_text: btn.textContent.replace(/\s+/g, ' ').trim(),
      page_path: location.pathname
    });
    openBooking(btn);
  });
  if (booking) {
    booking.querySelectorAll('[data-booking-close]').forEach(function (el) { el.addEventListener('click', closeBooking); });
    document.addEventListener('keydown', function (e) {
      if (booking.hidden) return;
      if (e.key === 'Escape') { closeBooking(); return; }
      if (e.key === 'Tab') {
        /* keep focus inside the popup: close button and widget */
        var items = [bookingClose, booking.querySelector('iframe')];
        var idx = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(idx + (e.shiftKey ? items.length - 1 : 1)) % items.length].focus();
      }
    });
  }

  /* ---------- Year ---------- */
  var yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
