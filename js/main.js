/* Page addresses. Each page has its own address, e.g. bdcarbon.net/team or /biochar-cdr,
   so search engines can list every page. The server sends index.html for these addresses
   (see .htaccess) and the code below shows the right page.
   - Links inside the site change the address without reloading the page.
   - Old addresses such as bdcarbon.net/#/team are moved to /team.
   - Opened straight from disk (file://) the site keeps using #/ addresses.
   Other code asks window.bcnHash() for the current page, in the old "#/slug" form. */
(function() {
  var FILE = location.protocol === 'file:', lastPath = location.pathname;
  window.bcnHash = function() {
    if (FILE) return location.hash;
    var m = location.pathname.match(/^\/([a-z0-9-]+)\/?$/);
    return m ? '#/' + m[1] : location.hash;
  };
  if (!FILE && /^#\/[a-z0-9-]+$/.test(location.hash) && /^\/(index\.html)?$/.test(location.pathname))
    history.replaceState(null, '', '/' + location.hash.slice(2));

  /* every part of the site listens for "hashchange" to know the page changed */
  function changed() {
    lastPath = location.pathname;
    window.dispatchEvent(new Event('hashchange'));
  }
  addEventListener('popstate', function() {
    if (location.pathname !== lastPath) changed();
  });
  document.addEventListener('click', function(e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href^="/"]');
    if (!a || a.target || a.hasAttribute('download')) return;
    var href = a.getAttribute('href');
    if (href.charAt(1) === '/') return;
    var i = href.indexOf('#'),
      path = i < 0 ? href : href.slice(0, i),
      hash = i < 0 ? '' : href.slice(i);
    if (/\.[a-z0-9]+$/i.test(path)) return;
    e.preventDefault();
    if (FILE) {
      location.hash = path.length > 1 ? '#/' + path.slice(1) : (hash || '#home');
      return;
    }
    if (path + hash !== location.pathname + location.hash) history.pushState(null, '', path + hash);
    changed();
  });
})();

/* Speed: service, news and reviewer photos get .near (see the end of css/styles.css), and the
   Google maps get their address (data-src), only when the visitor is about to reach them. */
(function() {
  var els = document.querySelectorAll('#services .svc-card, #v-news .nb-card .nb-vis, #pioneers .rv4-avatar, iframe[data-src]');

  function show(el) {
    if (el.dataset.src) {
      el.src = el.dataset.src;
      el.removeAttribute('data-src');
    } else el.classList.add('near');
  }
  if (!('IntersectionObserver' in window)) {
    [].forEach.call(els, show);
    return;
  }
  var io = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      show(e.target);
    });
  }, {
    rootMargin: '500px 300px'
  });
  [].forEach.call(els, function(el) {
    io.observe(el);
  });
})();

/* Background images are set in the HTML as --img/--bg: url(images/...).
   Browsers resolve such paths from css/styles.css (where they are used), not from the page,
   so turn them into full addresses here. Works on the live site and when opened from disk. */
(function() {
  [].forEach.call(document.querySelectorAll('[style*="url("]'), function(el) {
    ['--img', '--bg'].forEach(function(prop) {
      var v = el.style.getPropertyValue(prop),
        m = v && v.match(/^\s*url\(\s*['"]?([^'")]+)['"]?\s*\)\s*$/);
      if (m && !/^(https?:|data:|\/)/.test(m[1])) {
        el.style.setProperty(prop, 'url("' + new URL(m[1], document.baseURI).href + '")');
      }
    });
  });
})();

/* Sends any form on the page to send.php, which emails it to the BCN inbox.
   Each field is sent under its visible label so the email is easy to read. */
(function() {
  var ENDPOINT = 'send.php';

  function labelFor(form, el) {
    var lab = el.id && form.querySelector('label[for="' + el.id + '"]');
    if (!lab) return el.name;
    var c = lab.cloneNode(true),
      o = c.querySelector('.bc-opt');
    if (o) o.remove();
    return c.textContent.replace(/\s+/g, ' ').trim() || el.name;
  }

  function formName(form) {
    if (form.dataset.form) return form.dataset.form;
    var box = form.closest('.bc-modal'),
      h = (box && box.querySelector('.bc-modal-t')) || form.querySelector('h2,h3'),
      page = document.title.split(' | ')[0];
    return (h ? h.textContent.trim() : 'Website form') + ' (' + page + ')';
  }

  function showError(form, text) {
    var p = form.querySelector('.send-err');
    if (!p) {
      p = document.createElement('p');
      p.className = 'err send-err';
      p.setAttribute('role', 'alert');
      form.appendChild(p);
    }
    p.textContent = text;
    p.hidden = !text;
  }

  window.bcnSend = function(form) {
    var btn = form.querySelector('[type="submit"]'),
      data = new FormData();
    data.append('_form', formName(form));
    [].forEach.call(form.querySelectorAll('input,select,textarea'), function(el) {
      if (!el.name || el.disabled || el.type === 'submit') return;
      data.append(el.name === 'website' ? 'website' : labelFor(form, el), el.value);
    });
    showError(form, '');
    var okMsg = form.querySelector('.ok');
    if (okMsg && !form.classList.contains('bc-wiz')) okMsg.hidden = true;
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }
    return fetch(ENDPOINT, {
      method: 'POST',
      body: data,
      headers: { 'Accept': 'application/json' }
    }).then(function(r) {
      return r.json().catch(function() { return { ok: false }; }).then(function(j) {
        if (!r.ok || !j.ok) throw new Error(j.message || '');
      });
    }).catch(function(e) {
      showError(form, (e && e.message) ||
        'Sorry, your message could not be sent. Please check your connection and try again.');
      throw e;
    }).finally(function() {
      if (btn) {
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
      }
    });
  };

  /* Hidden honeypot field in every form: people never see or fill it, spam bots do. */
  [].forEach.call(document.querySelectorAll('form'), function(form) {
    var i = document.createElement('input');
    i.type = 'text';
    i.name = 'website';
    i.tabIndex = -1;
    i.autocomplete = 'off';
    i.setAttribute('aria-hidden', 'true');
    i.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(i);
  });
})();

