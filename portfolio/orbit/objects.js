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

  /* Line icons (24x24, stroke). Paths adapted from Lucide (lucide.dev, ISC licence). */
  var I = {
    engineering: '<path d="m18 16 4-4-4-4"/><path d="m6 8-4 4 4 4"/><path d="m14.5 4-5 16"/>',
    design: '<path d="M5 5.5A3.5 3.5 0 0 1 8.5 2H12v7H8.5A3.5 3.5 0 0 1 5 5.5z"/><path d="M12 2h3.5a3.5 3.5 0 1 1 0 7H12V2z"/><path d="M12 12.5a3.5 3.5 0 1 1 7 0 3.5 3.5 0 1 1-7 0z"/><path d="M5 19.5A3.5 3.5 0 0 1 8.5 16H12v3.5a3.5 3.5 0 1 1-7 0z"/><path d="M5 12.5A3.5 3.5 0 0 1 8.5 9H12v7H8.5A3.5 3.5 0 0 1 5 12.5z"/>',
    product: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    mobile: '<rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M12 18h.01"/>',
    web: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    analytics: '<path d="M5 21v-6"/><path d="M12 21V9"/><path d="M19 21V3"/>',
    gamification: '<path d="M6 11h4"/><path d="M8 9v4"/><path d="M15 12h.01"/><path d="M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
    creativity: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    problem: '<path d="M19.439 7.85c-.049.322.059.648.289.878l1.568 1.568c.47.47.706 1.087.706 1.704s-.235 1.233-.706 1.704l-1.611 1.611a.98.98 0 0 1-.837.276c-.47-.07-.802-.48-.968-.925a2.501 2.501 0 1 0-3.214 3.214c.446.166.855.497.925.968a.979.979 0 0 1-.276.837l-1.61 1.61a2.404 2.404 0 0 1-1.705.707 2.402 2.402 0 0 1-1.704-.706l-1.568-1.568a1.026 1.026 0 0 0-.877-.29c-.493.074-.84.504-1.02.968a2.5 2.5 0 1 1-3.237-3.237c.464-.18.894-.527.967-1.02a1.026 1.026 0 0 0-.289-.877l-1.568-1.568A2.402 2.402 0 0 1 1.998 12c0-.617.236-1.234.706-1.704L4.23 8.77c.24-.24.581-.353.917-.303.515.077.877.528 1.073 1.01a2.5 2.5 0 1 0 3.259-3.259c-.482-.196-.933-.558-1.01-1.073-.05-.336.062-.676.303-.917l1.525-1.525A2.402 2.402 0 0 1 12 1.998c.617 0 1.234.236 1.704.706l1.568 1.568c.23.23.556.338.877.29.493-.074.84-.504 1.02-.968a2.5 2.5 0 1 1 3.237 3.237c-.464.18-.894.527-.967 1.02Z"/>',
    empathy: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    curiosity: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    ambition: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>'
  };
  var DRAW = {};
  Object.keys(I).forEach(function (k) {
    DRAW[k] = '<svg class="ox-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + I[k] + "</svg>";
  });

  /* link: "dlg-…" opens that project sheet; "#…" glides to a section; null = no link */
  window.ORBIT_OBJECTS = [
    { key: "engineering", s: { fr: "Engineering", en: "Engineering" }, link: "dlg-kmp",
      t: { fr: "Engineering", en: "Engineering" },
      d: { fr: "J’aime comprendre comment les choses fonctionnent et trouver comment les construire.", en: "I like understanding how things work, and figuring out how to build them." } },
    { key: "design", s: { fr: "UX/UI Design", en: "UX/UI Design" }, link: "dlg-recap",
      t: { fr: "Design UX/UI", en: "UX/UI design" },
      d: { fr: "Une attention particulière aux usages, aux interactions et aux petits détails.", en: "Close attention to how people use things, to interactions and to the small details." } },
    { key: "product", s: { fr: "Product", en: "Product" }, link: "dlg-halloween",
      t: { fr: "Product", en: "Product" },
      d: { fr: "Comprendre le pourquoi avant de construire le comment.", en: "Understand the why before building the how." } },
    { key: "mobile", s: { fr: "Mobile", en: "Mobile" }, link: "dlg-kmp",
      t: { fr: "Mobile", en: "Mobile" },
      d: { fr: "Des apps Android et iOS, du premier écran à la mise en production.", en: "Android and iOS apps, from the first screen to production." } },
    { key: "creativity", s: { fr: "Créativité", en: "Creativity" }, link: null,
      t: { fr: "Créativité", en: "Creativity" },
      d: { fr: "Explorer les possibilités, expérimenter et imaginer autrement.", en: "Exploring possibilities, experimenting and imagining things differently." } },
    { key: "web", s: { fr: "Web", en: "Web" }, link: "dlg-halloween",
      t: { fr: "Web", en: "Web" },
      d: { fr: "Construire pour le navigateur, avec le même soin du détail.", en: "Building for the browser, with the same care for detail." } },
    { key: "empathy", s: { fr: "Empathie", en: "Empathy" }, link: null,
      t: { fr: "Empathie", en: "Empathy" },
      d: { fr: "Toujours garder l’humain au cœur de mes décisions.", en: "Always keeping people at the heart of my decisions." } },
    { key: "analytics", s: { fr: "Analytics", en: "Analytics" }, link: "dlg-halloween",
      t: { fr: "Analytics", en: "Analytics" },
      d: { fr: "Mesurer ce qui change vraiment, pour décider avec des données.", en: "Measuring what really changes, to decide with data." } },
    { key: "curiosity", s: { fr: "Curiosité", en: "Curiosity" }, link: "#journey",
      t: { fr: "Curiosité", en: "Curiosity" },
      d: { fr: "Apprendre, questionner et découvrir de nouvelles façons de faire.", en: "Learning, questioning and finding new ways of doing things." } },
    { key: "gamification", s: { fr: "Gamification", en: "Gamification" }, link: "dlg-halloween",
      t: { fr: "Gamification", en: "Gamification" },
      d: { fr: "Le jeu comme levier pour donner envie de revenir.", en: "Play as a way to make people want to come back." } },
    { key: "problem", s: { fr: "Résolution", en: "Problem solving" }, link: null,
      t: { fr: "Résolution de problèmes", en: "Problem solving" },
      d: { fr: "Décomposer un problème jusqu’à trouver la pièce qui manque.", en: "Breaking a problem down until I find the missing piece." } },
    { key: "ambition", s: { fr: "Ambition", en: "Ambition" }, link: null,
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
      left:       { src: "img/portrait/dorra-right.webp",    small: "img/portrait/dorra-right-560.webp",    eye: [-3.3, 0.29] },
      right:      { src: "img/portrait/dorra-left.webp",     small: "img/portrait/dorra-left-560.webp",     eye: [3.83, 1.28] },
      "up-left":  { src: "img/portrait/dorra-up-right.webp", small: "img/portrait/dorra-up-right-560.webp", eye: [3.12, -2.14] },
      "up-right": { src: "img/portrait/dorra-up-left.webp",  small: "img/portrait/dorra-up-left-560.webp",  eye: [-2.85, -1.71] },
      down:       { src: "img/portrait/dorra-down.webp",     small: "img/portrait/dorra-down-560.webp",     eye: [-3.3, 2.14] }
    }
  };
})();
