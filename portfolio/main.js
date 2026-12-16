(function () {
  "use strict";
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var EMAIL = "bouchaddekhdora@gmail.com";

  var META = {
    fr: { title: "Dorra Bouchaddekh · Product Engineer & Product Builder", desc: "Dorra Bouchaddekh, Product Engineer & Product Builder à Paris. J’aime autant construire le produit que décider de ce qu’il peut devenir. Product, design et engineering, sur Android, iOS et Web.", copied: "Adresse copiée", menu: "Menu", close: "Fermer" },
    en: { title: "Dorra Bouchaddekh · Product Engineer & Product Builder", desc: "Dorra Bouchaddekh, Product Engineer & Product Builder in Paris. I enjoy building the product as much as deciding what it can become. Product, design and engineering, on Android, iOS and Web.", copied: "Email copied", menu: "Menu", close: "Close" }
  };

  /* hex maps */
  var pattern = "acbab0ccab0b0aacb0bcaa0b";
  d.querySelectorAll("[data-hex]").forEach(function (el) {
    el.innerHTML = pattern.split("").map(function (c) { return '<i class="' + (c === "0" ? "" : c) + '"></i>'; }).join("");
  });

  /* language */
  var lang = "fr";
  try { lang = localStorage.getItem("db-lang") || "fr"; } catch (e) {}
  if (!META[lang]) lang = "fr";
  function setLang(l) {
    lang = l;
    root.lang = l;
    d.title = META[l].title;
    var m = d.querySelector('meta[name="description"]'); if (m) m.setAttribute("content", META[l].desc);
    d.querySelectorAll(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === l)); });
    d.querySelectorAll("[data-alt-" + l + "]").forEach(function (img) { img.alt = img.getAttribute("data-alt-" + l); });
    try { localStorage.setItem("db-lang", l); } catch (e) {}
  }
  d.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang); }); });
  setLang(lang);

  /* menu */
  var nav = d.getElementById("nav"), mb = d.getElementById("menuBtn");
  mb.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    mb.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); } });
  d.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });

  /* header + active link */
  var bar = d.getElementById("bar");
  var links = Array.prototype.slice.call(nav.querySelectorAll("a"));
  var ticking = false;
  function onScroll() {
    ticking = false;
    bar.classList.toggle("solid", window.scrollY > 20);
    var cur = null, best = -Infinity, lim = window.innerHeight * 0.35;
    links.forEach(function (a) {
      var s = d.querySelector(a.getAttribute("href"));
      var t = s ? s.getBoundingClientRect().top : Infinity;
      if (t < lim && t > best) { best = t; cur = a; }
    });
    links.forEach(function (a) { a.classList.toggle("on", a === cur); a.toggleAttribute("aria-current", a === cur); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* copy email */
  var toast = d.getElementById("toast");
  d.getElementById("copyMail").addEventListener("click", function () {
    var done = function () {
      toast.textContent = META[lang].copied;
      toast.classList.add("show");
      clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove("show"); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(done, function () { fallback(); done(); });
    } else { fallback(); done(); }
    function fallback() {
      var ta = d.createElement("textarea"); ta.value = EMAIL; d.body.appendChild(ta); ta.select();
      try { d.execCommand("copy"); } catch (e) {}
      ta.remove();
    }
  });

  /* ===== creative space: scroll-driven ribbon (Lenis) ===== */
  var space = d.getElementById("work"), orbit = d.getElementById("orbit");
  var stage = space.querySelector(".space-stage");
  var cards = Array.prototype.slice.call(orbit.querySelectorAll(".pcard"));
  var pz = cards.map(function (c) { return c.querySelector(".pz"); });
  var shade = cards.map(function (c) { return c.querySelector(".shade"); });
  var N = cards.length, GAP = 0.3, HOLD = 0.06;
  var reduceM = window.matchMedia("(prefers-reduced-motion: reduce)");
  var wideQ = window.matchMedia("(min-width: 768px)");
  var mode = "", running = false, inView = false, last = 0;
  var target = 0, current = 0, scrollY0 = window.scrollY;
  var M = {}, swT = [], swC = [], zOrder = "";

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* Lenis: smooth scrolling for the whole page (not with reduced motion) */
  var lenis = null;
  if (!reduceM.matches && window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.2,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      autoRaf: false,
      prevent: function (node) { return !!(node.closest && node.closest(".case-dlg")); }
    });
    lenis.on("scroll", function (e) { scrollY0 = e.scroll; onScroll(); if (jMode) jOnScroll(); if (FX) fxOnScroll(); });
  }

  function measure() {
    if (mode === "ribbon") {
      var r = space.getBoundingClientRect();
      M.top = r.top + window.scrollY; M.range = Math.max(1, space.offsetHeight - window.innerHeight);
      M.W = stage.clientWidth; M.H = stage.clientHeight;
      M.cw = cards[0].offsetWidth; M.ch = cards[0].offsetHeight;
      M.size = clamp(Math.min(M.H / 860, M.W / 1300), 0.72, 1.12);
      M.cy = M.H * 0.6; M.A = M.H * 0.15;
      drawPath();
      onScroll();
    } else if (mode === "swipe") {
      M.W = orbit.clientWidth;
      M.cx = cards.map(function (c) { return c.offsetLeft + c.offsetWidth / 2; });
      M.step = N > 1 ? M.cx[1] - M.cx[0] : 1;
      onRowScroll();
    }
    kick();
  }

  /* the path: an open S, lower-left -> centre (closest) -> upper-right */
  function pt(u) { var s = 2 * u - 1; return { x: M.W * (0.5 + (u - 0.5) * 1.05), y: M.cy - M.A * (0.2 * s + 0.8 * s * s * s) }; }
  function slope(u) { var s = 2 * u - 1; return (-M.A * 2 * (0.2 + 2.4 * s * s)) / (M.W * 1.05); }
  function drawPath() {
    var svg = stage.querySelector(".ribbon-path");
    if (!svg) {
      svg = d.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("class", "ribbon-path"); svg.setAttribute("aria-hidden", "true");
      svg.appendChild(d.createElementNS("http://www.w3.org/2000/svg", "path"));
      stage.insertBefore(svg, stage.querySelector(".space-in"));
    }
    svg.setAttribute("viewBox", "0 0 " + M.W + " " + M.H);
    var dd = "";
    for (var k = 0; k <= 48; k++) { var p = pt(-0.1 + 1.2 * k / 48); dd += (k ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1); }
    svg.firstChild.setAttribute("d", dd);
  }

  /* only transform and opacity are written here */
  function renderRibbon() {
    var p = current * (N - 1), order = [];
    for (var i = 0; i < N; i++) {
      var u = 0.5 - (p - i) * GAP, uc = clamp(u, 0, 1);
      var pos = pt(u), k = Math.sin(Math.PI * uc), e = k * k * (3 - 2 * k);
      var fade = u < 0 ? clamp(1 + u / 0.12, 0, 1) : u > 1 ? clamp(1 - (u - 1) / 0.12, 0, 1) : 1;
      var sc = (0.8 + 0.2 * e) * M.size;
      var rz = clamp(Math.atan(slope(uc)) * 180 / Math.PI * 0.6, -8, 8);
      var ry = clamp((u - 0.5) * 30, -15, 15);
      var c = cards[i];
      c.style.transform = "translate3d(" + (pos.x - M.cw / 2).toFixed(2) + "px," + (pos.y - M.ch / 2).toFixed(2) + "px,0) rotate(" + rz.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) scale(" + sc.toFixed(4) + ") translate3d(0,var(--lift),0)";
      c.style.opacity = ((0.5 + 0.5 * e) * fade).toFixed(3);
      c.style.visibility = fade < 0.01 ? "hidden" : "";
      shade[i].style.opacity = ((1 - e) * 0.5).toFixed(3);
      // parallax: the image drifts against the card (scale 1.1 leaves room)
      pz[i].style.transform = "translate3d(0," + ((0.5 - uc) * 8).toFixed(2) + "%,0) scale(1.1)";
      order.push([e, i]);
    }
    order.sort(function (a, b) { return a[0] - b[0]; });
    var key = order.map(function (o) { return o[1]; }).join();
    if (key !== zOrder) { zOrder = key; order.forEach(function (o, r) { cards[o[1]].style.zIndex = String(10 + r); }); }
  }
  function renderSwipe(a) {
    for (var i = 0; i < N; i++) {
      swC[i] += (swT[i] - swC[i]) * a;
      var f = swC[i];
      cards[i].style.transform = "translate3d(0,var(--lift),0) scale(" + (0.92 + 0.08 * f).toFixed(4) + ")";
      cards[i].style.opacity = (0.7 + 0.3 * f).toFixed(3);
    }
  }

  /* one requestAnimationFrame loop: Lenis + the ribbon (ribbon work only while on screen) */
  function step(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var a = 1 - Math.exp(-dt * 5), busy = false;
    if (inView && mode === "ribbon") {
      current += (target - current) * a;
      if (Math.abs(target - current) < 0.0002) current = target; else busy = true;
      renderRibbon();
    } else if (inView && mode === "swipe") {
      renderSwipe(a);
      for (var i = 0; i < N; i++) if (Math.abs(swT[i] - swC[i]) > 0.001) busy = true;
    }
    return busy;
  }
  if (lenis) {
    var loop = function (now) { lenis.raf(now); var a = 1 - Math.exp(-Math.min(0.05, (now - last) / 1000) * 5); jStep(now, a); fxStep(now, a); step(now); requestAnimationFrame(loop); };
    requestAnimationFrame(function (t) { last = t; loop(t); });
  }
  function tick(now) { if (step(now) && inView) requestAnimationFrame(tick); else running = false; }
  function kick() {
    if (lenis || running || !inView || mode === "static" || !mode) return;
    running = true; last = performance.now(); requestAnimationFrame(tick);
  }

  function onScroll() {
    if (mode !== "ribbon") return;
    var y = lenis ? scrollY0 : window.scrollY;
    target = clamp(((y - M.top) / M.range - HOLD) / (1 - 2 * HOLD), 0, 1);
    kick();
  }
  function onRowScroll() {
    if (mode !== "swipe") return;
    var c = orbit.scrollLeft + M.W / 2;
    for (var i = 0; i < N; i++) swT[i] = 1 - clamp(Math.abs(M.cx[i] - c) / M.step, 0, 1);
    kick();
  }
  function scrollForP(p) { return M.top + (HOLD + p * (1 - 2 * HOLD)) * M.range; }
  function goTo(i) {
    i = clamp(i, 0, N - 1);
    if (mode === "ribbon") {
      var y = scrollForP(N > 1 ? i / (N - 1) : 0);
      glideTo(y);
    } else if (mode === "swipe") orbit.scrollTo({ left: M.cx[i] - M.W / 2, behavior: "smooth" });
  }
  function nearest() {
    if (mode === "ribbon") return Math.round(target * (N - 1));
    var best = 0; for (var i = 1; i < N; i++) if (swT[i] > swT[best]) best = i; return best;
  }

  function setActive() {
    cards.forEach(function (c, i) {
      var on = inView && mode !== "static";
      c.style.willChange = on ? "transform, opacity" : "";
      pz[i].style.willChange = on && mode === "ribbon" ? "transform" : "";
    });
  }
  function clearInline() {
    cards.forEach(function (c, i) {
      ["transform", "opacity", "zIndex", "visibility", "willChange"].forEach(function (k) { c.style[k] = ""; });
      pz[i].style.transform = ""; pz[i].style.willChange = ""; shade[i].style.opacity = "";
    });
    zOrder = "";
    var svg = stage.querySelector(".ribbon-path"); if (svg) svg.remove();
  }
  var stackIO = null;
  function watchStack() {
    if (stackIO || !("IntersectionObserver" in window)) { if (!stackIO) cards.forEach(function (c) { c.classList.add("in"); }); return; }
    stackIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); stackIO.unobserve(e.target); } });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    cards.forEach(function (c) { stackIO.observe(c); });
  }
  function setMode() {
    var m = reduceM.matches ? "static" : wideQ.matches ? "ribbon" : "stack";
    if (m === mode) { measure(); return; }
    mode = m; clearInline();
    space.classList.toggle("static-orbit", m === "static");
    space.classList.toggle("ribbon", m === "ribbon");
    space.classList.toggle("swipe", m === "swipe");
    space.classList.toggle("stack", m === "stack");
    if (m === "stack") watchStack();
    swT = cards.map(function () { return 0; });
    measure();
    swC = swT.slice();
    current = target;
    if (m === "ribbon") renderRibbon(); else if (m === "swipe") renderSwipe(1);
    setActive();
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting;
        if (inView) { space.classList.add("entered"); measure(); }
        setActive();
      });
    }, { threshold: 0.12 }).observe(stage);
  } else { inView = true; space.classList.add("entered"); }

  setMode();
  if (!lenis) window.addEventListener("scroll", onScroll, { passive: true });
  orbit.addEventListener("scroll", onRowScroll, { passive: true });
  window.addEventListener("resize", setMode);
  window.addEventListener("load", measure);
  if (reduceM.addEventListener) { reduceM.addEventListener("change", setMode); wideQ.addEventListener("change", setMode); }
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  if ("ResizeObserver" in window) { var roT; new ResizeObserver(function () { clearTimeout(roT); roT = setTimeout(measure, 120); }).observe(d.body); }

  orbit.addEventListener("focusin", function (e) {
    var c = e.target.closest(".pcard"); if (!c || mode === "static") return;
    var fv = true; try { fv = c.matches(":focus-visible"); } catch (x) {}
    if (fv) goTo(cards.indexOf(c));
  });

  /* ===== case dialogs (card image expands into the sheet) ===== */
  var opener = null;
  function sheetImg(dlg) { return dlg.querySelector(".dlg-cover img"); }
  function cardImg(b) { return b.querySelector(".cover img"); }
  function warm(b) { var dlg = d.getElementById(b.dataset.open), im = dlg && sheetImg(dlg); if (im) im.loading = "eager"; }
  function vtOK() { return !!d.startViewTransition && !reduceM.matches; }
  function ready(im) {
    if (!im || (im.complete && im.naturalWidth)) return Promise.resolve();
    return Promise.race([im.decode ? im.decode().catch(function () {}) : Promise.resolve(), new Promise(function (r) { setTimeout(r, 300); })]);
  }
  function openDlg(dlg) {
    dlg.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    d.body.classList.add("lock"); dlg.scrollTop = 0;
    if (lenis) lenis.stop();
  }
  d.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("pointerenter", function () { warm(b); });
    b.addEventListener("focus", function () { warm(b); });
    b.addEventListener("click", function () {
      var dlg = d.getElementById(b.dataset.open); if (!dlg) return;
      opener = b;
      var from = cardImg(b), to = sheetImg(dlg);
      if (!from || !to || !vtOK()) { openDlg(dlg); return; }
      to.loading = "eager";
      ready(to).then(function () {
        from.parentNode.parentNode.style.viewTransitionName = "proj-cover";
        d.documentElement.classList.add("vt");
        var t = d.startViewTransition(function () {
          from.parentNode.parentNode.style.viewTransitionName = "";
          to.parentNode.style.viewTransitionName = "proj-cover";
          openDlg(dlg);
        });
        t.finished.finally(function () { to.parentNode.style.viewTransitionName = ""; d.documentElement.classList.remove("vt"); });
      });
    });
  });
  function closeDlg(dlg) {
    var b = opener, from = sheetImg(dlg), to = b && cardImg(b);
    var visible = to && b.style.visibility !== "hidden" && dlg.scrollTop < 200;
    if (!vtOK() || !from || !visible) { dlg.close(); return; }
    from.parentNode.style.viewTransitionName = "proj-cover";
    d.documentElement.classList.add("vt");
    var t = d.startViewTransition(function () {
      from.parentNode.style.viewTransitionName = "";
      to.parentNode.parentNode.style.viewTransitionName = "proj-cover";
      dlg.close();
    });
    t.finished.finally(function () { to.parentNode.parentNode.style.viewTransitionName = ""; d.documentElement.classList.remove("vt"); });
  }
  d.querySelectorAll(".case-dlg").forEach(function (dlg) {
    dlg.setAttribute("data-lenis-prevent", "");
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) closeDlg(dlg); });
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); closeDlg(dlg); });
    dlg.addEventListener("close", function () {
      d.body.classList.remove("lock"); if (lenis) lenis.start();
      if (opener) opener.focus({ preventScroll: true });
    });
  });

  /* ===== hero + about: entrance and scroll-linked depth (same smoothing as the projects) ===== */
  var hero = d.getElementById("top"), h1 = hero.querySelector("h1");
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add("ready"); }); });

  var FX = [];
  function fxParse(el) {
    var o = { el: el, x: 0, y: 0, s: 0, r: 0, o: 0 };
    el.getAttribute("data-fx").split(",").forEach(function (kv) { var p = kv.split(":"); o[p[0].trim()] = parseFloat(p[1]); });
    return o;
  }
  [[hero, "exit"], [d.getElementById("about"), "through"]].forEach(function (pair) {
    var sec = pair[0]; if (!sec) return;
    FX.push({ sec: sec, mode: pair[1], t: 0, c: 0, inView: true, items: Array.prototype.map.call(sec.querySelectorAll("[data-fx]"), fxParse) });
  });
  var fxOn = !reduceM.matches, fxRun = false, fxLast = 0;
  function fxMeasure() {
    FX.forEach(function (f) { var r = f.sec.getBoundingClientRect(); f.top = r.top + window.scrollY; f.h = f.sec.offsetHeight; });
    fxOnScroll(); fxKick();
  }
  function fxOnScroll() {
    if (!fxOn) return;
    var y = lenis ? scrollY0 : window.scrollY, vh = window.innerHeight;
    FX.forEach(function (f) {
      f.t = f.mode === "exit" ? clamp((y - f.top) / Math.max(1, f.h), 0, 1)
                              : clamp((y + vh - f.top) / (vh + f.h), 0, 1) - 0.5;
    });
    fxKick();
  }
  function fxRender(f) {
    var p = f.c;
    f.items.forEach(function (it) {
      var tf = "translate3d(" + (it.x * p).toFixed(2) + "px," + (it.y * p).toFixed(2) + "px,0)";
      if (it.s) tf += " scale(" + (1 + it.s * p).toFixed(4) + ")";
      if (it.r) tf += " rotate(" + (it.r * p).toFixed(2) + "deg)";
      it.el.style.transform = tf;
      if (it.o) it.el.style.opacity = clamp(1 + it.o * p, 0, 1).toFixed(3);
    });
  }
  function fxStep(now, a) {
    if (!fxOn) return false;
    var busy = false;
    FX.forEach(function (f) {
      if (!f.inView) return;
      f.c += (f.t - f.c) * a;
      if (Math.abs(f.t - f.c) > 0.0004) busy = true; else f.c = f.t;
      fxRender(f);
    });
    return busy;
  }
  function fxTick(now) {
    var dt = Math.min(0.05, (now - fxLast) / 1000); fxLast = now;
    if (fxStep(now, 1 - Math.exp(-dt * 5))) requestAnimationFrame(fxTick); else fxRun = false;
  }
  function fxKick() { if (lenis || fxRun || !fxOn) return; fxRun = true; fxLast = performance.now(); requestAnimationFrame(fxTick); }
  if ("IntersectionObserver" in window) FX.forEach(function (f) {
    new IntersectionObserver(function (es) { f.inView = es[0].isIntersecting; f.items.forEach(function (it) { it.el.style.willChange = f.inView && fxOn ? "transform" : ""; }); }).observe(f.sec);
  });
  if (fxOn) {
    if (!lenis) window.addEventListener("scroll", fxOnScroll, { passive: true });
    window.addEventListener("resize", fxMeasure); window.addEventListener("load", fxMeasure);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(fxMeasure);
    fxMeasure(); FX.forEach(function (f) { f.c = f.t; fxRender(f); });
  }

  /* edge arrows: appear when the pointer nears a side of the projects stage */
  var eaPrev = d.getElementById("orbPrev"), eaNext = d.getElementById("orbNext");
  stage.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var w = window.innerWidth, zone = Math.min(180, w * 0.14);
    stage.classList.toggle("near-l", e.clientX < zone);
    stage.classList.toggle("near-r", e.clientX > w - zone);
  }, { passive: true });
  stage.addEventListener("pointerleave", function () { stage.classList.remove("near-l", "near-r"); });
  eaPrev.addEventListener("click", function () { goTo(nearest() - 1); });
  eaNext.addEventListener("click", function () { goTo(nearest() + 1); });

  /* ===== journey: pinned horizontal timeline, driven by scroll (same feel as the projects ribbon) ===== */
  var jSec = d.getElementById("journey"), jStage = jSec.querySelector(".j-stage");
  var jList = jSec.querySelector(".stops");
  var jStops = Array.prototype.slice.call(jSec.querySelectorAll(".stop"));
  var jCards = jStops.map(function (st) { return st.querySelector(".card-j"); });
  var jYear = jSec.querySelector(".j-year span"), jYearBox = jSec.querySelector(".j-year");
  var jFill = jSec.querySelector(".j-rail-fill"), jRail = jSec.querySelector(".j-rail-in");
  var JN = jStops.length, jMode = "", jIn = false, jRun = false, jLast = 0;
  var jT = 0, jC = 0, jIdx = -1, JM = {};
  var jYears = jStops.map(function (st) {
    var w = st.querySelector(".when"); var t = (w ? w.textContent : "").match(/(19|20)\d\d/g);
    return t ? t[0] : "";
  });
  jYears[JN - 1] = "→";
  // rail ticks (decorative; the cards stay readable in the DOM order)
  var jTicks = jStops.map(function (st, i) {
    var t = d.createElement("button"); t.type = "button"; t.className = "j-tick"; t.tabIndex = -1;
    t.innerHTML = "<i></i><span>" + jYears[i] + "</span>";
    t.style.left = (JN > 1 ? i / (JN - 1) * 100 : 0) + "%";
    t.addEventListener("click", function () { jGoTo(i); });
    jRail.appendChild(t); return t;
  });
  jStops.forEach(function (st) { st.querySelectorAll(".tools li").forEach(function (li, i) { li.style.transitionDelay = (0.12 + i * 0.05) + "s"; }); });

  function jMeasure() {
    if (jMode !== "hz") return;
    var r = jSec.getBoundingClientRect();
    JM.top = r.top + window.scrollY; JM.range = Math.max(1, jSec.offsetHeight - window.innerHeight);
    JM.W = jStage.clientWidth;
    JM.cw = jCards[0].offsetWidth; JM.gap = parseFloat(getComputedStyle(jList).columnGap) || 48;
    JM.l0 = jStops[0].offsetLeft;
    var avail = jSec.querySelector(".track").clientHeight - 24;
    JM.fit = jStops.map(function (st) { return Math.min(1, avail / Math.max(1, st.offsetHeight)); });
    jOnScroll(); jKick();
  }
  function jOnScroll() {
    if (jMode !== "hz") return;
    var y = lenis ? scrollY0 : window.scrollY;
    jT = clamp(((y - JM.top) / JM.range - 0.04) / 0.92, 0, 1);
    jKick();
  }
  function jRender() {
    var pos = jC * (JN - 1), stepW = JM.cw + JM.gap;
    var tx = JM.W / 2 - (JM.l0 + pos * stepW + JM.cw / 2);
    jList.style.transform = "translate3d(" + tx.toFixed(2) + "px,0,0)";
    for (var i = 0; i < JN; i++) {
      var dd = i - pos, ad = Math.abs(dd), e = clamp(1 - ad, 0, 1); e = e * e * (3 - 2 * e);
      var y = Math.min(ad, 2) * Math.min(ad, 2) * 10, rz = clamp(dd * 1.6, -4, 4);
      jStops[i].style.transform = "translate3d(0," + y.toFixed(2) + "px,0) rotate(" + rz.toFixed(2) + "deg) scale(" + ((0.86 + 0.14 * e) * (JM.fit ? JM.fit[i] : 1)).toFixed(4) + ")";
      jStops[i].style.opacity = (0.42 + 0.58 * e).toFixed(3);
    }
    jFill.style.transform = "scaleX(" + jC.toFixed(4) + ")";
    jYearBox.style.transform = "translate3d(" + (-jC * 8).toFixed(2) + "vw,0,0)";
    var k = Math.round(pos);
    if (k !== jIdx) {
      jIdx = k;
      jStops.forEach(function (st, i) { st.classList.toggle("cur", i === k); if (i <= k) st.classList.add("on"); });
      jTicks.forEach(function (t, i) { t.classList.toggle("cur", i === k); t.classList.toggle("past", i <= k); });
      jYearBox.classList.remove("swap"); void jYearBox.offsetWidth; jYearBox.classList.add("swap");
      jYear.textContent = jYears[k];
    }
  }
  function jStep(now, a) {
    if (!jIn || jMode !== "hz") return false;
    jC += (jT - jC) * a;
    var busy = Math.abs(jT - jC) > 0.0002; if (!busy) jC = jT;
    jRender(); return busy;
  }
  function jTick(now) {
    var dt = Math.min(0.05, (now - jLast) / 1000); jLast = now;
    if (jStep(now, 1 - Math.exp(-dt * 5)) && jIn) requestAnimationFrame(jTick); else jRun = false;
  }
  function jKick() {
    if (lenis || jRun || !jIn || jMode !== "hz") return;
    jRun = true; jLast = performance.now(); requestAnimationFrame(jTick);
  }
  function jGoTo(i) {
    var y = JM.top + (0.04 + (JN > 1 ? i / (JN - 1) : 0) * 0.92) * JM.range;
    glideTo(y);
  }
  function jSetMode() {
    var m = reduceM.matches ? "static" : wideQ.matches ? "hz" : "list";
    if (m !== jMode) {
      jMode = m;
      jSec.classList.toggle("hz", m === "hz");
      jSec.classList.toggle("jlist", m === "list");
      jSec.classList.toggle("jstatic", m === "static");
      jList.style.transform = ""; jYearBox.style.transform = "";
      jStops.forEach(function (st) { st.style.transform = ""; st.style.opacity = ""; st.classList.remove("cur"); });
      jIdx = -1;
      if (m === "static") jStops.forEach(function (st) { st.classList.add("on"); });
    }
    jMeasure();
    if (m === "hz") { jC = jT; jRender(); }
  }
  // list mode (mobile): each step reveals as it enters
  if ("IntersectionObserver" in window) {
    var jio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && jMode === "list") e.target.classList.add("on"); });
    }, { rootMargin: "0px 0px -18% 0px" });
    jStops.forEach(function (st) { jio.observe(st); });
    new IntersectionObserver(function (es) {
      jIn = es[0].isIntersecting; if (jIn) { jSec.classList.add("entered"); jMeasure(); }
      jList.style.willChange = jIn && jMode === "hz" ? "transform" : "";
    }, { threshold: 0 }).observe(jStage);
  } else { jIn = true; jStops.forEach(function (st) { st.classList.add("on"); }); }
  jSetMode();
  if (!lenis) window.addEventListener("scroll", jOnScroll, { passive: true });
  window.addEventListener("resize", jSetMode);
  window.addEventListener("load", jMeasure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(jMeasure);
  if (reduceM.addEventListener) { reduceM.addEventListener("change", jSetMode); wideQ.addEventListener("change", jSetMode); }
  if ("ResizeObserver" in window) { var jroT; new ResizeObserver(function () { clearTimeout(jroT); jroT = setTimeout(jMeasure, 140); }).observe(d.body); }

  /* ===== smooth, calm jumps for links and buttons ===== */
  var snapping = false;
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function glideTo(y) {
    var maxY = d.documentElement.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(maxY, y));
    if (!lenis) { window.scrollTo({ top: y, behavior: reduceM.matches ? "auto" : "smooth" }); return; }
    var cur = lenis.animatedScroll != null ? lenis.animatedScroll : window.scrollY;
    var dur = Math.min(2.2, Math.max(1.1, 0.9 + Math.abs(y - cur) / 4000));
    snapping = true;
    lenis.scrollTo(y, { duration: dur, easing: easeInOut, force: true, onComplete: function () { snapping = false; } });
    setTimeout(function () { snapping = false; }, dur * 1000 + 300);
  }
  function anchorY(id) {
    if (id === "top") return 0;
    var el = d.getElementById(id); if (!el) return null;
    if (id === "work" && mode === "ribbon" && M.range) return scrollForP(0);
    if (id === "journey" && jMode === "hz" && JM.range) return JM.top + 0.04 * JM.range;
    return el.getBoundingClientRect().top + window.scrollY - 66;
  }
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var id = a.getAttribute("href").slice(1); if (!id || id === "main") return;
    var y = anchorY(id); if (y == null) return;
    e.preventDefault();
    glideTo(y);
    var el = d.getElementById(id);
    if (el) { if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); }
  });

  /* ===== soft snapping: when the scroll settles near a section or a step, glide onto it ===== */
  if (lenis) {
    var snapT = null;
    var easeSnap = function (t) { return 1 - Math.pow(1 - t, 4); };
    function snapPoints() {
      var pts = [0], hdr = 66, maxY = d.documentElement.scrollHeight - window.innerHeight;
      var ab = d.getElementById("about"), ct = d.getElementById("contact");
      if (ab) pts.push(ab.getBoundingClientRect().top + window.scrollY - hdr);
      if (mode === "ribbon" && M.range) for (var i = 0; i < N; i++) pts.push(scrollForP(N > 1 ? i / (N - 1) : 0));
      if (jMode === "hz" && JM.range) for (var k = 0; k < JN; k++) pts.push(JM.top + (0.04 + (JN > 1 ? k / (JN - 1) : 0) * 0.92) * JM.range);
      if (ct) pts.push(Math.min(maxY, ct.getBoundingClientRect().top + window.scrollY - hdr));
      return pts;
    }
    function trySnap() {
      if (snapping || !wideQ.matches || d.body.classList.contains("lock")) return;
      var y = scrollY0, pts = snapPoints(), best = null, bd = Infinity;
      pts.forEach(function (p) { var dd = Math.abs(p - y); if (dd < bd) { bd = dd; best = p; } });
      if (best === null || bd < 2 || bd > window.innerHeight * 0.35) return;
      snapping = true;
      lenis.scrollTo(best, { duration: 1.0, easing: easeInOut, onComplete: function () { snapping = false; } });
      setTimeout(function () { snapping = false; }, 1200);
    }
    lenis.on("scroll", function () { clearTimeout(snapT); if (!snapping) snapT = setTimeout(trySnap, 160); });
  }

  /* reveal */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var els = d.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window) || reduce) {
    els.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
    els.forEach(function (el) { if (!el.matches(".about-photo,.mono-blk")) io.observe(el); });
    // masked blocks start fully clipped, so watch their section instead
    var ab = d.getElementById("about"), masked = ab.querySelectorAll(".about-photo,.mono-blk");
    var io2 = new IntersectionObserver(function (ents) {
      if (ents[0].isIntersecting) { masked.forEach(function (el) { el.classList.add("in"); }); io2.disconnect(); }
    }, { threshold: 0.2 });
    io2.observe(ab);
  }
})();