(function() {
  var burger = document.querySelector('.burger'),
    nav = document.getElementById('nav'),
    dds = [].slice.call(document.querySelectorAll('.has-dd'));
  if (!burger) return;
  var hdr = document.querySelector('.site-header'),
    logo = document.querySelector('.logo'),
    shell = [document.getElementById('main'), document.querySelector('footer')].filter(Boolean);
  var mq = window.matchMedia('(max-width:960px)');

  function isMobile() {
    return mq.matches;
  }

  function setInert(o) {
    shell.forEach(function(el) {
      el.inert = o;
    });
    if (logo) logo.inert = o;
  }
  var lockY = 0;

  function setMenu(o) {
    nav.classList.toggle('open', o);
    burger.classList.toggle('is-open', o);
    var bp = burger.querySelector('path');
    if (bp) bp.setAttribute('d', o ? 'M6 6l12 12M18 6 6 18' : 'M4 12h16M4 6h16M4 18h16');
    burger.setAttribute('aria-expanded', o);
    burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu');
    setInert(o && isMobile());
    if (o && isMobile()) {
      setTimeout(function() {
        var f = nav.querySelector('a');
        if (f && nav.classList.contains('open')) f.focus({
          preventScroll: true
        });
      }, 80);
    }
  }

  function lockTouch(e) {
    if (nav.classList.contains('open') && isMobile() && !nav.contains(e.target) && e.cancelable) e
      .preventDefault();
  }
  document.addEventListener('touchmove', lockTouch, {
    passive: false
  });
  document.addEventListener('wheel', lockTouch, {
    passive: false
  });

  function tgl(dd) {
    return dd.querySelector('.dd-toggle');
  }

  function setDD(dd, o) {
    dd.classList.toggle('open', o);
    tgl(dd).setAttribute('aria-expanded', o);
  }

  function toggleDD(dd) {
    var was = dd.classList.contains('open');
    dd.classList.remove('suppress');
    closeAll(dd);
    if (was) {
      setDD(dd, false);
      if (!isMobile()) dd.classList.add('suppress');
    } else setDD(dd, true);
  }

  function closeAll(except) {
    dds.forEach(function(d) {
      if (d !== except) setDD(d, false);
    });
  }

  function trapFocus() {
    var list = [burger].concat([].slice.call(nav.querySelectorAll('a[href],button')).filter(function(
    el) {
      var d = el.closest('.dd'),
        h = d && d.closest('.has-dd');
      return !(d && !h.classList.contains('open')) && getComputedStyle(el).visibility !==
        'hidden' && el.getClientRects().length;
    }));
    return list;
  }
  burger.addEventListener('click', function() {
    setMenu(!nav.classList.contains('open'));
  });
  dds.forEach(function(dd) {
    var tog = tgl(dd),
      sl = dd.querySelector(':scope>a');
    if (sl && sl.hasAttribute('data-nolink')) sl.addEventListener('click', function(e) {
      e.preventDefault();
      e.stopPropagation();
      toggleDD(dd);
    });
    tog.addEventListener('click', function(e) {
      e.stopPropagation();
      toggleDD(dd);
    });
    dd.addEventListener('mouseenter', function() {
      dd.classList.remove('suppress');
      if (!isMobile()) tog.setAttribute('aria-expanded', true);
    });
    dd.addEventListener('focusout', function(e) {
      if (e.relatedTarget && !dd.contains(e.relatedTarget)) dd.classList.remove('suppress');
    });
    dd.addEventListener('mouseleave', function() {
      if (!isMobile()) {
        tog.setAttribute('aria-expanded', false);
        dd.classList.remove('open');
      }
    });
  });
  document.addEventListener('click', function(e) {
    dds.forEach(function(d) {
      if (!d.contains(e.target)) setDD(d, false);
    });
  });
  document.addEventListener('keydown', function(e) {
    var open = nav.classList.contains('open');
    if (e.key === 'Escape') {
      if (open) {
        setMenu(false);
        closeAll();
        burger.focus();
      } else {
        dds.forEach(function(dd) {
          var tog = tgl(dd);
          if (dd.classList.contains('open') || tog.getAttribute('aria-expanded') === 'true' ||
            dd.matches(':hover,:focus-within')) {
            dd.classList.add('suppress');
            setDD(dd, false);
            tog.setAttribute('aria-expanded', false);
            if (dd.contains(document.activeElement)) tog.focus();
          }
        });
      }
      return;
    }
    if (e.key === 'Tab' && open && isMobile()) {
      var f = trapFocus(),
        first = f[0],
        last = f[f.length - 1],
        cur = document.activeElement;
      if (e.shiftKey && cur === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && cur === last) {
        e.preventDefault();
        first.focus();
      } else if (f.indexOf(cur) < 0) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  nav.addEventListener('click', function(e) {
    var a = e.target.closest('a');
    if (!a) return;
    if (isMobile()) {
      setMenu(false);
      closeAll();
    } else {
      dds.forEach(function(dd) {
        if (dd.querySelector('.dd').contains(a)) {
          dd.classList.add('suppress');
          setDD(dd, false);
          a.blur();
        }
      });
    }
  });
  addEventListener('hashchange', function() {
    if (isMobile()) {
      setMenu(false);
      closeAll();
    }
  });
  addEventListener('pageshow', function() {
    if (nav.classList.contains('open')) {
      setMenu(false);
      closeAll();
    }
  });
  addEventListener('resize', function() {
    if (!isMobile() && nav.classList.contains('open')) setMenu(false);
  });
})();
(function() {
  document.documentElement.classList.add('js');
  var hdr = document.querySelector('.site-header');

  function onScroll() {
    hdr.classList.toggle('scrolled', window.scrollY > 8);
    spy();
  }
  var links = [].slice.call(document.querySelectorAll('[data-spy]'));

  function spy() {
    var isHome = document.body.classList.contains('home'),
      cur = '';
    if (!isHome) {
      var h = window.bcnHash();
      cur = h === '#/resources' ? 'resources' : /^#\/team(-|$)/.test(h) ? 'team' :
        h === '#/news' ? 'news' : /^#\/carbon-(fest-season|quest)-/.test(h) ?
        'carbon-fest' : /^#\/(terms-and-conditions|privacy-policy)$/.test(h) ||
        h === '#/contact' ? '' : 'services';
    } else {
      cur = 'top';
      ['services', 'about', 'carbon-fest', 'pioneers', 'contact'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 140) cur = (id === 'about' || id ===
          'pioneers') ? 'top' : id;
      });
    }
    links.forEach(function(a) {
      var on = a.dataset.spy === cur;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', (isHome && cur !== 'top') ? 'location' : 'page');
      else a.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', onScroll, {
    passive: true
  });
  onScroll();
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es) {
      es.forEach(function(e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
          (function(t) {
            setTimeout(function() {
              t.classList.remove('reveal', 'in');
            }, 1400);
          })(e.target);
        }
      });
    }, {
      threshold: .12
    });
    els.forEach(function(el) {
      io.observe(el);
    });
  } else els.forEach(function(el) {
    el.classList.add('in');
  });
  // Countdown: set data-date="YYYY-MM-DDTHH:MM:SS" on #countdown to enable
  var cd = document.getElementById('countdown');
  if (cd && cd.dataset.date) {
    var t = new Date(cd.dataset.date).getTime();
    if (!isNaN(t)) {
      cd.hidden = false;
      var tick = function() {
        var d = Math.max(0, t - Date.now()),
          v = {
            d: Math.floor(d / 864e5),
            h: Math.floor(d / 36e5 % 24),
            m: Math.floor(d / 6e4 % 60),
            s: Math.floor(d / 1e3 % 60)
          };
        for (var k in v) {
          cd.querySelector('[data-u=' + k + ']').textContent = v[k];
        }
      };
      tick();
      setInterval(tick, 1000);
    }
  }
})();
(function() {
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var slides = [].slice.call(hero.querySelectorAll('.slide')),
    dots = [].slice.call(hero.querySelectorAll('.dot'));
  var rm = matchMedia('(prefers-reduced-motion: reduce)');
  var i = 0,
    timer = 0,
    t0 = 0,
    foc = false,
    vis = !('IntersectionObserver' in window);
  var raw = getComputedStyle(hero).getPropertyValue('--hero-iv').trim(),
    IV = (/ms$/.test(raw) ? parseFloat(raw) : parseFloat(raw) * 1000) || 7000,
    left = IV;

  function paused() {
    return rm.matches || foc || !vis || document.hidden ||
      document.documentElement.classList.contains('intro-on');
  }

  function restart() {
    var d = dots[i];
    d.classList.remove('active');
    void d.offsetWidth;
    d.classList.add('active');
  }

  function arm() {
    t0 = Date.now();
    timer = setTimeout(function() {
      timer = 0;
      go(i + 1);
    }, left);
  }

  function hold() {
    clearTimeout(timer);
    timer = 0;
    left = Math.max(0, left - (Date.now() - t0));
  }

  function update() {
    var p = paused();
    hero.classList.toggle('is-paused', p);
    if (p) {
      if (timer) hold();
    } else if (!timer) arm();
  }

  /* Load the photo of the slide being shown and of the one after it, not all eight at once. */
  function near(n) {
    slides[(n + slides.length) % slides.length].classList.add('near');
  }
  function nearBoth() {
    near(i);
    if (document.readyState === 'complete') near(i + 1);
    else addEventListener('load', function() {
      near(i + 1);
    });
  }
  if (vis) nearBoth();

  function go(n) {
    if (timer) {
      clearTimeout(timer);
      timer = 0;
    }
    slides[i].classList.remove('active');
    dots[i].classList.remove('active');
    i = (n + slides.length) % slides.length;
    near(i);
    near(i + 1);
    slides[i].classList.add('active');
    restart();
    left = IV;
    update();
  }
  dots.forEach(function(d, n) {
    d.addEventListener('pointerenter', function() {
      near(n);
    });
    d.addEventListener('click', function() {
      go(n);
    });
  });
  var x0 = null;
  hero.addEventListener('touchstart', function(e) {
    x0 = e.touches[0].clientX;
  }, {
    passive: true
  });
  hero.addEventListener('touchend', function(e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) go(dx < 0 ? i + 1 : i - 1);
    x0 = null;
  });
  hero.addEventListener('focusin', function(e) {
    foc = e.target.matches(':focus-visible');
    update();
  });
  hero.addEventListener('focusout', function() {
    foc = false;
    update();
  });
  document.addEventListener('visibilitychange', update);
  /* the opening logo animation covers the hero: start the first slide fresh when it ends */
  addEventListener('bcn-intro-done', function() {
    left = IV;
    restart();
    update();
  });
  if (rm.addEventListener) rm.addEventListener('change', update);
  if ('IntersectionObserver' in window) new IntersectionObserver(function(es) {
    var v = es[es.length - 1].isIntersecting;
    if (v && !vis) {
      nearBoth();
      left = IV;
      restart();
    }
    vis = v;
    update();
  }).observe(hero);
  update();
})();
/* Reviews carousel: middle card in focus, arrows, dots, swipe and arrow keys */
(function() {
  var car = document.getElementById('quotes');
  if (!car) return;
  var view = car.querySelector('.rv4-view'),
    cards = [].slice.call(view.querySelectorAll('.rv4-card')),
    dots = [].slice.call(car.querySelectorAll('.rv4-dots button')),
    n = cards.length,
    cur = 0;
  car.style.setProperty('--dots-w', car.querySelector('.rv4-dots').offsetWidth + 'px');

  function show(i) {
    cur = (i % n + n) % n;
    cards.forEach(function(c, k) {
      var d = (k - cur + n) % n;
      if (d > n / 2) d -= n;
      c.className = 'rv4-card' + (d === 0 ? ' is-active' : d === -1 ? ' is-prev' : d === 1 ? ' is-next' : d < 0 ?
        ' is-out-l' : ' is-out-r');
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
      if (Math.abs(d) <= 2) {
        var av = c.querySelector('.rv4-avatar');
        if (av && view.dataset.near) av.classList.add('near');
      }
    });
    dots.forEach(function(b, k) {
      b.setAttribute('aria-current', k === cur ? 'true' : 'false');
    });
  }
  car.querySelector('.prev').addEventListener('click', function() {
    show(cur - 1);
  });
  car.querySelector('.next').addEventListener('click', function() {
    show(cur + 1);
  });
  dots.forEach(function(b, k) {
    b.addEventListener('click', function() {
      show(k);
    });
  });
  cards.forEach(function(c, k) {
    c.addEventListener('click', function() {
      if (k !== cur) show(k);
    });
  });
  view.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
    else return;
    e.preventDefault();
  });
  var x0 = null;
  view.addEventListener('pointerdown', function(e) {
    x0 = e.clientX;
  });
  view.addEventListener('pointerup', function(e) {
    if (x0 === null) return;
    var dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
  });
  view.addEventListener('pointercancel', function() {
    x0 = null;
  });
  /* Photos of cards next to the one in focus load once the section is close */
  function near() {
    view.dataset.near = '1';
    show(cur);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es) {
      if (es[0].isIntersecting) {
        io.disconnect();
        near();
      }
    }, {
      rootMargin: '500px 0px'
    });
    io.observe(view);
  } else near();
  show(0);
  /* cards appear in place on load, transitions only after that */
  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      car.classList.add('is-ready');
    });
  });
})();
(function() {
  var form = document.getElementById('contact-form');
  document.querySelectorAll('[data-interest]').forEach(function(a) {
    a.addEventListener('click', function() {
      var v = a.dataset.interest;
      ['f-int', 'c-int'].forEach(function(id) {
        var sel = document.getElementById(id);
        if (!sel) return;
        var o = [].slice.call(sel.options),
          m = o.filter(function(x) {
            return x.text === v;
          })[0] || o.filter(function(x) {
            return x.text.indexOf(v) === 0;
          })[0];
        if (m) sel.value = m.value || m.text;
      });
    });
  });
  if (!form) return;
  var rules = {
    name: function(v) {
      return v.trim() ? '' : 'Please enter your name.';
    },
    email: function(v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.';
    },
    interest: function(v) {
      return v ? '' : 'Please choose an option.';
    },
    message: function(v) {
      return v.trim().length >= 10 ? '' : 'Please write at least 10 characters.';
    }
  };

  function check(el) {
    var r = rules[el.name];
    if (!r) return true;
    var m = r(el.value),
      f = el.closest('.field');
    f.classList.toggle('bad', !!m);
    f.querySelector('.err').textContent = m;
    el.setAttribute('aria-invalid', !!m);
    return !m;
  }
  form.querySelectorAll('input,select,textarea').forEach(function(el) {
    el.addEventListener('blur', function() {
      check(el);
    });
    el.addEventListener('input', function() {
      if (el.closest('.field').classList.contains('bad')) check(el);
    });
  });
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var ok = true,
      first = null;
    form.querySelectorAll('input,select,textarea').forEach(function(el) {
      if (!check(el)) {
        ok = false;
        first = first || el;
      }
    });
    if (!ok) {
      first.focus();
      return;
    }
    bcnSend(form).then(function() {
      form.querySelector('.ok').hidden = false;
      form.reset();
    }, function() {});
  });
})();

