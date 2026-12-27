const P = [
  ["k-lark", "Lark's head", "Mounting", "The knot that hangs every cord from the rod. The beginning of a piece.", "Header edge · eyebrows · bullets"],
  ["k-square", "Square knot", "Joining", "The foundation of macramé: two cords tied around a core. It marks a change.", "Section dividers · active nav · list starts · favicon · page change"],
  ["k-spiral", "Half-knot spiral", "Rhythm", "One half knot, repeated, turns into a spiral, as in Kōmyō and Reef.", "Progress · long vertical rules"],
  ["k-wrap", "Gathering wrap", "Binding", "A cord wound around many to bind them. A tassel's neck.", "Arrow tails · groups · tags"],
  ["k-fringe", "Fringe", "Ending", "The loose ends, combed and cut. Where a piece finishes.", "Footer · sound · drawers"],
  ["k-rod", "Brass rod & cap", "Hardware", "The rod and end caps every work hangs from.", "Eyebrows · header · brass accents"]
];
document.getElementById("prims").innerHTML = P.map(([id, t, role, d, use]) =>
  `<div class="prim"><div class="glyph">${KTicon(id, "")}</div><span class="label">${role}</span><h3>${t}</h3><p>${d}</p><div class="use">${use}</div></div>`).join("");
document.querySelectorAll(".prim .glyph svg").forEach(svg => { const vb = document.getElementById(svg.querySelector("use").getAttribute("href").slice(1)).getAttribute("viewBox"); svg.setAttribute("viewBox", vb); });
const I = [["i-arrow", "Forward"], ["i-back", "Back"], ["i-ext", "External"], ["i-menu", "Menu"], ["i-close", "Close"], ["i-plus", "Expand"]];
document.getElementById("icons").innerHTML = I.map(([id, n]) => `<div>${KTicon(id)}<span>${n}</span></div>`).join("");
