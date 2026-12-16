/* My personal orbit: the 12 objects (data + drawings).
   Each drawing is a small "matte clay" SVG in a 120x120 box: a darker copy of each
   shape sits a few pixels lower to give it thickness, then a soft highlight.
   Edit texts and links here; the animation lives in orbit.js. */
(function () {
  var C = {
    W: "#6E1F2B", Wd: "#46121A",
    N: "#28426B", Nd: "#172A46",
    P: "#CFDDF0", Pd: "#A3B7D4",
    I: "#FBF7EF", Id: "#D9CFBE",
    M: "#D9A441", Md: "#A97C27"
  };
  // shape with thickness: dark copy below, then the face
  function x(tag, attrs, fill, dark, dy) {
    dy = dy == null ? 6 : dy;
    return "<" + tag + " " + attrs + ' fill="' + dark + '" transform="translate(0 ' + dy + ')"/>' +
           "<" + tag + " " + attrs + ' fill="' + fill + '"/>';
  }
  function hl(cx, cy, rx, ry, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="' + (op || 0.22) + '"/>'; }
  function svg(inner) { return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + inner + "</svg>"; }

  var DRAW = {
    engineering: svg(
      x("rect", 'x="16" y="24" width="88" height="70" rx="15"', C.N, C.Nd) +
      '<circle cx="31" cy="37" r="3.6" fill="' + C.M + '"/><circle cx="42" cy="37" r="3.6" fill="' + C.P + '"/><circle cx="53" cy="37" r="3.6" fill="' + C.P + '" opacity=".55"/>' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="6.5"><path d="M47 56 37 67 47 78" stroke="' + C.I + '"/><path d="M73 56 83 67 73 78" stroke="' + C.I + '"/><path d="M65 52 55 82" stroke="' + C.M + '"/></g>' +
      hl(42, 30, 20, 4, 0.16)),
    design: svg(
      x("rect", 'x="15" y="22" width="90" height="76" rx="15"', C.I, C.Id) +
      '<path d="M30 81C40 44 52 40 60 58S80 76 91 44" fill="none" stroke="' + C.W + '" stroke-width="6.5" stroke-linecap="round"/>' +
      '<path d="M30 81 44 50M91 44 78 72" stroke="' + C.N + '" stroke-width="2.6" stroke-linecap="round"/>' +
      '<rect x="25" y="76" width="10" height="10" rx="2.5" fill="' + C.I + '" stroke="' + C.N + '" stroke-width="2.6"/>' +
      '<rect x="86" y="39" width="10" height="10" rx="2.5" fill="' + C.I + '" stroke="' + C.N + '" stroke-width="2.6"/>' +
      '<circle cx="44" cy="50" r="5" fill="' + C.M + '"/><circle cx="78" cy="72" r="5" fill="' + C.M + '"/>' +
      hl(40, 30, 18, 4)),
    product: svg(
      x("circle", 'cx="58" cy="60" r="41"', C.W, C.Wd, 7) +
      '<circle cx="58" cy="60" r="30" fill="' + C.I + '"/><circle cx="58" cy="60" r="19.5" fill="' + C.W + '"/><circle cx="58" cy="60" r="9" fill="' + C.I + '"/>' +
      '<path d="M58 60 94 25" stroke="' + C.N + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M90 16 104 14 101 28 93 30 92 22Z" fill="' + C.M + '"/>' +
      hl(42, 36, 14, 7)),
    mobile: svg(
      x("rect", 'x="33" y="12" width="54" height="94" rx="14"', C.W, C.Wd) +
      '<rect x="39" y="21" width="42" height="76" rx="8" fill="' + C.P + '"/>' +
      '<rect x="52" y="15.5" width="16" height="3.4" rx="1.7" fill="' + C.Wd + '"/>' +
      '<rect x="44" y="28" width="32" height="20" rx="5" fill="' + C.I + '"/><circle cx="52" cy="38" r="4.2" fill="' + C.M + '"/>' +
      '<rect x="44" y="54" width="22" height="6" rx="3" fill="' + C.N + '"/><rect x="44" y="64" width="30" height="6" rx="3" fill="' + C.N + '" opacity=".35"/><rect x="44" y="74" width="26" height="6" rx="3" fill="' + C.N + '" opacity=".35"/>' +
      '<rect x="50" y="86" width="20" height="6" rx="3" fill="' + C.W + '"/>' +
      hl(46, 18, 9, 2.4, 0.2)),
    web: svg(
      x("rect", 'x="12" y="24" width="96" height="74" rx="14"', C.I, C.Id) +
      '<path d="M12 38a14 14 0 0 1 14-14h68a14 14 0 0 1 14 14v4H12z" fill="' + C.N + '"/>' +
      '<circle cx="25" cy="33" r="3.2" fill="' + C.M + '"/><circle cx="35" cy="33" r="3.2" fill="' + C.P + '"/><circle cx="45" cy="33" r="3.2" fill="' + C.P + '" opacity=".55"/>' +
      '<rect x="22" y="50" width="46" height="36" rx="7" fill="' + C.P + '"/><path d="M28 78l10-12 8 8 6-6 10 10z" fill="' + C.N + '" opacity=".55"/><circle cx="56" cy="60" r="4" fill="' + C.M + '"/>' +
      '<rect x="74" y="51" width="24" height="9" rx="4.5" fill="' + C.W + '"/><rect x="74" y="66" width="24" height="6" rx="3" fill="' + C.Id + '"/><rect x="74" y="77" width="17" height="6" rx="3" fill="' + C.Id + '"/>' +
      hl(60, 29, 26, 2.6, 0.18)),
    analytics: svg(
      x("rect", 'x="14" y="84" width="92" height="16" rx="8"', C.I, C.Id, 5) +
      x("rect", 'x="24" y="56" width="20" height="30" rx="7"', C.N, C.Nd, 5) +
      x("rect", 'x="50" y="30" width="20" height="56" rx="7"', C.W, C.Wd, 5) +
      x("rect", 'x="76" y="44" width="20" height="42" rx="7"', C.M, C.Md, 5) +
      hl(30, 62, 3, 8, 0.2) + hl(56, 40, 3, 10, 0.2) + hl(82, 52, 3, 9, 0.25)),
    gamification: svg(
      x("path", 'd="M32 40h56c14 0 24 10 22 24l-3 22c-2 12-17 15-24 5l-7-9H44l-7 9c-7 10-22 7-24-5l-3-22c-2-14 8-24 22-24z"', C.N, C.Nd, 7) +
      '<rect x="27" y="59" width="18" height="7" rx="2.5" fill="' + C.I + '"/><rect x="32.5" y="53.5" width="7" height="18" rx="2.5" fill="' + C.I + '"/>' +
      '<circle cx="84" cy="55" r="5" fill="' + C.M + '"/><circle cx="94" cy="64" r="5" fill="' + C.W + '"/><circle cx="74" cy="64" r="5" fill="' + C.P + '"/><circle cx="84" cy="73" r="5" fill="' + C.I + '"/>' +
      '<rect x="52" y="52" width="16" height="5" rx="2.5" fill="' + C.P + '" opacity=".6"/>' +
      hl(42, 46, 16, 3.4, 0.16)),
    creativity: svg(
      x("circle", 'cx="60" cy="50" r="32"', C.M, C.Md, 6) +
      x("rect", 'x="46" y="78" width="28" height="22" rx="8"', C.N, C.Nd, 4) +
      '<path d="M47 86h26M47 93h26" stroke="' + C.Nd + '" stroke-width="2.4"/>' +
      '<path d="M50 62c2-10 6-14 10-6s8 4 10-6" fill="none" stroke="' + C.W + '" stroke-width="3.6" stroke-linecap="round"/>' +
      '<path d="M54 64v14M66 64v14" stroke="' + C.Md + '" stroke-width="3" stroke-linecap="round"/>' +
      hl(46, 36, 11, 8, 0.3)),
    problem: svg(
      x("path", 'd="M24 40h18a11 11 0 1 1 22 0h18v18a11 11 0 1 1 0 22v18H24V80a11 11 0 1 0 0-22z"', C.P, C.Pd, 7) +
      hl(42, 50, 12, 5, 0.35)),
    empathy: svg(
      x("path", 'd="M60 98C26 76 14 56 22 40c8-16 28-16 38 0 10-16 30-16 38 0 8 16-4 36-38 58z"', C.W, C.Wd, 7) +
      hl(38, 40, 9, 6, 0.24)),
    curiosity: svg(
      x("path", 'd="M60 44C46 33 27 33 12 40v54c15-6 34-6 48 4 14-10 33-10 48-4V40c-15-7-34-7-48 4z"', C.N, C.Nd, 5) +
      '<path d="M60 42C47 31 30 31 17 36v50c13-5 30-5 43 5z" fill="' + C.I + '"/><path d="M60 42c13-11 30-11 43-6v50c-13-5-30-5-43 5z" fill="' + C.I + '"/>' +
      '<path d="M60 42v49" stroke="' + C.Id + '" stroke-width="2"/>' +
      '<g stroke="' + C.Id + '" stroke-width="2.6" stroke-linecap="round"><path d="M25 48c9-3 18-2 27 2M25 58c9-3 18-2 27 2M25 68c9-3 18-2 27 2"/><path d="M68 50c9-4 18-5 27-2M68 60c9-4 18-5 27-2"/></g>' +
      '<path d="M78 64v28l6-5 6 5V64z" fill="' + C.W + '"/>' +
      hl(36, 38, 12, 2.6, 0.3)),
    ambition: svg(
      '<g transform="rotate(38 60 60)">' +
      '<path d="M50 82q10 30 20 0z" fill="' + C.M + '"/><path d="M55 82q5 16 10 0z" fill="' + C.I + '" opacity=".7"/>' +
      x("path", 'd="M45 64 30 88l18-7zM75 64l15 24-18-7z"', C.W, C.Wd, 4) +
      x("path", 'd="M60 12c17 14 21 40 14 70H46c-7-30-3-56 14-70z"', C.I, C.Id, 5) +
      '<circle cx="60" cy="46" r="10" fill="' + C.N + '"/><circle cx="60" cy="46" r="6.4" fill="' + C.P + '"/>' +
      '<path d="M52 22c4-4 12-4 16 0" stroke="' + C.W + '" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      hl(53, 40, 3, 14, 0.4) + "</g>")
  };

  /* link: "dlg-…" opens that project sheet; "#…" glides to a section; null = no link */
  window.ORBIT_OBJECTS = [
    { key: "engineering", link: "dlg-kmp",
      t: { fr: "Engineering", en: "Engineering" },
      d: { fr: "J’aime comprendre comment les choses fonctionnent et trouver comment les construire.", en: "I like understanding how things work, and figuring out how to build them." } },
    { key: "design", link: "dlg-recap",
      t: { fr: "Design UX/UI", en: "UX/UI design" },
      d: { fr: "Une attention particulière aux usages, aux interactions et aux petits détails.", en: "Close attention to how people use things, to interactions and to the small details." } },
    { key: "product", link: "dlg-halloween",
      t: { fr: "Product", en: "Product" },
      d: { fr: "Comprendre le pourquoi avant de construire le comment.", en: "Understand the why before building the how." } },
    { key: "mobile", link: "dlg-kmp",
      t: { fr: "Mobile", en: "Mobile" },
      d: { fr: "Des apps Android et iOS, du premier écran à la mise en production.", en: "Android and iOS apps, from the first screen to production." } },
    { key: "creativity", link: null,
      t: { fr: "Créativité", en: "Creativity" },
      d: { fr: "Explorer les possibilités, expérimenter et imaginer autrement.", en: "Exploring possibilities, experimenting and imagining things differently." } },
    { key: "web", link: "dlg-halloween",
      t: { fr: "Web", en: "Web" },
      d: { fr: "Construire pour le navigateur, avec le même soin du détail.", en: "Building for the browser, with the same care for detail." } },
    { key: "empathy", link: null,
      t: { fr: "Empathie", en: "Empathy" },
      d: { fr: "Toujours garder l’humain au cœur de mes décisions.", en: "Always keeping people at the heart of my decisions." } },
    { key: "analytics", link: "dlg-halloween",
      t: { fr: "Analytics", en: "Analytics" },
      d: { fr: "Mesurer ce qui change vraiment, pour décider avec des données.", en: "Measuring what really changes, to decide with data." } },
    { key: "curiosity", link: "#journey",
      t: { fr: "Curiosité", en: "Curiosity" },
      d: { fr: "Apprendre, questionner et découvrir de nouvelles façons de faire.", en: "Learning, questioning and finding new ways of doing things." } },
    { key: "gamification", link: "dlg-halloween",
      t: { fr: "Gamification", en: "Gamification" },
      d: { fr: "Le jeu comme levier pour donner envie de revenir.", en: "Play as a way to make people want to come back." } },
    { key: "problem", link: null,
      t: { fr: "Résolution de problèmes", en: "Problem solving" },
      d: { fr: "Décomposer un problème jusqu’à trouver la pièce qui manque.", en: "Breaking a problem down until I find the missing piece." } },
    { key: "ambition", link: null,
      t: { fr: "Ambition", en: "Ambition" },
      d: { fr: "Viser plus loin, un projet après l’autre.", en: "Aiming further, one project at a time." } }
  ];
  window.ORBIT_DRAW = DRAW;

  /* Portrait states (gaze). Directions are as seen by the visitor.
     src = 960px file, small = 560px file for phones, eye = where the eyes sit in that pose
     compared with "center" (in % of the image), used to keep the face aligned during the fade. */
  window.ORBIT_PORTRAIT = {
    face: { x: 0.554, y: 0.315 },          // eyes in the "center" pose, as a fraction of the image
    states: {
      center:     { src: "img/portrait/dorra-center.webp",   small: "img/portrait/dorra-center-560.webp",   eye: [0, 0] },
      left:       { src: "img/portrait/dorra-left.webp",     small: "img/portrait/dorra-left-560.webp",     eye: [3.83, 1.28] },
      right:      { src: "img/portrait/dorra-right.webp",    small: "img/portrait/dorra-right-560.webp",    eye: [-3.3, 0.29] },
      "up-left":  { src: "img/portrait/dorra-up-left.webp",  small: "img/portrait/dorra-up-left-560.webp",  eye: [-2.85, -1.71] },
      "up-right": { src: "img/portrait/dorra-up-right.webp", small: "img/portrait/dorra-up-right-560.webp", eye: [3.12, -2.14] },
      down:       { src: "img/portrait/dorra-down.webp",     small: "img/portrait/dorra-down-560.webp",     eye: [-3.3, 2.14] }
    }
  };
})();