(function() {
  var T = {
      "agricultural-landscaping": "Agricultural Landscaping | Bangladesh Carbon Network",
      "awd-rice-projects": "AWD Rice Projects | Bangladesh Carbon Network",
      "biochar-cdr": "Biochar Carbon Removal | Bangladesh Carbon Network",
      "dmrv-solutions": "Digital MRV (dMRV) Solutions | Bangladesh Carbon Network",
      "carbon-literacy-capacity-building": "Carbon Literacy & Capacity Building | Bangladesh Carbon Network",
      "erw-projects": "Enhanced Rock Weathering (ERW) | Bangladesh Carbon Network",
      "nature-based-blue-carbon": "Nature-Based & Blue Carbon Solutions | Bangladesh Carbon Network",
      "carbon-sustainability-assessment": "Carbon & Sustainability Assessment | Bangladesh Carbon Network",
      "resources": "Resources | Bangladesh Carbon Network",
      "team": "Team | Bangladesh Carbon Network",
      "team-ceo": "Muhammad Mustakim Billah, Founder & CEO | Bangladesh Carbon Network",
      "team-coo": "Moazzem Hossain, Co-Founder & COO | Bangladesh Carbon Network",
      "team-research": "Md Asikuzzaman Asik, Head of Research & Strategy | Bangladesh Carbon Network",
      "news": "News | Bangladesh Carbon Network",
      "carbon-fest-season-1": "Carbon Fest Season 1 | Bangladesh Carbon Network",
      "carbon-fest-season-2": "Carbon Fest Season 2 | Bangladesh Carbon Network",
      "carbon-quest-exam": "Carbon Quest Practice Exam | Bangladesh Carbon Network",
      "carbon-quest-classes": "Carbon Quest Online Classes | Bangladesh Carbon Network",
      "contact": "Contact | Bangladesh Carbon Network",
      "terms-and-conditions": "Terms and Conditions | Bangladesh Carbon Network",
      "privacy-policy": "Privacy Policy | Bangladesh Carbon Network"
    },
    HT = document.title,
    lastView = '',
    SITE = 'https://bdcarbon.net',
    meta = function(sel) { return document.querySelector(sel); },
    HD = meta('meta[name="description"]').content;

  /* search engines read these per page: title, description, canonical address */
  function seo(slug, vEl) {
    var url = SITE + (slug ? '/' + slug : '/'),
      lead = slug && vEl.querySelector('.page-hero .lead, .page-hero p, .pg-head p, .tx-lead, .cfp-lead'),
      desc = lead ? lead.textContent.replace(/\s+/g, ' ').trim() : HD,
      bad = !slug && location.protocol !== 'file:' && !/^\/(index\.html)?$/.test(location.pathname);
    if (slug && desc.length < 90) desc += ' ' + T[slug].split(' | ')[0] + ' by Bangladesh Carbon Network.';
    meta('meta[name="description"]').content = desc;
    meta('link[rel="canonical"]').href = url;
    meta('meta[property="og:url"]').content = url;
    meta('meta[property="og:title"]').content = slug ? T[slug] : 'Bangladesh Carbon Network (BCN)';
    meta('meta[property="og:description"]').content = desc;
    /* an address that is not a page (a typo) must not be listed by search engines */
    meta('meta[name="robots"]').content = bad ? 'noindex, follow' : 'index, follow, max-image-preview:large';
  }

  function route() {
    var h = window.bcnHash(),
      m = h.match(/^#\/([a-z0-9-]+)$/),
      slug = m && T[m[1]] ? m[1] : null,
      anchor = location.hash.length > 1 && !/^#\//.test(location.hash) &&
        document.getElementById(location.hash.slice(1));
    /* same page, link to a spot on it (e.g. #top): just scroll there */
    if (lastView && lastView === (slug ? 'v-' + slug : 'v-home') && anchor) {
      anchor.scrollIntoView();
      return;
    }
    document.querySelectorAll('.view').forEach(function(v) {
      v.hidden = true;
    });
    document.body.classList.toggle('home', !slug);
    document.body.classList.toggle('inner', !!slug);
    var vEl = document.getElementById(slug ? 'v-' + slug : 'v-home');
    vEl.hidden = false;
    if (lastView && lastView !== vEl.id) {
      vEl.classList.remove('view-in');
      void vEl.offsetWidth;
      vEl.classList.add('view-in');
    }
    lastView = vEl.id;
    if (/^carbon-(fest-season|quest)-/.test(slug) && !document.getElementById('cfp-js')) {
      /* the page script is only fetched when a Carbon Fest page is opened */
      var fs = document.createElement('script');
      fs.id = 'cfp-js';
      fs.src = '/js/carbon-fest.js?v=2026-12-19r';
      document.head.appendChild(fs);
    }
    document.title = slug ? T[slug] : HT;
    seo(slug, vEl);
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));
    if (anchor) anchor.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  route();
})();

