/* Carbon Fest season pages: logo animations, photo viewer, segment panels, practice exam, notify form.
   Loaded by main.js only when one of these pages is opened. */
(function() {
  var Q = [
    {"q": "Figure 1 shows Bangladesh’s 2022 greenhouse gas emissions by sector, as reported in NDC 3.0. Which sector does bar Q (38%) represent?", "img": 1, "o": ["Energy", "Waste", "Industrial processes and product use (IPPU)", "Agriculture, forestry and other land use (AFOLU)"], "a": 3, "e": "P = Energy (49%), Q = AFOLU (38%), R = Waste (11%), S = IPPU (3%). AFOLU emissions come mainly from livestock and rice cultivation, which is why AWD and livestock methane projects matter so much in Bangladesh."},
    {"q": "Figure 2 shows Bangladesh’s business-as-usual (BAU) emissions rising to 418.40 MtCO2e by 2035. If Bangladesh meets both its unconditional (6.39%) and conditional (13.92%) targets, what would 2035 emissions be, approximately?", "img": 2, "o": ["252 MtCO2e", "333 MtCO2e", "360 MtCO2e", "392 MtCO2e"], "a": 1, "e": "Total cut = 6.39% + 13.92% = 20.31%. 418.40 × 0.2031 ≈ 84.97 Mt. 418.40 − 84.97 ≈ 333.4 MtCO2e. Traps: 392 Mt applies only the unconditional cut, 360 Mt only the conditional cut, and 252 Mt is the 2022 base-year level."},
    {"q": "Under NDC 3.0, Bangladesh plans a 6.39% unconditional and a 13.92% conditional cut below BAU by 2035. Roughly what share of the total planned reduction depends on international support?", "img": 0, "o": ["14%", "31%", "50%", "69%"], "a": 3, "e": "The conditional part depends on international finance, technology and capacity support. Share = 13.92 ÷ (6.39 + 13.92) = 13.92 ÷ 20.31 ≈ 0.685, so about 69%. 31% is the unconditional share; 14% confuses the target with the share."},
    {"q": "Bangladesh “pre-launched” its national carbon market framework, setting rules to generate, authorise and trade emission reductions under Article 6 and the voluntary market. Where did this happen?", "img": 0, "o": ["COP29 in Baku, Azerbaijan (November 2024)", "COP31 in Antalya, Türkiye (November 2026)", "COP30 in Belém, Brazil (November 2025)", "The G20 summit"], "a": 2, "e": "The framework was pre-launched at COP30 in partnership with the World Bank and the Partnership for Market Implementation (PMI). In December 2025 the Department of Environment also launched an Article 6 Implementation Guidebook for the Private Sector with Japan."},
    {"q": "A Gazipur agri-company wants its AWD rice project authorised for international transfer under Article 6. Which national office should it approach first?", "img": 0, "o": ["Department of Environment (Article 6 Designated National Authority)", "Bangladesh Bank", "National Board of Revenue", "Bangladesh Agricultural Development Corporation"], "a": 0, "e": "The Department of Environment, under the Ministry of Environment, Forest and Climate Change, is Bangladesh’s Designated National Authority (DNA). It handles authorisation of carbon market activities under Article 6."},
    {"q": "Ahead of the 13th parliamentary election, BNP unveiled its manifesto on 6 February 2026. Which pair of environmental pledges did it include?", "img": 0, "o": ["Ban all brick kilns and plant one billion mangroves", "Introduce a national carbon tax and close every coal power plant", "Plant 250 million trees in five years and dig or re-excavate 20,000 km of rivers and canals", "Reach net zero by 2030 and 100% renewable power by 2032"], "a": 2, "e": "National press coverage of the manifesto reported pledges to plant 250 million trees over five years and to excavate and re-excavate 20,000 km of rivers and canals, along with green jobs and climate resilience. This question tests recall of published pledges only, not any view on them."},
    {"q": "If a pledge to plant 250 million trees is spread evenly over five years (365 days a year), about how many trees must be planted every day?", "img": 0, "o": ["About 50,000", "About 137,000", "About 685,000", "About 1.37 million"], "a": 1, "e": "5 years × 365 days = 1,825 days. 250,000,000 ÷ 1,825 ≈ 136,986, so about 137,000 trees a day. 685,000 is the daily rate if all 250 million were planted in one year."},
    {"q": "COP29 in Baku (2024), called the “Finance COP”, agreed a New Collective Quantified Goal (NCQG). Which description is correct?", "img": 0, "o": ["US$100 billion a year by 2020, renewed until 2030", "US$1.3 trillion a year paid only by developed countries by 2030", "US$30 billion a year for adaptation by 2027", "At least US$300 billion a year by 2035, led by developed countries, within a wider call for US$1.3 trillion a year from all sources"], "a": 3, "e": "The NCQG replaced the old US$100 billion goal. Developed countries take the lead on at least US$300 billion a year by 2035, and all actors are called on to scale finance to US$1.3 trillion a year. Many developing countries said US$300 billion was far too low."},
    {"q": "Besides the finance goal, which carbon-market milestone did COP29 deliver?", "img": 0, "o": ["The remaining Article 6 rules were agreed, completing the Paris Agreement rulebook", "The Clean Development Mechanism was created", "A single global carbon tax was adopted", "The voluntary carbon market was banned"], "a": 0, "e": "On day one countries agreed standards for the UN-run Article 6.4 mechanism (the Paris Agreement Crediting Mechanism). By the end, the outstanding Article 6.2 and 6.4 guidance was finalised, so every part of the Paris Agreement rulebook was complete."},
    {"q": "COP30’s main decision in Belém was called the “Global Mutirão”. Which adaptation finance goal did it set?", "img": 0, "o": ["Double adaptation finance by 2025 only", "Halve adaptation finance by 2030", "At least triple adaptation finance by 2035", "Spend US$1 trillion on adaptation by 2027"], "a": 2, "e": "“Mutirão” means collective effort. The decision called for tripling adaptation finance by 2035 and launched the Global Implementation Accelerator and the Belém Mission to 1.5. It also recognised the Baku-to-Belém Roadmap to US$1.3 trillion."},
    {"q": "Which statement about COP31 (Antalya, Türkiye, 9–22 November 2026) is correct?", "img": 0, "o": ["The Antalya Pact was adopted unanimously with a fossil fuel phase-out date", "It created a single global carbon price", "It was held in Brazil and co-hosted by Japan", "Its overall cover decision, the “Antalya Pact”, was not adopted, but about 80 countries backed a target of 35% of final energy from electricity by 2035"], "a": 3, "e": "COP31 ran almost two days over time. The Antalya Pact failed to reach consensus, mainly over fossil fuels and finance, although decisions on adaptation, just transition and finance were adopted. Electrification was the presidency’s headline theme."},
    {"q": "Put the host cities of COP28 to COP31 (2023–2026) in the correct order.", "img": 0, "o": ["Dubai → Baku → Belém → Antalya", "Baku → Dubai → Antalya → Belém", "Dubai → Belém → Baku → Antalya", "Belém → Dubai → Baku → Antalya"], "a": 0, "e": "COP28 Dubai, UAE (2023): first Global Stocktake. COP29 Baku, Azerbaijan (2024): NCQG and Article 6. COP30 Belém, Brazil (2025): Global Mutirão. COP31 Antalya, Türkiye (2026): electrification, with no Antalya Pact."},
    {"q": "Figure 3 shows the life cycle of a carbon project. Which step belongs in the box marked “?”", "img": 3, "o": ["Leakage assessment by the buyer", "Verification by an independent auditor", "Setting the baseline", "Auction of the credits"], "a": 1, "e": "After monitoring, an independent third party verifies the reported reductions. Only verified reductions are issued as credits, and a credit is retired once it is used, so it cannot be sold again. The baseline is set earlier, at the design stage."},
    {"q": "Suppose a new law makes rooftop solar compulsory for all new garment factories. Factory X installs rooftop solar only to obey the law, then applies for carbon credits. What is the main problem?", "img": 0, "o": ["Leakage", "Lack of permanence", "The project is too small", "The reduction is not additional, because the law would have made it happen anyway"], "a": 3, "e": "A project is additional only if the reduction goes beyond what would happen anyway. When a law already requires the action, the reduction is not additional (it fails the “regulatory surplus” test), so it should not earn credits."},
    {"q": "A project protects 500 ha of forest in Sylhet from logging, but the loggers simply move to an unprotected forest nearby. What is this called?", "img": 0, "o": ["Leakage", "Additionality", "Permanence", "Corresponding adjustment"], "a": 0, "e": "Leakage means the project pushes emissions outside its boundary. Standards require leakage to be assessed and subtracted from the credited reductions."},
    {"q": "Bangladesh authorises reductions from a cookstove project to be transferred to Japan, and Japan counts them towards its own NDC. What must Bangladesh do so the same tonnes are not counted twice?", "img": 0, "o": ["Count the tonnes in its NDC as well", "Charge Japan an export tax", "Apply a corresponding adjustment, adding those tonnes back to its own emissions balance", "Cancel the project after the first year"], "a": 2, "e": "Under Article 6.2 (including Japan’s Joint Crediting Mechanism), the host country makes a corresponding adjustment so each tonne counts towards only one country’s NDC. This prevents double counting."},
    {"q": "Figure 4 shows the field pipe in a Boro plot under Alternate Wetting and Drying (AWD). The water has dropped 15 cm below the soil surface. What should the farmer do?", "img": 4, "o": ["Wait two more weeks before irrigating", "Re-irrigate the plot to about 5 cm of standing water", "Drain the field further", "Add extra urea instead of water"], "a": 1, "e": "In “safe AWD” the farmer re-floods when the water in the pipe falls about 15 cm below the surface, and keeps the field flooded around flowering. Letting the soil dry between floodings cuts methane from rice paddies while protecting yield."},
    {"q": "A farmer cooperative uses AWD on 200 ha for one Boro season. The verified reduction is 2 tCO2e per hectare. 10% of the credits go to a buffer pool, and the rest sell at US$12 each. What is the revenue?", "img": 0, "o": ["US$2,400", "US$3,600", "US$4,320", "US$4,800"], "a": 2, "e": "200 ha × 2 t = 400 credits. After the 10% buffer: 400 × 0.9 = 360 credits. 360 × US$12 = US$4,320. US$4,800 forgets the buffer."},
    {"q": "One tonne of rice-husk biochar contains 80% carbon, and 80% of that carbon stays stable for more than 100 years. How much CO2 does it durably remove? (Convert C to CO2 by multiplying by 44/12.)", "img": 0, "o": ["About 0.64 tCO2", "About 2.35 tCO2", "About 2.93 tCO2", "About 3.67 tCO2"], "a": 1, "e": "Stable carbon = 1 × 0.80 × 0.80 = 0.64 t C. CO2 = 0.64 × 44/12 ≈ 2.35 tCO2. 0.64 forgets the CO2 conversion, 2.93 ignores stability, and 3.67 is pure carbon with nothing deducted."},
    {"q": "Which of these projects faces the highest risk of reversal, meaning the stored carbon could return to the atmosphere?", "img": 0, "o": ["A mangrove plantation on a cyclone-prone coast", "Solar Home Systems", "Improved cookstoves", "Brick kiln efficiency upgrades"], "a": 0, "e": "Stored carbon in trees can be lost to cyclones, erosion or cutting, so nature-based projects must manage permanence, usually with a buffer pool. The other three avoid emissions, and avoided emissions cannot be “released” later."}
  ];
  var s1 = document.getElementById('v-carbon-fest-season-1'),
    calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* posters are set here so the home page never downloads them */
  document.querySelectorAll('.cfp video[data-poster]').forEach(function(v) { v.poster = v.dataset.poster; });

  /* the season tabs stay just under the site header */
  function top() {
    var h = document.querySelector('.site-header'), p = h && getComputedStyle(h).position;
    var y = p === 'fixed' || p === 'sticky' ? Math.round(h.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--cfp-top', y + 'px');
  }
  top();
  addEventListener('resize', top);

  /* logo animations: the first plays once when seen, the others on hover (once when seen on touch screens) */
  function play(v) {
    if (calm || !v.paused) return;
    if (!v.getAttribute('src')) v.src = v.dataset.src;
    v.play().catch(function() {});
  }
  var touch = !matchMedia('(hover: hover)').matches,
    io = new IntersectionObserver(function(es) {
      es.forEach(function(e) {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        play(e.target);
      });
    }, { threshold: .6 });
  /* "Three challenges, one day": these logos loop for as long as they are on screen */
  var loopIo = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      if (e.isIntersecting) play(e.target);
      else e.target.pause();
    });
  }, { threshold: .25 });
  s1.querySelectorAll('#cfp-three .cfp-logo video').forEach(function(v) {
    v.loop = true;
    loopIo.observe(v);
  });
  s1.querySelectorAll('.cfp-logo video').forEach(function(v) {
    if (v.loop) return;
    if (v.hasAttribute('data-auto') || touch) io.observe(v);
    else v.parentNode.addEventListener('mouseenter', function() { play(v); });
    v.addEventListener('ended', function() { v.load(); }); /* back to the finished logo */
  });

  /* films: playable once a YouTube ID is set in data-yt */
  function film(b) {
    var id = b.dataset.yt, box = b.querySelector('.cfp-vimg');
    /* a play sign like on the classes, and a popup once there is an ID */
    var ok = /^[\w-]{11}$/.test(id), g = el(ok ? 'button' : 'span', 'cfp-pl');
    g.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.600a.8.8 0 0 0 1.200.7l10.900-6.800a.8.8 0 0 0 0-1.400L9.200 4.500a.8.8 0 0 0-1.200.7z"/></svg>';
    box.append(g);
    if (!ok) return;
    g.type = 'button';
    g.setAttribute('aria-label', 'Play video: ' + b.dataset.title);
    box.style.cursor = 'pointer';
    box.onclick = function() { openVideo({ youtube: id, title: b.dataset.title }); };
  }
  document.querySelectorAll('.cfp .cfp-vid').forEach(film);

  /* online classes open in a popup over the page; closing it removes the player, so the video stops */
  var tv = el('dialog', 'cfp-tv'), screen = el('div', 'cfp-tvs'), shut = el('button', 'cfp-tvx'), name = el('p');
  shut.type = 'button';
  shut.setAttribute('aria-label', 'Close video');
  shut.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  tv.append(shut, screen, name);
  document.body.append(tv);
  function stop() {
    if (tv.open) tv.close();
    screen.replaceChildren();
  }
  tv.onclick = function(e) { if (e.target === tv || shut.contains(e.target)) stop(); };
  tv.addEventListener('close', function() { if (!tv.open) stop(); }); /* Esc */
  addEventListener('popstate', stop);
  function openVideo(c) {
    var f = el('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + c.youtube + '?autoplay=1&rel=0&playsinline=1';
    f.title = c.title;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    screen.replaceChildren(f);
    name.textContent = c.title;
    tv.setAttribute('aria-label', c.title);
    tv.showModal();
  }

  /* online classes: the latest two on Season 1, all of them on their own page with categories and pages */
  function card(c, h) {
    var li = el('li', 'cfp-class'), v = el('div', 'cfp-vimg'), g = el('img'), p = el('p'), t = el('time', '',
      new Date(c.date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
    if (c.image || c.youtube) {
      g.loading = 'lazy';
      g.alt = '';
      g.src = c.image || 'https://i.ytimg.com/vi/' + c.youtube + '/hqdefault.jpg'; /* no slide: YouTube's own picture */
      v.append(g);
    }
    t.dateTime = c.date;
    p.append(t, el('span', '', c.by));
    li.append(v, el(h, '', c.title), p);
    /* every class shows the play sign; it becomes a button once the class has a YouTube ID */
    var ready = /^[\w-]{11}$/.test(c.youtube), b = el(ready ? 'button' : 'span', 'cfp-pl');
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.600a.8.8 0 0 0 1.200.7l10.900-6.800a.8.8 0 0 0 0-1.400L9.200 4.500a.8.8 0 0 0-1.200.7z"/></svg>';
    v.append(b);
    if (c.length) v.append(el('span', 'cfp-len', c.length));
    if (ready) {
      b.type = 'button';
      b.setAttribute('aria-label', 'Play video: ' + c.title);
      li.classList.add('is-video');
      li.onclick = function() { openVideo(c); }; /* the whole card opens the video */
    }
    return li;
  }
  var cats = document.getElementById('cfp-cats'), all = document.getElementById('cfp-list'), pager = document.getElementById('cfp-pager'),
    none = document.getElementById('cfp-none'), find = document.getElementById('cfp-find'), CLASSES = [], PER_PAGE = 12, page = 1;
  /* categories and classes come from data/online-classes.json, so an admin panel can write that file later.
     youtube: the 11-character video ID (the part after v= in the link), empty until the recording is ready; length: shown on the picture, such as 48:20, may stay empty */
  fetch('/data/online-classes.json').then(function(r) {
    if (!r.ok) throw r;
    return r.json();
  }).then(function(d) {
    CLASSES = d.classes.slice().sort(function(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
    PER_PAGE = d.perPage || 12;
    CLASSES.slice(0, 2).forEach(function(c) { document.getElementById('cfp-latest').append(card(c, 'h4')); });
    [''].concat(d.categories).forEach(function(x) {
      var o = el('option', '', (x || 'All categories') + ' (' + CLASSES.filter(function(c) { return !x || c.category === x; }).length + ')');
      o.value = x;
      cats.append(o);
    });
    find.oninput = cats.onchange = function() {
      page = 1;
      listing();
    };
    listing();
  }).catch(function() {
    none.textContent = 'The classes could not be loaded. Please try again.';
    none.hidden = false;
  });
  function listing(moved) {
    var words = find.value.toLowerCase().split(/\s+/), hits = CLASSES.filter(function(c) {
      var t = c.title.toLowerCase();
      return (!cats.value || c.category === cats.value) && words.every(function(x) { return t.indexOf(x) > -1; });
    }), pages = Math.ceil(hits.length / PER_PAGE), from = (page - 1) * PER_PAGE, now = hits.slice(from, from + PER_PAGE);
    all.replaceChildren.apply(all, now.map(function(c) { return card(c, 'h2'); }));
    document.getElementById('cfp-count').textContent = !hits.length ? '' : 'Showing ' + (from + 1) + ' to ' + (from + now.length) + ' of ' + hits.length + ' classes';
    none.textContent = hits.length ? '' : find.value.trim() ? 'No classes match your search.' : 'No classes in this category yet.';
    none.hidden = hits.length > 0;
    pager.hidden = pages < 2;
    pager.replaceChildren();
    function go(x, p, c, a) {
      var b = el('button', 'nb-pg' + c, x);
      b.type = 'button';
      b.setAttribute('aria-label', a);
      b.disabled = p < 1 || p > pages;
      if (p === page) b.setAttribute('aria-current', 'page');
      else b.onclick = function() {
        page = p;
        listing(true);
      };
      pager.append(b);
    }
    go('Previous', page - 1, ' wide', 'Previous page');
    for (var i = 1; i <= pages; i++) go(i, i, '', 'Page ' + i);
    go('Next', page + 1, ' wide', 'Next page');
    if (!moved) return;
    pager.querySelector('[aria-current]').focus({ preventScroll: true });
    document.getElementById('cfp-classes').scrollIntoView({ behavior: 'instant', block: 'start' });
  }

  /* exam card: the soft green light follows the mouse, then goes back to its corner */
  var go = document.getElementById('cfp-sit');
  if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var now, aim, tick = 0, home = false;
    var light = function() {
      var far = 0;
      now = now.map(function(v, i) {
        far = Math.max(far, Math.abs(aim[i] - v));
        return v + (aim[i] - v) * .22;
      });
      var still = far < .5, rest = still && home;
      ['--lx', '--ly', '--lw', '--lh', '--la'].forEach(function(k, i) {
        if (rest) go.style.removeProperty(k);
        else go.style.setProperty(k, i < 4 ? now[i].toFixed(1) + 'px' : now[i].toFixed(3));
      });
      if (rest) now = null;
      tick = still ? 0 : requestAnimationFrame(light);
    };
    var shine = function(to, leaving) {
      now = now || [go.clientWidth, 0, 900, 420, .34];
      aim = to;
      home = leaving;
      tick = tick || requestAnimationFrame(light);
    };
    go.addEventListener('pointermove', function(e) {
      if (e.pointerType !== 'mouse') return;
      var r = go.getBoundingClientRect();
      shine([e.clientX - r.left, e.clientY - r.top, 420, 420, .5], false);
    });
    go.addEventListener('pointerleave', function() { if (now) shine([go.clientWidth, 0, 900, 420, .34], true); });
  }

  /* poster wall arrows */
  var wall = s1.querySelector('.cfp-wall');
  /* the arrows slide the posters along at an even pace and stop with a poster at the left edge;
     another click carries on from there, and touching or wheeling the row takes over */
  var sliding = 0, goal = 0;
  function rest() {
    cancelAnimationFrame(sliding);
    sliding = 0;
    wall.style.scrollSnapType = '';
  }
  function slide(d) {
    var from = wall.scrollLeft, max = wall.scrollWidth - wall.clientWidth, t0 = 0,
      pad = parseFloat(getComputedStyle(wall).paddingLeft), base = sliding ? goal : from, want = base + d * wall.clientWidth * .7,
      stops = [].map.call(wall.children, function(c) { return c.getBoundingClientRect().left - wall.getBoundingClientRect().left + from - pad; })
        .filter(function(x) { return d * (x - base) > 8; });
    wall.querySelectorAll('img').forEach(function(i) { i.loading = 'eager'; });
    goal = stops.length ? stops.reduce(function(a, b) { return Math.abs(b - want) < Math.abs(a - want) ? b : a; }) : want;
    goal = Math.max(0, Math.min(max, goal));
    cancelAnimationFrame(sliding);
    if (calm) { wall.scrollLeft = goal; return; }
    var time = Math.min(900, 380 + Math.abs(goal - from) * .5);
    wall.style.scrollSnapType = 'none';
    sliding = requestAnimationFrame(function step(now) {
      t0 = t0 || now;
      var t = Math.min(1, (now - t0) / time);
      wall.scrollLeft = from + (goal - from) * (1 - Math.cos(Math.PI * t)) / 2;
      if (t < 1) sliding = requestAnimationFrame(step);
      else rest();
    });
  }
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function(e) { wall.addEventListener(e, rest, { passive: true }); });
  s1.querySelectorAll('[data-rail]').forEach(function(b) {
    b.addEventListener('click', function() {
      slide(+b.dataset.rail);
    });
  });

  /* Moments: the photo under the mouse grows and the others make room; the first one is big again when the mouse leaves.
     On touch screens the first tap grows a photo and the next one opens it. */
  var grow = s1.querySelector('.cfp-grow'), shots = [].slice.call(grow.querySelectorAll('.cfp-shot')), open1 = null;
  function big(c) {
    shots.forEach(function(x) { x.classList.toggle('is-on', x === c); });
  }
  shots.forEach(function(c) {
    c.addEventListener('pointerenter', function(e) { if (e.pointerType === 'mouse') big(c); });
    c.addEventListener('pointerdown', function(e) { open1 = e.pointerType === 'mouse' || c.classList.contains('is-on'); });
    c.addEventListener('focusin', function(e) { if (e.target.matches(':focus-visible')) big(c); });
    c.addEventListener('click', function(e) {
      var ok = open1 !== false;
      open1 = null;
      big(c);
      if (!ok) e.stopPropagation();
    }, true);
  });
  grow.addEventListener('pointerleave', function(e) { if (e.pointerType === 'mouse') big(shots[0]); });
  grow.addEventListener('focusout', function(e) { if (!grow.contains(e.relatedTarget) && !lb.open && !grow.matches(':hover')) big(shots[0]); });

  /* photo and poster viewer */
  var lb = document.getElementById('cfp-lb'), im = lb.querySelector('img'), cp = lb.querySelector('p'),
    st = lb.querySelector('.cfp-lbs'), set = [], at = 0, tip = '';
  function show(n) {
    at = (n + set.length) % set.length;
    st.classList.remove('big');
    im.src = set[at].dataset.full;
    im.alt = set[at].querySelector('img').alt;
    cp.textContent = set[at].dataset.cap + ' (' + (at + 1) + '/' + set.length + ')';
    if (tip) cp.append(el('small', '', tip));
  }
  s1.querySelectorAll('[data-gal]').forEach(function(g) {
    var l = [].slice.call(g.querySelectorAll('.cfp-ph'));
    l.forEach(function(b, n) {
      b.addEventListener('click', function() {
        set = l;
        tip = g.dataset.tip || '';
        show(n);
        lb.showModal();
      });
    });
  });
  im.addEventListener('click', function(e) { /* zoom in on the spot that was clicked, and out again */
    var r = im.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (!st.classList.toggle('big')) return;
    st.scrollLeft = im.offsetLeft + x * im.offsetWidth - st.clientWidth / 2;
    st.scrollTop = im.offsetTop + y * im.offsetHeight - st.clientHeight / 2;
  });
  var from; /* swipe to the next or previous picture, unless zoomed in */
  st.addEventListener('touchstart', function(e) {
    from = e.touches.length === 1 && !st.classList.contains('big') ? e.touches[0] : null;
  }, { passive: true });
  st.addEventListener('touchend', function(e) {
    if (!from) return;
    var dx = e.changedTouches[0].clientX - from.clientX, dy = e.changedTouches[0].clientY - from.clientY;
    from = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(at + (dx < 0 ? 1 : -1));
  }, { passive: true });
  lb.addEventListener('click', function(e) {
    var d = e.target.closest('[data-d]');
    if (d) show(at + +d.dataset.d);
    else if (e.target === st || e.target === lb || e.target.closest('.cfp-x')) lb.close();
  });
  lb.addEventListener('keydown', function(e) {
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
  });

  /* leaving the page closes the viewer and pauses every video */
  addEventListener('hashchange', function() {
    if (lb.open) lb.close();
    document.querySelectorAll('.cfp video').forEach(function(v) { v.pause(); });
  });

  /* practice exam, after Exam Camp: every question on one page, an answer sheet to jump around,
     a clock, marks for later, a check before submitting, then the marked sheet with explanations */
  var room = document.getElementById('cfp-practice'), box = document.getElementById('cfp-exam'), sheet = document.getElementById('cfp-omr'),
    clock = document.getElementById('cfp-time'), send = document.getElementById('cfp-send'), sure = document.getElementById('cfp-sure'),
    intro = box.innerHTML, run, mine, flag, began, ends, tick, L = 'ABCD';
  function el(t, c, x) {
    var e = document.createElement(t);
    if (c) e.className = c;
    if (x != null) e.textContent = x;
    return e;
  }
  function btn(c, x, f) {
    var b = el('button', 'btn btn-green' + c, x);
    b.type = 'button';
    b.onclick = f;
    return b;
  }
  function fig(q) {
    var g = el('img'), d = {'1': [900, 450], '2': [900, 450], '3': [900, 245], '4': [846, 594]}[q.img];
    g.width = d[0]; /* known size, so questions do not move when the picture arrives */
    g.height = d[1];
    g.src = '/images/carbon-fest/mcq-' + q.img + '.webp';
    g.alt = 'Figure ' + q.img + ' for this question';
    return g;
  }
  function mmss(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000));
    return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
  }
  function seen() { return room.getClientRects().length > 0; }
  function toTop() { if (seen()) room.scrollIntoView({ behavior: 'instant', block: 'start' }); }
  function jump(i) {
    var c = box.querySelectorAll('.cfp-item')[i];
    if (!c) return;
    c.hidden = false;
    c.scrollIntoView({ behavior: 'instant', block: 'start' });
    c.querySelector('.cfp-q').focus({ preventScroll: true });
  }
  /* the question on screen is outlined on the sheet; on phones the number strip follows along */
  var spy = new IntersectionObserver(function(es) {
    es.forEach(function(e) {
      var b = sheet.children[[].indexOf.call(e.target.parentNode ? e.target.parentNode.children : [], e.target)];
      if (!b) return;
      b.classList.toggle('is-now', e.isIntersecting);
      if (e.isIntersecting && sheet.scrollWidth > sheet.clientWidth) sheet.scrollTo({ left: b.offsetLeft - sheet.clientWidth / 2 + 22, behavior: 'instant' });
    });
  }, { rootMargin: '-40% 0px -59% 0px' });
  function watch(list) {
    spy.disconnect();
    sheet.scrollLeft = 0;
    [].forEach.call(list.children, function(c) { spy.observe(c); });
  }
  /* the answer sheet: n rows of A to D */
  function draw(n) {
    sheet.replaceChildren();
    sheet.style.setProperty('--rows', n > 10 ? Math.ceil(n / 2) : n);
    for (var i = 0; i < n; i++) {
      var r = el(run ? 'button' : 'div', 'cfp-mk');
      if (run) {
        r.type = 'button';
        r.onclick = jump.bind(null, i);
      }
      r.append(el('b', '', i + 1));
      for (var k = 0; k < 4; k++) r.append(el('i', '', L[k]));
      sheet.append(r);
      if (run) row(i);
    }
  }
  function row(i, done) {
    var r = sheet.children[i], a = mine[i], q = run[i], s = a === undefined ? 'not answered' : 'answered ' + L[a];
    r.classList.toggle('is-on', a !== undefined);
    r.classList.toggle('is-flag', !done && !!flag[i]);
    [].forEach.call(r.querySelectorAll('i'), function(b, k) {
      b.className = done && a !== undefined && k === q.a ? 'good' : k === a ? (done ? 'bad' : 'on') : '';
    });
    if (done) {
      r.classList.remove('is-on');
      if (a !== undefined) r.classList.add(a === q.a ? 'is-good' : 'is-bad');
      s = a === undefined ? 'not answered' : a === q.a ? 'correct' : 'wrong';
    } else if (flag[i]) s += ', marked for later';
    r.setAttribute('aria-label', 'Question ' + (i + 1) + ': ' + s);
  }
  function setup() {
    run = null;
    box.innerHTML = intro;
    room.className = 'cfp-room';
    send.hidden = true;
    var f = box.querySelector('form');
    function pick() {
      var n = +new FormData(f).get('n');
      draw(n);
      clock.textContent = mmss(n * 6e4);
      f.querySelector('.btn').textContent = 'Start: ' + n + ' questions, ' + n + ' minutes';
    }
    f.addEventListener('change', pick);
    f.addEventListener('submit', function(e) {
      e.preventDefault();
      begin(+new FormData(f).get('n'));
    });
    pick();
  }
  function begin(n) {
    var a = Q.slice(), list = el('ol', 'cfp-paper');
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j];
      a[j] = t;
    }
    run = a.slice(0, n);
    mine = [];
    flag = [];
    room.className = 'cfp-room is-live';
    run.forEach(function(q, i) {
      var li = el('li', 'cfp-item'), fs = el('fieldset'), lg = el('legend', 'cfp-q'), m = el('button', 'cfp-later');
      lg.append(el('b', '', i + 1 + '.'), ' ' + q.q);
      lg.tabIndex = -1;
      fs.append(lg);
      if (q.img) fs.append(fig(q));
      q.o.forEach(function(o, k) {
        var l = el('label', 'cfp-opt'), r = el('input');
        r.type = 'radio';
        r.name = 'q' + i;
        r.onchange = function() {
          mine[i] = k;
          row(i);
        };
        l.append(r, el('i', '', L[k]), el('span', '', o));
        fs.append(l);
      });
      m.type = 'button';
      m.innerHTML = '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4z"/></svg>';
      m.setAttribute('aria-label', 'Mark question ' + (i + 1) + ' for later');
      m.setAttribute('aria-pressed', false);
      m.title = 'Mark for later';
      m.onclick = function() {
        flag[i] = !flag[i];
        m.setAttribute('aria-pressed', flag[i]);
        m.title = flag[i] ? 'Marked for later' : 'Mark for later';
        row(i);
      };
      li.append(fs, m);
      list.append(li);
    });
    draw(n);
    box.replaceChildren(list, btn('', 'Submit exam', check));
    watch(list);
    send.hidden = false;
    began = Date.now();
    ends = began + n * 6e4;
    clearInterval(tick);
    tick = setInterval(beat, 500);
    beat();
    list.querySelector('.cfp-q').focus({ preventScroll: true });
    toTop();
  }
  function beat() {
    var left = ends - Date.now();
    clock.textContent = mmss(left);
    clock.classList.toggle('is-low', left <= 6e4);
    if (left <= 0) result(true);
  }
  function count() { return run.filter(function(q, i) { return mine[i] !== undefined; }).length; }
  function check() {
    var a = count(), m = flag.filter(Boolean).length, n = run.length;
    sure.querySelector('p').textContent = 'You answered ' + a + ' of ' + n + ' questions.' + (m ? ' ' + m + ' marked for later.' : '');
    sure.showModal();
  }
  send.onclick = check;
  sure.addEventListener('click', function(e) {
    var v = e.target.value;
    if (v || e.target === sure) sure.close();
    if (v === 'yes') result();
  });
  ['popstate', 'hashchange'].forEach(function(x) { addEventListener(x, function() { if (sure.open) sure.close(); }); });
  function result(late) {
    clearInterval(tick);
    if (sure.open) sure.close();
    var n = run.length, right = run.filter(function(q, i) { return mine[i] === q.a; }).length, left = n - count(), wrong = n - right - left,
      card = el('div', 'cfp-sum'), top = el('div', 'cfp-res'), ring = el('div', 'cfp-ring'), side = el('div'), h = el('h2', '', 'You got ' + right + ' out of ' + n),
      filter = el('div', 'cfp-filter'), list = el('ol', 'cfp-rev'), used = mmss(Math.min(Date.now(), ends) - began);
    room.className = 'cfp-room is-done';
    send.hidden = true;
    clock.classList.remove('is-low');
    clock.textContent = used;
    ring.style.setProperty('--v', right / n * 100);
    ring.append(el('b', '', Math.round(right / n * 100) + '%'));
    h.tabIndex = -1;
    side.append(h, el('p', '', right + ' correct, ' + wrong + ' wrong, ' + left + ' not answered. ' + (late ? 'Time ran out, so your answers were submitted.' : 'You took ' + used + '.')));
    top.append(ring, side);
    run.forEach(function(q, i) {
      var a = mine[i], s = a === undefined ? 'none' : a === q.a ? 'good' : 'bad', li = el('li', 'cfp-item'), opts = el('ul', 'cfp-all'), w = el('p', 'cfp-why'), lg = el('p', 'cfp-q');
      li.dataset.s = s;
      lg.tabIndex = -1;
      lg.append(el('b', '', i + 1 + '.'), ' ' + q.q);
      li.append(lg);
      if (q.img) li.append(fig(q));
      if (s === 'none') li.append(el('strong', 'cfp-skip', 'Not answered'));
      /* all four options: the correct one is green, a wrong pick is red (named only for screen readers); a skipped question gets no colour */
      q.o.forEach(function(o, k) {
        var ok = s !== 'none' && k === q.a, r = el('li', 'cfp-opt' + (ok ? ' is-ok' : k === a ? ' is-no' : '')), t = el('span', '', o);
        r.append(el('i', '', L[k]), t);
        if (ok || k === a) r.append(el('span', 'sr-only', !ok ? ' (your answer, wrong)' : k === a ? ' (your answer, correct)' : ' (correct answer)'));
        opts.append(r);
      });
      w.append(el('b', '', 'Explanation: '), q.e);
      li.append(opts, w);
      list.append(li);
      row(i, true);
    });
    [['All', 'all', n], ['Wrong', 'bad', wrong], ['Not answered', 'none', left], ['Correct', 'good', right]].forEach(function(x, k) {
      if (!x[2]) return;
      var b = el('button', '', x[0] + ' (' + x[2] + ')');
      b.type = 'button';
      b.setAttribute('aria-pressed', !k);
      b.onclick = function() {
        [].forEach.call(filter.children, function(c) { c.setAttribute('aria-pressed', c === b); });
        [].forEach.call(list.children, function(c) { c.hidden = x[1] !== 'all' && c.dataset.s !== x[1]; });
      };
      filter.append(b);
    });
    card.append(top, filter);
    box.replaceChildren(card, list, btn('', 'Try again', function() {
      setup();
      toTop();
    }));
    watch(list);
    if (seen()) h.focus({ preventScroll: true });
    toTop();
  }
  setup();

  /* Season 2: the photo behind "See how it all began" moves slower than the page */
  var look = document.querySelector('.cfp-look'), pic = look.querySelector('img'), still = matchMedia('(prefers-reduced-motion: reduce)'), due = 0;
  function drift() {
    due = 0;
    if (still.matches) { pic.style.transform = ''; return; }
    var r = look.getBoundingClientRect(), h = innerHeight;
    if (!r.height || r.bottom < 0 || r.top > h) return;
    var at = (r.top + r.height / 2 - h / 2) / ((h + r.height) / 2); /* 1 entering at the bottom, 0 in the middle, -1 leaving at the top */
    pic.style.transform = 'translate3d(0,' + (-at * r.height * .14).toFixed(1) + 'px,0)';
  }
  function ask() { if (!due) due = requestAnimationFrame(drift); }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  if (still.addEventListener) still.addEventListener('change', ask);
  ask();

  /* Season 2: notify me */
  var f = document.getElementById('cfp-notify'), m = f.querySelector('#cfp-email'), er = f.querySelector('#cfp-email-err');
  f.addEventListener('submit', function(e) {
    e.preventDefault();
    var bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.value.trim());
    er.textContent = bad ? 'Please enter a valid email address.' : '';
    m.setAttribute('aria-invalid', bad);
    if (bad) return m.focus();
    bcnSend(f).then(function() {
      f.querySelector('.ok').hidden = false;
      f.reset();
    }, function() {});
  });
})();
