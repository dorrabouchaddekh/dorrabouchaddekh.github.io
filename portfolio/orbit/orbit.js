/* My personal orbit: a reusable component.
   Markup: <div data-orbit> with .ox-stage, .ox-portrait, .ox-items, .ox-tip (see index.html).
   Data: window.ORBIT_OBJECTS, ORBIT_DRAW, ORBIT_PORTRAIT (orbit/objects.js).
   One requestAnimationFrame loop, only while the hero is on screen. */
(function () {
  "use strict";
  var root = document.querySelector("[data-orbit]");
  if (!root || !window.ORBIT_OBJECTS) return;

  var OBJ = window.ORBIT_OBJECTS, DRAW = window.ORBIT_DRAW, PORT = window.ORBIT_PORTRAIT;
  var stage = root.querySelector(".ox-stage"), list = root.querySelector(".ox-items");
  var tip = root.querySelector(".ox-tip"), tipT = tip.querySelector(".ox-tip-t"), tipD = tip.querySelector(".ox-tip-d"), tipL = tip.querySelector(".ox-tip-l");
  var portrait = root.querySelector(".ox-portrait"), live = root.querySelector(".ox-live");
  var arcBack = root.querySelector(".ox-arc-back path"), arcFront = root.querySelector(".ox-arc-front path");
  var reduceQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  var N = OBJ.length, TAU = Math.PI * 2;
  var REV = 36;                       // seconds for a full revolution
  var BASE = TAU / REV;
  var lang = function () { return document.documentElement.lang === "en" ? "en" : "fr"; };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 3); };

  /* ---------- build the objects ---------- */
  var items = OBJ.map(function (o, i) {
    var li = document.createElement("li");
    var b = document.createElement("button");
    b.type = "button"; b.className = "ox-obj"; b.dataset.key = o.key;
    b.setAttribute("aria-describedby", "oxTip");
    b.innerHTML = '<span class="ox-float"><span class="ox-art">' + DRAW[o.key] + '</span></span><span class="ox-shadow" aria-hidden="true"></span>';
    li.appendChild(b); list.appendChild(li);
    return { o: o, li: li, b: b, fl: b.firstChild, sh: b.lastChild, i: i,
             phase: i * 1.7, em: 0, dim: 0, enter: 0, x: 0, y: 0, s: 1 };
  });
  function labelAll() {
    var L = lang();
    items.forEach(function (it) {
      it.b.setAttribute("aria-label", it.o.t[L] + (it.o.link ? (L === "fr" ? " (ouvre le lien)" : " (opens link)") : ""));
    });
    if (sel) fillTip(sel);
  }

  /* ---------- portrait states (gaze) ----------
     Every pose is shifted so its eyes sit where the "center" eyes are; a wrapper then glides
     to the chosen pose's own place. During a change the face stays aligned while the two
     poses cross-fade, so it reads as a turn of the head rather than a cut. */
  var pin = portrait.querySelector(".ox-pin") || portrait;
  var states = {};
  Object.keys(PORT.states).forEach(function (k) {
    var st = PORT.states[k]; if (typeof st === "string") st = { src: st, eye: [0, 0] }; if (!st || !st.src) return;
    PORT.states[k] = st;
    var img = pin.querySelector('img[data-state="' + k + '"]');
    if (!img) {
      img = document.createElement("img");
      img.dataset.state = k; img.alt = ""; img.decoding = "async";
      img.setAttribute("aria-hidden", "true"); img.setAttribute("fetchpriority", "low");
      if (st.small) { img.srcset = st.small + " 560w, " + st.src + " 960w"; img.sizes = "(max-width:700px) 80vw, 34vw"; }
      img.src = st.src; pin.appendChild(img);
    }
    var e = st.eye || [0, 0];
    img.style.transform = "translate3d(" + (-e[0]) + "%," + (-e[1]) + "%,0)";
    states[k] = img;
  });
  // load and decode every pose up front (after the entrance), so no change waits on the network
  setTimeout(function () {
    Object.keys(states).forEach(function (k) { var im = states[k]; if (im.decode) im.decode().catch(function () {}); });
  }, 600);
  var gazeNow = "center";
  function setGaze(k) {
    if (!states[k]) k = "center";
    if (k === gazeNow) return;
    gazeNow = k; portrait.dataset.gaze = k;
    var e = PORT.states[k].eye || [0, 0];
    pin.style.transform = "translate3d(" + e[0] + "%," + e[1] + "%,0)";
    Object.keys(states).forEach(function (s) { states[s].classList.toggle("on", s === k); });
  }
  // which pose looks toward a point (stage coordinates), by angle around the eyes
  function poseFor(px, py) {
    var r = portrait.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    var fx = r.left - sr.left + r.width * PORT.face.x, fy = r.top - sr.top + r.height * PORT.face.y;
    var dx = px - fx, dy = py - fy;
    if (Math.hypot(dx, dy) < r.width * 0.16) return "center";
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;        // 0 = right, 90 = down
    var k = ang > -30 && ang <= 60 ? "right" : ang > 60 && ang <= 120 ? "down" : ang > 120 || ang <= -150 ? "left" : ang > -150 && ang <= -90 ? "up-left" : "up-right";
    return states[k] ? k : (k.indexOf("up-") === 0 && states[k.slice(3)] ? k.slice(3) : "center");
  }
  function gazeFor(it) { return it ? poseFor(it.x, it.y) : "center"; }
  // the cursor, anywhere on the hero: a short settle time avoids flicker between two poses
  var cursorPose = "center", pendPose = "", pendT = 0;
  function cursorTo(k) {
    if (k === pendPose) return;
    pendPose = k; clearTimeout(pendT);
    pendT = setTimeout(function () { cursorPose = k; if (!sel) setGaze(k); }, 110);
  }
  var heroEl = root.closest("section") || root;
  heroEl.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var sr = stage.getBoundingClientRect();
    cursorTo(poseFor(e.clientX - sr.left, e.clientY - sr.top));
  }, { passive: true });
  heroEl.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") cursorTo("center"); });

  /* ---------- geometry ---------- */
  var G = {};
  function measure() {
    var w = stage.clientWidth, h = stage.clientHeight;
    var narrow = w < 560;
    G.w = w; G.h = h;
    G.cx = w * 0.5; G.cy = h * (narrow ? 0.6 : 0.58);
    G.rx = w * (narrow ? 0.43 : 0.45); G.ry = h * (narrow ? 0.12 : 0.13);
    G.tilt = -7 * Math.PI / 180;
    G.size = parseFloat(getComputedStyle(root).getPropertyValue("--obj")) || 76;
    // orbit line: back half behind the portrait, front half in front of it
    var pts = function (from, to) {
      var d = "", n = 48;
      for (var k = 0; k <= n; k++) {
        var a = from + (to - from) * k / n, p = pos(a);
        d += (k ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1);
      }
      return d;
    };
    arcBack.setAttribute("d", pts(Math.PI, TAU));
    arcFront.setAttribute("d", pts(0, Math.PI));
    root.querySelectorAll(".ox-arc").forEach(function (s) { s.setAttribute("viewBox", "0 0 " + w + " " + h); });
  }
  function pos(a) {
    var ex = G.rx * Math.cos(a), ey = G.ry * Math.sin(a);
    var c = Math.cos(G.tilt), s = Math.sin(G.tilt);
    return { x: G.cx + ex * c - ey * s, y: G.cy + ex * s + ey * c, depth: Math.sin(a) };
  }

  /* ---------- state ---------- */
  var theta = -Math.PI / 2 + 0.35, speed = reduceQ.matches ? 0 : BASE, sel = null, pinned = false;
  var t0 = performance.now(), last = t0, running = false, inView = true, started = false;

  function render(now, dt) {
    var t = (now - t0) / 1000, k = 1 - Math.exp(-dt * 7), still = reduceQ.matches;
    items.forEach(function (it) {
      var a = theta + it.i * TAU / N, p = pos(a);
      var e = still ? 1 : easeOut(clamp((t - 0.45 - it.i * 0.07) / 1.3, 0, 1));
      it.enter = e;
      var tEm = sel === it ? 1 : 0, tDim = sel && sel !== it ? 1 : 0;
      it.em += (tEm - it.em) * k; it.dim += (tDim - it.dim) * k;
      var depth01 = (p.depth + 1) / 2;
      var s = (0.66 + 0.34 * depth01) * (0.5 + 0.5 * e) * (1 + 0.28 * it.em);
      var r = 0.55 + 0.45 * e;                                    // objects glide out to the orbit
      var x = G.cx + (p.x - G.cx) * r, y = G.cy + (p.y - G.cy) * r - 14 * it.em;
      it.x = x; it.y = y; it.s = s;
      it.li.style.transform = "translate3d(" + (x - G.size / 2).toFixed(2) + "px," + (y - G.size / 2).toFixed(2) + "px,0) scale(" + s.toFixed(4) + ")";
      it.li.style.zIndex = String(p.depth > 0 ? 200 + Math.round(p.depth * 50) : 10 + Math.round((p.depth + 1) * 50));
      it.li.style.opacity = (e * (1 - 0.5 * it.dim) * (0.82 + 0.18 * depth01)).toFixed(3);
      if (!still) {
        var bob = Math.sin(t * 0.9 + it.phase) * 4 * (1 - it.em), rot = Math.sin(t * 0.6 + it.phase) * 4 * (1 - it.em);
        it.fl.style.transform = "translate3d(0," + bob.toFixed(2) + "px,0) rotate(" + rot.toFixed(2) + "deg)";
        it.sh.style.transform = "scale(" + (1 - bob / 40).toFixed(3) + ")";
      }
      it.b.classList.toggle("is-sel", sel === it);
    });
    if (sel) placeTip(sel);
  }

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!reduceQ.matches) {
      var target = sel ? 0 : BASE;
      // calm deceleration / acceleration, never a jump
      speed += (target - speed) * (1 - Math.exp(-dt * (sel ? 3.2 : 1.4)));
      theta += speed * dt;
    }
    render(now, dt);
    if (inView && !document.hidden) requestAnimationFrame(frame); else running = false;
  }
  function kick() { if (running || !inView) return; running = true; last = performance.now(); requestAnimationFrame(frame); }

  /* ---------- selection, tooltip ---------- */
  function fillTip(it) {
    var L = lang();
    tipT.textContent = it.o.t[L]; tipD.textContent = it.o.d[L];
    var hasLink = !!it.o.link;
    tipL.hidden = !hasLink;
    if (hasLink) tipL.textContent = it.o.link.indexOf("dlg-") === 0 ? (L === "fr" ? "Voir le projet →" : "See the project →") : (L === "fr" ? "Voir mon parcours →" : "See my journey →");
  }
  function placeTip(it) {
    var tw = tip.offsetWidth, th = tip.offsetHeight, half = G.size * it.s / 2, gap = 14, x, y;
    if (G.w < 560) {                              // phones: dock it at the bottom of the stage, clear of the face
      tip.style.transform = "translate3d(" + ((G.w - tw) / 2).toFixed(1) + "px," + (G.h - th - 6).toFixed(1) + "px,0)";
      return;
    }
    var side = Math.abs(it.x - G.cx) > G.w * 0.16;
    if (side) {                                   // beside the object, away from the face
      x = it.x < G.cx ? it.x - half - gap - tw : it.x + half + gap;
      y = it.y - th / 2;
      if (x < 4 || x + tw > G.w - 4) side = false;
    }
    if (!side) {                                  // below the object
      x = it.x - tw / 2;
      y = it.y + half + gap;
      if (y + th > G.h - 4) {                     // no room: beside it (keeps the face clear), else above
        if (it.x + half + gap + tw < G.w - 4) { x = it.x + half + gap; y = it.y - th / 2; }
        else if (it.x - half - gap - tw > 4) { x = it.x - half - gap - tw; y = it.y - th / 2; }
        else y = it.y - half - gap - th;
      }
    }
    tip.style.transform = "translate3d(" + clamp(x, 4, G.w - tw - 4).toFixed(1) + "px," + clamp(y, 4, G.h - th - 4).toFixed(1) + "px,0)";
  }
  function select(it, how) {
    if (sel === it) return;
    sel = it; pinned = how === "tap" || how === "key";
    root.classList.toggle("has-sel", !!it);
    if (it) {
      fillTip(it); tip.classList.add("on"); placeTip(it);
      if (live) live.textContent = it.o.t[lang()] + ". " + it.o.d[lang()];
    } else {
      tip.classList.remove("on");
    }
    setGaze(it ? gazeFor(it) : cursorPose);
    kick();
  }
  function go(it) {
    var l = it.o.link; if (!l) return;
    if (l.indexOf("dlg-") === 0) {
      var card = document.querySelector('.pcard[data-open="' + l + '"]');
      if (card) card.click();
    } else {
      var a = document.querySelector('.nav a[href="' + l + '"], a[href="' + l + '"]');
      if (a) a.click(); else location.hash = l;
    }
  }
  tipL.addEventListener("click", function () { if (sel) go(sel); });

  // mouse: proximity, not only exact hover
  var leaveT = 0;
  stage.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var r = stage.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    if (sel && tip.contains(e.target)) return;
    var best = null, bd = 1e9;
    items.forEach(function (it) {
      if (it.enter < 0.6) return;
      var d = Math.hypot(it.x - mx, it.y - my), reach = G.size * it.s * 0.5 + 26;
      if (d < reach && d < bd) { bd = d; best = it; }
    });
    clearTimeout(leaveT);
    if (best) select(best, "mouse");
    else if (sel && !pinned) leaveT = setTimeout(function () { select(null); }, 160);
  }, { passive: true });
  stage.addEventListener("pointerleave", function (e) {
    if (e.pointerType === "mouse" && !pinned) { clearTimeout(leaveT); leaveT = setTimeout(function () { select(null); }, 120); }
  });

  items.forEach(function (it) {
    it.b.addEventListener("click", function (e) {
      // touch: first tap selects, tap on the tooltip link opens; mouse/keyboard: open the link
      if (e.pointerType === "touch" || (e.detail && lastPointer === "touch")) {
        if (sel !== it) { select(it, "tap"); return; }
        select(null); return;
      }
      if (it.o.link) go(it); else select(it, "key");
    });
    it.b.addEventListener("focus", function () { if (lastPointer !== "touch") select(it, "key"); });
    it.b.addEventListener("blur", function () {
      setTimeout(function () { if (sel === it && !root.contains(document.activeElement)) { pinned = false; select(null); } }, 0);
    });
  });
  var lastPointer = "mouse";
  root.addEventListener("pointerdown", function (e) { lastPointer = e.pointerType; }, { capture: true, passive: true });
  document.addEventListener("pointerdown", function (e) {
    if (sel && pinned && !e.target.closest(".ox-obj") && !tip.contains(e.target)) { pinned = false; select(null); }
  }, { passive: true });
  root.addEventListener("keydown", function (e) { if (e.key === "Escape" && sel) { pinned = false; select(null); } });

  /* ---------- lifecycle ---------- */
  measure();
  render(performance.now(), 0.016);
  requestAnimationFrame(function () { root.classList.add("ox-ready"); started = true; });
  kick();
  window.addEventListener("resize", function () { measure(); render(performance.now(), 0.016); });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    inView = es[0].isIntersecting; if (inView) kick();
  }).observe(root);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
  reduceQ.addEventListener && reduceQ.addEventListener("change", function () { speed = reduceQ.matches ? 0 : BASE; kick(); });
  new MutationObserver(labelAll).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  labelAll();
})();