(function() {
  var tiles = [].slice.call(document.querySelectorAll('.tile'));

  function play(t) {
    t.classList.remove('play');
    void t.offsetWidth;
    t.classList.add('play');
    clearTimeout(t._pt);
    t._pt = setTimeout(function() {
      t.classList.remove('play');
    }, 2200);
  }
  tiles.forEach(function(t) {
    t.addEventListener('mouseenter', function() {
      play(t);
    });
    t.addEventListener('click', function() {
      if (!t.classList.contains('play')) play(t);
    });
  });
})();


(function() {
  var v = document.getElementById('v-resources');
  if (!v) return;
  var tabs = [].slice.call(v.querySelectorAll('.rs2-tab')),
    panels = [].slice.call(v.querySelectorAll('.rs2-panel')),
    dlg = document.getElementById('rs2-dlg'),
    fr = document.getElementById('rs2-dfr'),
    msg = document.getElementById('rs2-dmsg'),
    ext = document.getElementById('rs2-dext'),
    ttl = document.getElementById('rs2-dt'),
    root = document.documentElement;
  var YT = /^[\w-]{11}$/, DR = /^[\w-]{20,}$/;

  function show(b, focus) {
    tabs.forEach(function(x) {
      var on = x === b;
      x.setAttribute('aria-selected', on);
      x.tabIndex = on ? 0 : -1;
    });
    panels.forEach(function(p) {
      p.hidden = p.id !== 'rs2-p-' + b.dataset.tab;
    });
    if (focus) b.focus();
  }
  tabs.forEach(function(b, i) {
    b.addEventListener('click', function() { show(b); });
    b.addEventListener('keydown', function(e) {
      var k = e.key, j = -1;
      if (k === 'ArrowDown' || k === 'ArrowRight') j = (i + 1) % tabs.length;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = tabs.length - 1;
      if (j > -1) { e.preventDefault(); show(tabs[j], true); }
    });
  });

  /* YouTube cards: valid 11-char ID shows a thumbnail, click loads the player */
  [].forEach.call(v.querySelectorAll('.rs2-vid'), function(c) {
    var id = c.dataset.yt, fm = c.querySelector('.rs2-frame');
    if (!YT.test(id)) { c.classList.add('is-pending'); c.querySelector('.rs2-play').disabled = true; return; }
    fm.style.backgroundImage = 'url(https://i.ytimg.com/vi/' + id + '/hqdefault.jpg)';
    c.querySelector('.rs2-play').addEventListener('click', function() {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0';
      f.title = c.querySelector('h3').textContent;
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      fm.innerHTML = '';
      fm.style.backgroundImage = 'none';
      fm.appendChild(f);
    });
  });

  /* Drive document cards */
  function drive(id, k) { return 'https://drive.google.com/file/d/' + id + '/' + k; }
  [].forEach.call(v.querySelectorAll('.rs2-doc'), function(c) {
    var id = c.dataset.drive, ok = DR.test(id),
      view = c.querySelector('.rs2-view'), lnk = c.querySelector('.rs2-ext');
    if (!ok) {
      c.classList.add('is-pending');
      view.disabled = true;
      view.firstChild.textContent = 'Coming soon';
      lnk.removeAttribute('href');
      lnk.setAttribute('aria-disabled', 'true');
      lnk.tabIndex = -1;
      return;
    }
    lnk.href = drive(id, 'view');
    view.addEventListener('click', function() {
      ttl.textContent = c.querySelector('h3').textContent;
      ext.href = drive(id, 'view');
      msg.hidden = true;
      fr.hidden = false;
      fr.src = drive(id, 'preview');
      root.style.overflow = 'hidden';
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    });
  });
  dlg.addEventListener('click', function(e) {
    if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
  });
  dlg.addEventListener('close', function() {
    fr.src = 'about:blank';
    root.style.overflow = '';
  });
  addEventListener('hashchange', function() { if (dlg.open) dlg.close(); });
})();

(function() {
  var f = document.getElementById('cp-form');
  if (!f) return;
  var R = {
    name: function(v) {
      return v.trim() ? '' : 'Please enter your name.';
    },
    email: function(v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Please enter a valid email address.';
    },
    interest: function(v) {
      return v ? '' : 'Please choose an option.';
    },
    message: function(v) {
      return v.trim().length >= 10 ? '' : 'Please write at least 10 characters.';
    }
  };

  function chk(el) {
    var r = R[el.name];
    if (!r) return true;
    var m = r(el.value),
      d = el.closest('.field');
    d.classList.toggle('bad', !!m);
    d.querySelector('.err').textContent = m;
    el.setAttribute('aria-invalid', !!m);
    return !m;
  }
  f.querySelectorAll('input,select,textarea').forEach(function(el) {
    el.addEventListener('blur', function() {
      chk(el);
    });
    el.addEventListener('input', function() {
      if (el.closest('.field').classList.contains('bad')) chk(el);
    });
  });
  f.addEventListener('submit', function(e) {
    e.preventDefault();
    var ok = true,
      first = null;
    f.querySelectorAll('input,select,textarea').forEach(function(el) {
      if (!chk(el)) {
        ok = false;
        first = first || el;
      }
    });
    if (!ok) {
      first.focus();
      return;
    }
    bcnSend(f).then(function() {
      f.querySelector('.ok').hidden = false;
      f.reset();
    }, function() {});
  });
})();

(function() {
  var L = document.querySelectorAll('.cp-faq');
  if (!L.length) return;
  var rm = matchMedia('(prefers-reduced-motion:reduce)');
  L.forEach(function(d) {
    var sm = d.querySelector('summary'),
      an = null;
    sm.addEventListener('click', function(e) {
      e.preventDefault();
      if (rm.matches) {
        d.open = !d.open;
        return;
      }
      var from = d.offsetHeight,
        opening = !d.open;
      if (an) an.cancel();
      if (opening) {
        d.open = true;
      }
      var to = opening ? sm.offsetHeight + d.querySelector('p').offsetHeight : sm.offsetHeight;
      d.style.height = from + 'px';
      d.style.overflow = 'hidden';
      an = d.animate({
        height: [from + 'px', to + 'px']
      }, {
        duration: 420,
        easing: 'cubic-bezier(.22,1,.36,1)'
      });
      if (!opening) d.classList.add('closing');
      an.onfinish = an.oncancel = function() {
        d.open = opening;
        d.classList.remove('closing');
        d.style.height = d.style.overflow = '';
        an = null;
      };
    });
  });
})();

