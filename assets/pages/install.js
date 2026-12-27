const works = KT.works.filter(w => w.form === "Tapestry");
// Back: to the artwork the visitor came from (or wherever they were), returning to the same place on that page
(() => {
  const id = new URLSearchParams(location.search).get("w"), from = KT.works.find(w => w.id === id), back = document.getElementById("back");
  if (from) { back.href = `/works/${from.id}.html`; document.getElementById("backT").textContent = `Back to ${from.t}`; }
  let ref; try { ref = document.referrer ? new URL(document.referrer) : null; } catch { ref = null; }
  if (ref && ref.origin === location.origin && ref.href !== location.href) {
    if (!from) { const names = { "index.html": "Back to home", "collection.html": "Back to the collection", "trade.html": "Back to trade", "commission.html": "Back to the commission" }; document.getElementById("backT").textContent = names[ref.pathname.split("/").pop() || "index.html"] || "Back"; }
    back.addEventListener("click", e => { e.preventDefault(); history.back(); });
  }
})();
const FT = 30.48, EYE = 5 * 30.48;                // cm: studio rule, centre of the artwork at 5 ft
const cm = v => Math.round(v), toFt = c => { const i = Math.round(c / 2.54); return `${Math.floor(i / 12)} ft ${i % 12} in`; };
let cur = works.find(w => w.id === new URLSearchParams(location.search).get("w")) || works[0], mode = "eye";
const pick = document.getElementById("pick"), furn = document.getElementById("furn");
pick.innerHTML = [cur, ...works.filter(w => w !== cur)].map(w => `<button type="button" data-id="${w.id}" aria-pressed="${w === cur}"><img src="img/${w.id}-room.jpg" alt="" loading="lazy"><span>${w.t}</span></button>`).join("");
pick.onclick = e => { const b = e.target.closest("button"); if (!b) return; cur = works.find(w => w.id === b.dataset.id); pick.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); const l = b.offsetLeft - pick.offsetLeft; if (l < pick.scrollLeft || l + b.offsetWidth > pick.scrollLeft + pick.clientWidth) pick.scrollTo({ left: Math.max(0, l - 24), behavior: "smooth" }); calc(); };
document.querySelector(".mode").onclick = e => { const b = e.target.closest("button"); if (!b) return; mode = b.dataset.m; document.querySelectorAll(".mode button").forEach(x => x.setAttribute("aria-pressed", x === b)); document.getElementById("furnL").hidden = mode !== "above"; calc(); };
furn.oninput = calc;
// Studio rule: under 4 ft, 2 hooks 8–10 in from each end; 4 ft and wider, 3 hooks: centre + 10–12 in from each end
function hooks(wft) {
  if (wft < 4) return { n: 2, edge: "8–10 in", at: 9 * 2.54, text: "two hooks, each 8 to 10 inches (20 to 25 cm) in from the ends of the artwork" };
  return { n: 3, edge: "10–12 in", at: 11 * 2.54, text: "three hooks: one at the centre, and one 10 to 12 inches (25 to 30 cm) in from each end" };
}
// The yarn-wrapped hook, as in the drawing in Chapter I: washer against the wall, the rod resting in the cup
function hookAt(x, y) {
  const d = `M${x - 4.5} ${y - 6} V${y + 1} C${x - 4.5} ${y + 6.5} ${x + 4.5} ${y + 6.5} ${x + 4.5} ${y + 1} V${y - 1.5}`;
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8">
    <path d="${d}" stroke="#7C7268" stroke-width="2.8"/>
    <path d="${d}" stroke="#E8E0D3" stroke-width="1.9"/></g>`;
}
function calc() {
  const wcm = cur.w * FT, hcm = cur.h * FT, f = +furn.value;
  document.getElementById("furnO").textContent = `· ${f} cm`;
  const bottom = EYE - hcm / 2;
  const top = bottom + hcm;
  const H = hooks(cur.w);
  document.getElementById("ans").innerHTML = `<strong>${cm(top)} cm</strong> from the floor <span class="muted">(${toFt(top)})</span>`;
  let why = `The centre of ${cur.t} sits at 5 ft (152 cm), at eye level: 152 cm plus half its height, ${cm(hcm / 2)} cm. ` + (bottom > 0 ? `Its fringe ends ${cm(bottom)} cm above the floor.` : `At this height its fringe reaches the floor.`);
  if (mode === "above") why += f > bottom
    ? ` Furniture ${f} cm high will sit in front of the lowest ${cm(f - bottom)} cm of the artwork, as behind a dining table or a console.`
    : ` Furniture ${f} cm high leaves ${cm(bottom - f)} cm of wall between it and the fringe.`;
  document.getElementById("why").textContent = why;
  if (top > 280) document.getElementById("why").textContent += ` Your wall needs at least ${cm(top + 15)} cm of height for this; if it is lower, we can make ${cur.t} to a shorter size.`;
  // drawing (cm units)
  const ceil = Math.max(300, top + 40), W = Math.max(360, wcm + 160), x0 = (W - wcm) / 2, Y = y => ceil - y, s = 1;
  const fw = Math.max(wcm * 1.3, 180), fx = mode === "above" ? `<g opacity="${f > bottom ? .55 : 1}" style="transition:opacity .8s ease"><rect x="${W / 2 - fw / 2}" y="${Y(f)}" width="${fw}" height="5" fill="#B9A58A"/><rect x="${W / 2 - fw / 2 + 8}" y="${Y(f) + 5}" width="5" height="${f - 5}" fill="#B9A58A"/><rect x="${W / 2 + fw / 2 - 13}" y="${Y(f) + 5}" width="5" height="${f - 5}" fill="#B9A58A"/><rect x="${W / 2 - fw / 2 + 4}" y="${Y(f) + 5}" width="${fw - 8}" height="${Math.min(f * .35, 40)}" fill="#D7C8B1"/></g>` : "";
  document.getElementById("wall").setAttribute("viewBox", `-40 -20 ${W + 80} ${ceil + 60}`);
  document.getElementById("wall").innerHTML = `
    <rect x="0" y="0" width="${W}" height="${ceil}" fill="#EFE8DC"/>
    <line x1="0" y1="${ceil}" x2="${W}" y2="${ceil}" stroke="#1A1613" stroke-width="2"/>
    <line x1="${x0 - 12}" y1="${Y(top)}" x2="${x0 + wcm + 12}" y2="${Y(top)}" stroke="#B4904A" stroke-width="5" stroke-linecap="round"/>
    <defs><pattern id="tx" patternUnits="userSpaceOnUse" width="15.24" height="21.34" x="${x0}" y="${Y(top) + 3}">
      <rect width="15.24" height="21.34" fill="${cur.tone}"/>
      <path d="M1.83 0V21.34M5.79 0V21.34M9.45 0V21.34M13.41 0V21.34" stroke="rgba(255,255,255,.16)" stroke-width="1.07"/>
      <path d="M7.62 3.66L12.8 10.67L7.62 17.68L2.44 10.67Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".91"/></pattern></defs>
    <rect x="${x0}" y="${Y(top) + 3}" width="${wcm}" height="${hcm - 3}" fill="url(#tx)"/>
    ${fx}
    <line x1="-14" y1="${Y(top)}" x2="${W + 14}" y2="${Y(top)}" stroke="#5A1828" stroke-width="1.4" stroke-dasharray="6 6"/>
    ${H.n ? [x0 + H.at, x0 + wcm - H.at].concat(H.n === 3 ? [x0 + wcm / 2] : []).map(x => hookAt(x, Y(top))).join("") : ""}
    <line x1="${W + 22}" y1="${Y(0)}" x2="${W + 22}" y2="${Y(top)}" stroke="#7C7268" stroke-width="1.2"/>
    <text x="${W + 16}" y="${Y(top) - 8}" text-anchor="end" font-family="Josefin Sans,sans-serif" font-size="15" letter-spacing="1" fill="#5A1828">${cm(top)} CM</text>`;
  function hookLine() { return H.text.charAt(0).toUpperCase() + H.text.slice(1) + ` (${H.n === 3 ? `centre at ${cm(wcm / 2)} cm, others at about ${cm(H.at)} cm from each end` : `at about ${cm(H.at)} cm from each end`}, measured along the ${cm(wcm)} cm width).`; }
  document.querySelectorAll(".hookrule").forEach(e => e.innerHTML = `${cur.t} is ${KTfmt.ft(cur.w)} wide, so use ${H.text}.`);
  document.getElementById("card").innerHTML = `<h3>${cur.t}</h3><dl>
    <dt>Artwork size</dt><dd>${cm(wcm)} × ${cm(hcm)} cm (${KTfmt.ft(cur.w)} × ${KTfmt.ft(cur.h)})</dd>
    <dt>Rod height</dt><dd>${cm(top)} cm from finished floor to the top of the rod, centre of the artwork at 5 ft (152 cm) + half its height (${cm(hcm / 2)} cm)${mode === "above" ? `; furniture ${f} cm high in front` : ""}</dd>
    <dt>Centre</dt><dd>On the centre line of the wall or the furniture below</dd>
    <dt>Fixings</dt><dd>Heavy-duty anchor-bolt hooks (supplied, yarn-wrapped hook and washer) into concrete, masonry or a wooden panel; for a gypsum wall, contact us first. ${hookLine()}</dd>
    <dt>Hook position</dt><dd>Each hook sits in a gap in the macramé; adjust a mark slightly if it lands on a knot</dd>
    <dt>Do not</dt><dd>Hang from the outer wooden ends of the rod: the artwork is heavy and can warp over time</dd>
    <dt>Weight</dt><dd>Varies by artwork; write to us for yours</dd>
    <dt>Level</dt><dd>Check across the full rod before and after hanging</dd>
    <dt>Questions</dt><dd>contact@theknottythings.com · +91 97170 40077</dd></dl>`;
}
calc();
// index highlights the chapter in view
const links = [...document.querySelectorAll(".toc a")];
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll(".ch").forEach(c => io.observe(c));
document.getElementById("print").addEventListener("click", () => print());