(function() {
  function m() {
    var h = window.bcnHash();
    document.querySelectorAll('.dd a').forEach(function(a) {
      var on = '#' + a.getAttribute('href') === h;
      a.classList.toggle('current', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  addEventListener('hashchange', m);
  m();
})();

(function() {
  var g = document.querySelector('#services .svc-grid:not(.three)');
  if (!g) return;
  var cards = [].slice.call(g.querySelectorAll('.svc-card')),
    rm = matchMedia('(prefers-reduced-motion:reduce)'),
    raf = 0;
  var box = document.createElement('div');
  box.className = 'svc-dots';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'Browse services');

  function pad() {
    return parseFloat(getComputedStyle(g).paddingLeft) || 0;
  }
  var dots = cards.map(function(c) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'svc-dot';
    b.setAttribute('aria-label', (c.querySelector('h3') || c).textContent.trim());
    b.addEventListener('click', function() {
      g.scrollTo({
        left: c.getBoundingClientRect().left - g.getBoundingClientRect().left + g
          .scrollLeft - pad(),
        behavior: rm.matches ? 'auto' : 'smooth'
      });
    });
    box.appendChild(b);
    return b;
  });
  g.parentNode.insertBefore(box, g.nextSibling);

  function mark() {
    raf = 0;
    var gl = g.getBoundingClientRect().left + pad(),
      k = 0,
      bd = 1e9;
    cards.forEach(function(c, i) {
      var d = Math.abs(c.getBoundingClientRect().left - gl);
      if (d < bd) {
        bd = d;
        k = i;
      }
    });
    if (g.scrollLeft + g.clientWidth >= g.scrollWidth - 2) k = cards.length - 1;
    dots.forEach(function(d, i) {
      if (i === k) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
  }

  function req() {
    if (!raf) raf = requestAnimationFrame(mark);
  }
  g.addEventListener('scroll', req, {
    passive: true
  });
  addEventListener('resize', req);
  addEventListener('hashchange', req);
  mark();
})();

(function() {
  var v = document.getElementById('v-news');
  if (!v) return;
  var cards = [].slice.call(v.querySelectorAll('.nb-card')),
    tabs = [].slice.call(v.querySelectorAll('.rs-tab')),
    q = document.getElementById('nb-search'),
    empty = document.getElementById('nb-empty'),
    pager = document.getElementById('nb-pager'),
    page = 1,
    foot = v.querySelector('.nb-foot'),
    stat = document.getElementById('nb-status'),
    cnt = document.getElementById('nb-count'),
    STEP = 9,
    f = 'all',
    tm = 0,
    io = null,
    rm = matchMedia('(prefers-reduced-motion:reduce)');
  if ('IntersectionObserver' in window) io = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (!e.isIntersecting) return;
      var c = e.target;
      io.unobserve(c);
      c.classList.add('nb-go');
      setTimeout(function() {
        c.classList.remove('nb-wait', 'nb-go');
      }, 1300);
    });
  }, {
    threshold: .1
  });

  function hit(c) {
    var t = q.value.trim().toLowerCase();
    return (f === 'all' || c.dataset.cat === f) && (!t || c.textContent.toLowerCase().indexOf(t) > -1);
  }

  function enter(c, k) {
    if (!io) return;
    c.classList.remove('nb-go');
    c.classList.add('nb-wait');
    c.style.setProperty('--d', (k % 3) * .08 + 's');
    io.observe(c);
  }

  function leave(c) {
    c.hidden = true;
    c.classList.remove('nb-wait', 'nb-go');
    if (io) io.unobserve(c);
  }

  function render() {
    var hits = cards.filter(hit),
      shown = 0,
      k = 0,
      first = null,
      pages = Math.max(1, Math.ceil(hits.length / STEP));
    if (page > pages) page = pages;
    cards.forEach(function(c) {
      var i = hits.indexOf(c),
        on = i >= (page - 1) * STEP && i < page * STEP;
      if (on) {
        shown++;
        if (c.hidden) {
          c.hidden = false;
          enter(c, k++);
          if (!first) first = c;
        }
      } else if (!c.hidden) leave(c);
    });
    empty.hidden = hits.length > 0;
    foot.hidden = hits.length === 0;
    buildPager(pages);
    stat.textContent = hits.length ? 'Showing ' + ((page - 1) * STEP + 1) + '–' + ((page - 1) * STEP + shown) + ' of ' + hits.length + (hits.length === 1 ?
      ' item' : ' items') : '';
    return {
      n: hits.length,
      first: first
    };
  }

  function buildPager(pages) {
    pager.hidden = pages < 2;
    pager.innerHTML = '';
    if (pages < 2) return;

    function btn(label, p, cls, aria) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.className = 'nb-pg' + (cls ? ' ' + cls : '');
      if (aria) b.setAttribute('aria-label', aria);
      if (p < 1 || p > pages) b.disabled = true;
      else if (p === page && /^\d+$/.test(label)) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', function() {
        if (p === page) return;
        page = p;
        var r = render();
        say(r.n);
        var t = document.getElementById('nb-all');
        t.scrollIntoView({
          behavior: rm.matches ? 'auto' : 'smooth',
          block: 'start'
        });
      });
      pager.appendChild(b);
    }
    btn('Previous', page - 1, 'wide', 'Previous page');
    for (var i = 1; i <= pages; i++) btn(String(i), i, '', 'Page ' + i);
    btn('Next', page + 1, 'wide', 'Next page');
  }

  function say(n) {
    cnt.textContent = n === 0 ? 'No news found' : n + (n === 1 ? ' item' : ' items') + ' found';
  }

  function reset() {
    cards.forEach(leave);
    page = 1;
  }
  cards.forEach(function(c) {
    c.hidden = true;
  });
  render();
  tabs.forEach(function(b) {
    b.addEventListener('click', function() {
      f = b.dataset.f;
      tabs.forEach(function(x) {
        x.setAttribute('aria-pressed', x === b);
      });
      reset();
      clearTimeout(tm);
      say(render().n);
    });
  });
  q.addEventListener('input', function() {
    page = 1;
    var r = render();
    clearTimeout(tm);
    tm = setTimeout(function() {
      say(r.n);
    }, 500);
  });
  var dlg = document.getElementById('nb-dlg'),
    root = document.documentElement;

  function lock(o) {
    root.style.overflow = o ? 'hidden' : '';
  }

  function openStory(a) {
    var vis = a.querySelector('.nb-vis');
    dlg.querySelector('#nb-dvis').style.setProperty('--g', vis.style.getPropertyValue('--g'));
    dlg.querySelector('#nb-dvis').style.setProperty('--img', vis.style.getPropertyValue('--img'));
    document.getElementById('nb-dcat').textContent = a.querySelector('.nb-cat').textContent;
    document.getElementById('nb-dico').innerHTML = a.querySelector('.nb-ico').innerHTML;
    document.getElementById('nb-dmeta').innerHTML = a.querySelector('.nb-meta').outerHTML;
    document.getElementById('nb-dt').textContent = a.querySelector('.nb-t').textContent;
    document.getElementById('nb-dtext').innerHTML = a.querySelector('.nb-full').innerHTML;
    /* videos: the YouTube player is only created when the story is opened */
    [].forEach.call(document.querySelectorAll('#nb-dtext .nb-yt'), function(y) {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + y.dataset.yt + '?rel=0';
      f.title = a.querySelector('.nb-t').textContent;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      y.appendChild(f);
    });
    shareLinks();
    dlg.querySelector('.nb-dbody').scrollTop = 0;
    if (!dlg.open) {
      lock(true);
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }
  }
  var shrow = document.getElementById('nb-shrow');

  function newsUrl() {
    return location.protocol === 'file:' ? location.href.split('#')[0] + '#/news' : location.origin + '/news';
  }

  function shareLinks() {
    var u = encodeURIComponent(newsUrl()),
      t = encodeURIComponent(document.getElementById('nb-dt').textContent);
    var m = {
      facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + u,
      whatsapp: 'https://wa.me/?text=' + t + '%20' + u,
      telegram: 'https://t.me/share/url?url=' + u + '&text=' + t,
      x: 'https://twitter.com/intent/tweet?url=' + u + '&text=' + t,
      email: 'mailto:?subject=' + t + '&body=' + u
    };
    [].forEach.call(shrow.querySelectorAll('a'), function(a) { a.href = m[a.dataset.net]; });
  }
  shareLinks();
  shrow.querySelector('[data-net="copy"]').addEventListener('click', function(e) {
    var b = e.currentTarget, lab = b.querySelector('span'), url = newsUrl();
    function done() { b.title = 'Copied'; b.classList.add('ok'); setTimeout(function() { b.title = 'Copy link'; b.classList.remove('ok'); }, 1800); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, done);
    else {
      var i = document.createElement('input');
      i.value = url; document.body.appendChild(i); i.select();
      try { document.execCommand('copy'); } catch (x) {}
      i.remove(); done();
    }
  });
  v.addEventListener('click', function(e) {
    var b = e.target.closest('.nb-open');
    if (b) {
      var a = b.closest('.nb-card');
      if (a) openStory(a);
    }
  });
  dlg.addEventListener('click', function(e) {
    if (e.target === dlg || e.target.closest('.nb-x,[data-close]')) dlg.close();
  });
  dlg.addEventListener('close', function() {
    lock(false);
    document.getElementById('nb-dtext').textContent = '';
  });
  addEventListener('hashchange', function() {
    if (dlg.open) dlg.close();
  });
  var em = document.getElementById('nb-email');
  var sf = document.getElementById('nb-sub-form'),
    er = document.getElementById('nb-email-err'),
    ok = sf.querySelector('.ok');
  sf.addEventListener('submit', function(e) {
    e.preventDefault();
    var val = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      er.textContent = val ? 'Please enter a valid email address.' :
        'Please enter your email address.';
      em.setAttribute('aria-invalid', 'true');
      ok.hidden = true;
      em.focus();
      return;
    }
    er.textContent = '';
    em.removeAttribute('aria-invalid');
    ok.hidden = true;
    bcnSend(sf).then(function() {
      ok.hidden = false;
      sf.reset();
    }, function() {});
  });
  em.addEventListener('input', function() {
    if (em.getAttribute('aria-invalid')) {
      er.textContent = '';
      em.removeAttribute('aria-invalid');
    }
  });
})();

(function() {
  var grid = document.querySelector('.f-grid');
  if (!grid) return;
  // phones: every footer column stays open, no tap-to-open dropdown (user, 2026-12-19)
  grid.classList.add('acc');
  [].slice.call(grid.querySelectorAll('.f-col')).forEach(function(col) {
    col.classList.add('f-static');
  });
})();


(function () {
  var box = document.querySelector('.about-video');
  if (!box) return;
  var v = box.querySelector('video'), b = box.querySelector('.vid-play'), snd = box.querySelector('.vid-sound');
  /* The video file has a white border baked in; CSS enlarges it so only the picture shows.
     The browser's own controls would be cut off by that, so we use a sound button
     and click-to-pause instead. */
  function shown(){ box.classList.add('playing'); }
  function setSound(on){
    v.muted = !on;
    if (snd) {
      snd.setAttribute('aria-pressed', on);
      snd.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    }
  }
  /* Autoplay silently when the video scrolls into view. Never start sound without a click. */
  function auto(){
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setSound(false);
    var p = v.play();
    if (p && p.then) p.then(shown).catch(function(){});
  }
  b.addEventListener('click', function () { setSound(true); shown(); v.play(); });
  if (snd) snd.addEventListener('click', function () { setSound(v.muted); if (v.paused) v.play(); });
  v.addEventListener('click', function () { if (v.paused) v.play(); else v.pause(); });
  var done=false;
  function start(){ if(done) return; done=true; auto(); }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function(es,o){ es.forEach(function(e){ if(e.isIntersecting){ start(); o.disconnect(); } }); },{threshold:.35}).observe(box);
  } else start();
})();

(function () {
  var cards = [].slice.call(document.querySelectorAll('#services .svc-grid:not(.three) .svc-card'));
  if (!cards.length || !matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  var b = document.createElement('div');
  b.className = 'svc-cursor';
  b.setAttribute('aria-hidden', 'true');
  b.textContent = 'Learn More';
  document.body.appendChild(b);
  var x = 0, y = 0, sc = .6, raf = 0;
  function draw() {
    raf = 0;
    b.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%) scale(' + sc + ')';
  }
  function move(e) {
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(draw);
  }
  cards.forEach(function (c) {
    c.addEventListener('mouseenter', function (e) {
      move(e); sc = 1; draw();
      b.style.transition = 'opacity .2s ease';
      b.classList.add('on');
    });
    c.addEventListener('mousemove', move);
    c.addEventListener('mouseleave', function () {
      sc = .6;
      b.classList.remove('on');
      draw();
    });
  });
  addEventListener('scroll', function () { b.classList.remove('on'); }, { passive: true });
})();

(function () {
  function msg(el) {
    var v = el.value.trim();
    if (el.required && !v) return 'This field is required.';
    if (el.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Please enter a valid email address.';
    if (el.type === 'tel' && v && !/^\+?[0-9\s().-]{7,}$/.test(v)) return 'Please enter a valid phone number.';
    return '';
  }
  function check(el) {
    var m = msg(el), f = el.closest('.field'), e = f.querySelector('.err');
    f.classList.toggle('bad', !!m);
    if (m) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
    if (e) e.textContent = m;
    return !m;
  }
  document.querySelectorAll('.bc-form:not(.bc-wiz):not(.bc-cf)').forEach(function (form) {
    var ok = form.querySelector('.ok');
    var FIELDS = '.field input,.field textarea';
    form.querySelectorAll(FIELDS).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.closest('.field').classList.contains('bad')) check(el); });
      el.addEventListener('input', function () { if (el.closest('.field').classList.contains('bad')) check(el); });
    });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var first = null, good = true;
      form.querySelectorAll(FIELDS).forEach(function (el) { if (!check(el)) { good = false; first = first || el; } });
      if (!good) { first.focus(); ok.hidden = true; return; }
      ok.hidden = true;
      bcnSend(form).then(function () { ok.hidden = false; form.reset(); }, function () {});
    });
  });
})();

(function(){
  var cards=[],ticking=false;
  function collect(){cards=[].slice.call(document.querySelectorAll('.bc-stack-sec .bc-deck .bc-card'));}
  function update(){
    ticking=false;
    var ref=window.innerHeight*0.55;
    for(var i=0;i<cards.length;i++){
      var c=cards[i],h=c.offsetHeight;
      if(!h){continue;}
      var ic=c.querySelector('.bc-ic');
      if(!ic){continue;}
      var r=ic.getBoundingClientRect(),y0=r.top+r.height/2;
      var p=(ref-y0)/h;
      p=p<0?0:(p>1?1:p);
      c.style.setProperty('--p',p.toFixed(4));
    }
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(update);}}
  function init(){collect();update();}
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.addEventListener('hashchange',function(){setTimeout(init,60);});
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}else{init();}
  setTimeout(init,600);
})();

(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  var spies=[],ticking=false;
  var anim=null;
  function stopAnim(){if(anim){cancelAnimationFrame(anim.id);anim=null;}}
  function glide(to){
    stopAnim();
    var from=window.pageYOffset,dist=to-from;
    if(reduce||Math.abs(dist)<2){window.scrollTo({top:to,behavior:'instant'});return;}
    var dur=Math.min(950,Math.max(480,Math.abs(dist)*0.45)),t0=null;
    function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;}
    function step(ts){
      if(t0===null){t0=ts;}
      var k=Math.min(1,(ts-t0)/dur);
      window.scrollTo({top:from+dist*ease(k),behavior:'instant'});
      if(k<1){anim.id=requestAnimationFrame(step);}else{anim=null;}
    }
    anim={id:requestAnimationFrame(step)};
  }
  function setup(deck){
    var cards=[].filter.call(deck.children,function(n){return n.classList.contains('bc-card');});
    if(cards.length<2){return;}
    var nav=document.createElement('nav'),ul=document.createElement('ul'),btns=[];
    var sp={cards:cards,btns:btns,cur:-1,lock:-1};
    nav.className='bc-toc';nav.setAttribute('aria-label','Service sections');
    cards.forEach(function(card,i){
      var t=card.querySelector('.bc-t'),ic=card.querySelector('.bc-ic svg');
      var li=document.createElement('li'),b=document.createElement('button'),w=document.createElement('span'),tx=document.createElement('span');
      b.type='button';b.className='bc-toc-i';
      w.className='bc-toc-ic';w.setAttribute('aria-hidden','true');
      if(ic){w.appendChild(ic.cloneNode(true));}
      tx.className='bc-toc-t';tx.textContent=t?t.textContent:'';
      b.appendChild(w);b.appendChild(tx);li.appendChild(b);ul.appendChild(li);btns.push(b);
      b.addEventListener('click',function(){
        sp.lock=i;
        var y;
        if(getComputedStyle(card).position==='sticky'){
          /* land with this card sitting in its stack slot, the cards before it stacked above, the rest still below */
          var top0=card.parentNode.getBoundingClientRect().top+window.pageYOffset;
          var gap=parseFloat(getComputedStyle(card.parentNode).rowGap)||0;
          for(var z=0;z<i;z++){top0+=cards[z].offsetHeight+gap;}
          y=top0-(parseFloat(getComputedStyle(card).top)||lineY());
        }else{
          y=card.getBoundingClientRect().top+window.pageYOffset-lineY()+2;
        }
        glide(Math.max(0,Math.round(y)));
        update();
      });
    });
    nav.appendChild(ul);
    var side=document.createElement('div'),wrapC=document.createElement('div'),head=deck.previousElementSibling;
    side.className='bc-side';wrapC.className='bc-cards';
    if(head&&head.classList.contains('sec-head')){side.appendChild(head);}
    side.appendChild(nav);
    cards.forEach(function(c,n){c.style.setProperty('--i',n);wrapC.appendChild(c);});
    deck.insertBefore(side,deck.firstChild);
    deck.appendChild(wrapC);
    deck.classList.add('bc-spy');
    spies.push(sp);
  }
  function build(){
    var decks=document.querySelectorAll('.bc-stack-sec .bc-deck');
    for(var d=0;d<decks.length;d++){
      if(decks[d].classList.contains('bc-spy')){continue;}
      setup(decks[d]);
    }
  }
  /* same height for every card of a deck while stacking, so each card keeps its slot even at the end of the stack */
  function equalize(){
    for(var k=0;k<spies.length;k++){
      var cs=spies[k].cards,h=0,j;
      for(j=0;j<cs.length;j++){cs[j].style.minHeight='';}
      if(!cs[0].offsetHeight||getComputedStyle(cs[0]).position!=='sticky'){continue;}
      for(j=0;j<cs.length;j++){h=Math.max(h,cs[j].offsetHeight);}
      for(j=0;j<cs.length;j++){cs[j].style.minHeight=h+'px';}
    }
  }
  var eqT=0;
  function reEq(){clearTimeout(eqT);eqT=setTimeout(function(){equalize();update();},120);}
  window.addEventListener('resize',reEq);
  window.addEventListener('hashchange',function(){setTimeout(equalize,80);});
  window.addEventListener('load',reEq);
  function lineY(){
    var hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--head-h'))||76;
    return hh+84;
  }
  function unlock(){for(var k=0;k<spies.length;k++){spies[k].lock=-1;}}
  ['wheel','touchstart','keydown','mousedown'].forEach(function(ev){window.addEventListener(ev,function(){stopAnim();unlock();},{passive:true});});
  function spyLine(){return Math.max(lineY(),Math.round(window.innerHeight*0.55));}
  function update(){
    ticking=false;
    var line=spyLine();
    for(var k=0;k<spies.length;k++){
      var s=spies[k];
      if(!s.cards[0].offsetHeight){continue;}
      var idx=0;
      for(var i=0;i<s.cards.length;i++){
        if(s.cards[i].getBoundingClientRect().top<=line){idx=i;}
      }
      if(s.lock>-1){idx=s.lock;}
      if(idx!==s.cur){
        if(s.cur>-1){s.btns[s.cur].removeAttribute('aria-current');}
        s.btns[idx].setAttribute('aria-current','true');
        if(s.cur>-1){s.cards[s.cur].classList.remove('bc-on');}
        s.cards[idx].classList.add('bc-on');
        s.cur=idx;
        var bar=s.btns[idx].closest('.bc-toc');
        if(bar&&bar.scrollWidth>bar.clientWidth&&bar.scrollHeight<=bar.clientHeight+2){
          var b=s.btns[idx];bar.scrollTo({left:b.offsetLeft-(bar.clientWidth-b.offsetWidth)/2,behavior:reduce?'auto':'smooth'});
        }
      }
    }
  }
  function req(){if(!ticking){ticking=true;requestAnimationFrame(update);}}
  function init(){build();equalize();update();}
  window.addEventListener('scroll',req,{passive:true});
  window.addEventListener('resize',req);
  window.addEventListener('hashchange',function(){setTimeout(update,60);});
  if(document.readyState==='loading'){document.addEventListener('DOMContentLoaded',init);}else{init();}
  setTimeout(function(){equalize();update();},600);
})();

(function(){
  var I={
    user:'<circle cx="12" cy="7" r="4"/><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>',
    building:'<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    msg:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    pin:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    drop:'<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    layers:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    bulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    pen:'<path d="M12 20h9"/><path d="M16.376 3.622a1 1 0 0 1 3.002 3.002L7.368 18.635a2 2 0 0 1-.855.506l-2.872.838a.5.5 0 0 1-.62-.62l.838-2.872a2 2 0 0 1 .506-.854z"/>',
    send:'<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    cal:'<path d="M8 2v4"/><path d="M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    clip:'<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    check:'<path d="M20 6 9 17l-5-5" pathLength="1"/>'
  };
  function svg(n,sw){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(sw||1.75)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[n]+'</svg>';}
  function pick(el,label){
    var t=(label+' '+el.id).toLowerCase();
    if(el.type==='email')return 'mail';
    if(el.type==='tel')return 'phone';
    if(/location|site|district/.test(t))return 'pin';
    if(/farmers|hectares/.test(t))return 'users';
    if(/irrigation|water/.test(t))return 'drop';
    if(/feedstock/.test(t))return 'layers';
    if(/additionality/.test(t))return 'bulb';
    if(/organi[sz]ation/.test(t))return 'building';
    if(/name/.test(t))return 'user';
    if(el.tagName==='TEXTAREA')return 'msg';
    return 'pen';
  }
  function headIcon(h){
    var t=h.textContent.toLowerCase();
    if(/assessment/.test(t))return 'clip';
    if(/consultation/.test(t))return 'cal';
    return 'send';
  }
  document.querySelectorAll('.bc-form:not(.bc-wiz):not(.bc-cf)').forEach(function(form){
    var fields=[].slice.call(form.querySelectorAll('.field'));
    var h=form.querySelector('h3');
    if(h&&!h.classList.contains('bc-fh')){h.classList.add('bc-fh');}
    fields.forEach(function(f){
      var el=f.querySelector('input,textarea');
      if(!el||el.parentNode.classList.contains('fw'))return;
      var lab=f.querySelector('label');
      var w=document.createElement('div');
      w.className='fw'+(el.tagName==='TEXTAREA'?' ta':'');
      el.parentNode.insertBefore(w,el);
      w.appendChild(el);
      w.insertAdjacentHTML('afterbegin','<span class="fi">'+svg(pick(el,lab?lab.textContent:''))+'</span>');
      w.insertAdjacentHTML('beforeend','<span class="fv">'+svg('check',2.6)+'</span>');
    });
    var ok=form.querySelector('.ok');
    if(ok&&!ok.querySelector('.bc-okic')){ok.insertAdjacentHTML('afterbegin','<span class="bc-okic">'+svg('check',3)+'</span>');}

    var inputs=[].slice.call(form.querySelectorAll('input,textarea'));
    function sync(){
      inputs.forEach(function(el){
        var f=el.closest('.field');if(!f)return;
        var has=!!el.value.trim();
        f.classList.toggle('good',has&&!f.classList.contains('bad'));
      });
    }
    inputs.forEach(function(el){
      el.addEventListener('input',function(){if(ok&&!ok.hidden)ok.hidden=true;sync();});
      el.addEventListener('blur',function(){setTimeout(sync,0);});
    });
    form.addEventListener('submit',function(){setTimeout(sync,0);});
    form.addEventListener('reset',function(){setTimeout(sync,0);});
    sync();
  });
})();

(function(){
  var rm=matchMedia('(prefers-reduced-motion: reduce)');
  function msg(el){var v=el.value.trim();if(el.required&&!v)return 'This field is required.';return '';}
  function openModals(){return [].slice.call(document.querySelectorAll('.bc-modal:not([hidden])'));}
  document.querySelectorAll('.bc-fast2').forEach(function(sec){
    var btn=sec.querySelector('.bc-qa-open'),modal=document.getElementById(btn.getAttribute('aria-controls'));
    if(!modal)return;
    document.body.appendChild(modal);
    var form=modal.querySelector('form'),box=modal.querySelector('.bc-modal-box');
    var qs=[].slice.call(modal.querySelectorAll('[data-q]')),review=modal.querySelector('[data-review]'),done=modal.querySelector('[data-done]');
    var back=modal.querySelector('.bc-back'),next=modal.querySelector('.bc-next'),sub=modal.querySelector('.bc-submit'),fin=modal.querySelector('.bc-finish');
    var pl=modal.querySelector('.bc-prog-l'),pp=modal.querySelector('.bc-prog-p'),pb=modal.querySelector('.bc-prog-bar i'),prog=modal.querySelector('.bc-prog');
    var n=qs.length,cur=0,fromReview=false,lastFocus=null;
    function ctl(i){return qs[i].querySelector('input,textarea');}
    function check(el){
      var m=msg(el),f=el.closest('.field'),e=f.querySelector('.err');
      f.classList.toggle('bad',!!m);
      f.classList.toggle('good',!m&&!!el.value.trim());
      if(m)el.setAttribute('aria-invalid','true');else el.removeAttribute('aria-invalid');
      if(e)e.textContent=m;
      return !m;
    }
    qs.forEach(function(st,i){
      var el=ctl(i);
      el.addEventListener('input',function(){var f=el.closest('.field');if(f.classList.contains('bad'))check(el);else f.classList.toggle('good',!!el.value.trim());});
      el.addEventListener('keydown',function(ev){if(ev.key==='Enter'&&el.tagName!=='TEXTAREA'){ev.preventDefault();go();}});
    });
    function buildReview(){
      var dl=review.querySelector('.bc-rv');dl.innerHTML='';
      qs.forEach(function(st,i){
        var lab=st.querySelector('label'),clone=lab.cloneNode(true),o=clone.querySelector('.bc-opt');if(o)o.remove();
        var v=ctl(i).value.trim(),row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd'),eb=document.createElement('button');
        dt.textContent=clone.textContent.trim();
        dd.textContent=v||'Not answered';if(!v)dd.className='empty';
        eb.type='button';eb.className='bc-rv-e';eb.textContent='Edit';eb.setAttribute('aria-label','Edit answer: '+dt.textContent);
        eb.addEventListener('click',function(){fromReview=true;show(i);});
        row.appendChild(dt);row.appendChild(dd);row.appendChild(eb);dl.appendChild(row);
      });
    }
    function show(i,noFocus){
      cur=i;
      qs.forEach(function(st,k){st.hidden=k!==i;});
      review.hidden=i!==n;done.hidden=i!==n+1;
      var isQ=i<n,isRv=i===n,isDone=i===n+1;
      prog.hidden=isDone;
      var total=n+1;
      if(isQ){pl.textContent='Step '+(i+1)+' of '+total;pp.textContent=Math.round((i+1)/total*100)+'%';pb.style.width=((i+1)/total*100)+'%';}
      if(isRv){pl.textContent='Review';pp.textContent='100%';pb.style.width='100%';buildReview();}
      back.hidden=!(isQ&&i>0&&!fromReview)&&!isRv;
      next.hidden=!isQ;
      (next.querySelector('.bl')||next).textContent=(isQ&&(i===n-1||fromReview))?'Review':'Next';
      sub.hidden=!isRv;fin.hidden=!isDone;
      if(!noFocus){
        var t=isQ?ctl(i):isRv?sub:fin;
        setTimeout(function(){if(t)t.focus({preventScroll:true});box.scrollTop=0;},30);
      }
    }
    function go(){
      if(cur<n){
        if(!check(ctl(cur))){ctl(cur).focus();return;}
        if(fromReview||cur===n-1){fromReview=false;show(n);}else show(cur+1);
      }
    }
    next.addEventListener('click',go);
    back.addEventListener('click',function(){
      if(cur===n){fromReview=false;show(n-1);}
      else if(cur>0)show(cur-1);
    });
    form.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(cur!==n)return;
      bcnSend(form).then(function(){show(n+1);},function(){});
    });
    function reset(){
      form.reset();fromReview=false;
      qs.forEach(function(st,i){var f=st.querySelector('.field');f.classList.remove('bad','good');var e=f.querySelector('.err');if(e)e.textContent='';ctl(i).removeAttribute('aria-invalid');});
    }
    function lock(on){
      var h=document.documentElement;
      if(on){var sw=window.innerWidth-h.clientWidth;h.style.overflow='hidden';if(sw>0)h.style.paddingRight=sw+'px';}
      else{h.style.overflow='';h.style.paddingRight='';}
    }
    function open(){
      lastFocus=document.activeElement;
      if(cur===n+1)reset();
      modal.hidden=false;lock(true);show(cur);
    }
    function close(){
      modal.hidden=true;
      if(!openModals().length)lock(false);
      if(cur===n+1){reset();cur=0;}
      if(lastFocus&&lastFocus.focus)lastFocus.focus({preventScroll:true});
    }
    modal._close=close;
    btn.addEventListener('click',open);
    modal.querySelectorAll('[data-close]').forEach(function(c){c.addEventListener('click',close);});
    modal.addEventListener('keydown',function(ev){
      if(ev.key==='Escape'){ev.stopPropagation();close();return;}
      if(ev.key==='Tab'){
        var f=[].slice.call(modal.querySelectorAll('button,input,textarea,[tabindex="0"]')).filter(function(e){return !e.hidden&&!e.closest('[hidden]')&&!e.disabled&&e.offsetParent!==null&&e.name!=='website';});
        if(!f.length)return;
        var first=f[0],last=f[f.length-1];
        if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus();}
        else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus();}
      }
    });
  });
  window.addEventListener('hashchange',function(){openModals().forEach(function(m){if(m._close)m._close();});});
})();

(function(){
  var f=document.getElementById('cp-form');
  if(!f)return;
  var fields=[].slice.call(f.querySelectorAll('.field'));
  function sync(){
    setTimeout(function(){
      fields.forEach(function(fd){
        var el=fd.querySelector('input,select,textarea');
        fd.classList.toggle('good',!!el.value.trim()&&!fd.classList.contains('bad'));
      });
    },0);
  }
  f.addEventListener('input',sync);f.addEventListener('change',sync);f.addEventListener('focusout',sync);
  f.addEventListener('submit',sync);
  f.addEventListener('reset',function(){setTimeout(function(){fields.forEach(function(fd){fd.classList.remove('good','bad');});},0);});
  var ok=f.querySelector('.ok');
  f.addEventListener('input',function(){if(ok&&!ok.hidden)ok.hidden=true;});
})();

/* Footer "Back to top" link */
(function() {
  var up = document.querySelector('.f-up');
  if (!up) return;
  up.addEventListener('click', function(e) {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* Footer illustrated street: the parts rise in once when it scrolls into
   view, and the moving parts run only while it is on screen. */
(function() {
  var s = document.querySelector('.f-scene');
  if (!s || !('IntersectionObserver' in window)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  s.classList.add('fs-armed');
  new IntersectionObserver(function(es) {
    var v = es[es.length - 1].isIntersecting;
    s.classList.toggle('is-vis', v);
    if (v) s.classList.add('is-in');
  }, { threshold: .2 }).observe(s);
})();

/* Team profiles: show name, title and contact icons under the photo once the heading has scrolled away */
(function () {
  if (!("IntersectionObserver" in window)) return;
  var head = document.querySelector("header");
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var r = e.boundingClientRect;
      var on = !e.isIntersecting && r.height > 0 && r.top < 100;
      var m = e.target.closest(".tx-page").querySelector(".tx-mini");
      m.classList.toggle("on", on);
      m.inert = !on;
    });
  }, { rootMargin: "-" + ((head && head.offsetHeight) || 76) + "px 0px 0px 0px" });
  document.querySelectorAll(".tx-page h1").forEach(function (h) { io.observe(h); });
})();

/* Team profile documents. Each button has data-doc = the Google Drive file ID.
   The file opens in a popup with no download link; the sandbox stops Drive's own "open in new window" button. */
(function() {
  var dlg = document.getElementById('tx-dlg');
  if (!dlg) return;
  var body = document.getElementById('tx-dbody'), root = document.documentElement;
  [].forEach.call(document.querySelectorAll('[data-doc]'), function(b) {
    b.addEventListener('click', function() {
      var f = document.createElement('iframe');
      document.getElementById('tx-dt').textContent = b.dataset.title;
      f.title = b.dataset.title;
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
      f.referrerPolicy = 'no-referrer';
      f.src = 'https://drive.google.com/file/d/' + b.dataset.doc + '/preview';
      body.textContent = '';
      body.appendChild(f);
      root.style.overflow = 'hidden';
      dlg.showModal();
    });
  });
  dlg.addEventListener('click', function(e) { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
  dlg.addEventListener('close', function() { body.textContent = ''; root.style.overflow = ''; });
  addEventListener('popstate', function() { if (dlg.open) dlg.close(); });
})();

/* Founder profile gallery: photos and the YouTube video open full screen, with arrows and arrow keys */
(function() {
  var lb = document.getElementById('tx-lb');
  if (!lb) return;
  var box = lb.querySelector('.tx-lbm'), cap = lb.querySelector('p'), root = document.documentElement, at = 0;
  var set = [].filter.call(document.querySelectorAll('.tx-g'), function(b) {
    var ok = !('yt' in b.dataset) || /^[\w-]{11}$/.test(b.dataset.yt) && b.dataset.yt !== 'YOUTUBE_VIDEO_ID';
    if (!ok) b.parentNode.hidden = true;
    return ok;
  });

  function show(i) {
    var b = set[at = (i + set.length) % set.length], e;
    if (b.dataset.yt) {
      e = document.createElement('iframe');
      e.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
      e.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      e.allowFullscreen = true;
      e.title = b.dataset.cap;
    } else {
      e = document.createElement('img');
      e.src = b.dataset.full;
      e.alt = b.dataset.cap;
    }
    box.textContent = '';
    box.appendChild(e);
    cap.textContent = b.dataset.cap;
  }
  set.forEach(function(b, i) {
    b.addEventListener('click', function() {
      show(i);
      root.style.overflow = 'hidden';
      lb.showModal();
    });
  });
  lb.querySelector('.tx-lbp').addEventListener('click', function() { show(at - 1); });
  lb.querySelector('.tx-lbn').addEventListener('click', function() { show(at + 1); });
  lb.addEventListener('click', function(e) { if (e.target === lb || e.target === box || e.target.closest('.tx-lbx')) lb.close(); });
  lb.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowLeft') show(at - 1);
    else if (e.key === 'ArrowRight') show(at + 1);
  });
  lb.addEventListener('close', function() { box.textContent = ''; root.style.overflow = ''; });
  addEventListener('popstate', function() { if (lb.open) lb.close(); });
})();

/* Our Services: point at, focus or tap a panel to open it */
(function() {
  var l = [].slice.call(document.querySelectorAll('.svp-i')), mouse = matchMedia('(hover:hover) and (min-width:961px)');
  function open(x) {
    l.forEach(function(y) {
      y.classList.toggle('on', y === x);
      y.querySelector('.svp-n').setAttribute('aria-expanded', y === x);
    });
  }
  l.forEach(function(x) {
    x.addEventListener('mouseenter', function() { if (mouse.matches) open(x); });
    x.querySelector('.svp-n').addEventListener('focus', function(e) { if (e.target.matches(':focus-visible')) open(x); });
    x.addEventListener('click', function(e) { if (!e.target.closest('a')) open(x); });
  });
})();
/* Carbon Fest flow: the line draws itself when the steps come into view */
(function() {
  var f = document.querySelector('.cf5');
  if (!f) return;
  if (!('IntersectionObserver' in window)) { f.classList.add('go'); return; }
  new IntersectionObserver(function(es, o) {
    es.forEach(function(e) { if (e.isIntersecting) { f.classList.add('go'); o.disconnect(); } });
  }, { threshold: .35 }).observe(f);
})();
/* Links to the syllabus open Resources on its Carbon Fest tab */
document.addEventListener('click', function(e) {
  var a = e.target.closest('a[data-rs-tab]'), t = a && document.getElementById('rs2-t-' + a.dataset.rsTab);
  if (t) t.click();
});
