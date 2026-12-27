const { ft } = KTfmt;
const id = new URLSearchParams(location.search).get("w") || "komyo";
const tapestries = KT.works.filter(w => w.form === "Tapestry");
let w = KT.works.find(x => x.id === id);
if (w && w.form !== "Tapestry") location.replace("installations.html#" + w.id);
if (!w) w = tapestries[0];
const i = tapestries.indexOf(w), prev = tapestries[(i - 1 + tapestries.length) % tapestries.length], next = tapestries[(i + 1) % tapestries.length];
document.title = `${w.t} — Knotty Things`;
// Views: room, detail, any extra close-ups (w.more = how many img/<id>-detail-2.jpg, -3.jpg … exist), then the inspiration.
// w.detailLast moves the Detail view after the close-ups (just before the inspiration).
const closeups = Array.from({ length: w.more || 0 }, (_, j) => [`detail-${j + 2}`, "Close-up"]);
const shots = [["room", "In situ"]]
  .concat(w.detailLast ? closeups.concat([["detail", "Detail"]]) : [["detail", "Detail"]].concat(closeups))
  .concat(w.insp ? [["insp", "Inspiration"]] : []);
// w.lead lists views to show right after the In situ photo, in that order (e.g. ["detail-6", "detail-3"]).
(w.lead || []).forEach((k, n) => { const i = shots.findIndex(([x]) => x === k); if (i > 0) shots.splice(1 + n, 0, shots.splice(i, 1)[0]); });
const src = k => k === "insp" ? `img/${w.insp}.jpg` : `img/${w.id}-${k}.jpg`;
const altFor = (k, l) => k === "room" ? `${w.t} installed in a room` : k === "insp" ? `Inspiration for ${w.t}` : `${l} of ${w.t}: the knotting and cord`;
const capFor = j => shots.length > 3 ? `${shots[j][1]} · ${j + 1} / ${shots.length}` : shots[j][1];
const area = w.w * w.h;

document.getElementById("app").innerHTML = `
<section class="top" data-hero>
  <div class="stage${shots.length > 5 ? " many" : ""}">
    <img id="main" class="insitu" src="${src("room")}" alt="${w.t} installed in a room">
    <div class="thumbs" role="group" aria-label="Views">${shots.map(([k, l], j) => `<button aria-pressed="${!j}" data-k="${k}" aria-label="${l}"><img src="${src(k)}" alt=""></button>`).join("")}</div>
    <span class="cap label" id="cap">${capFor(0)}</span>
  </div>
  <div class="body">
    <a class="back label" id="back" href="collection.html"><span data-icon="back"></span> <span id="backT">Back to the collection</span></a>
    <nav class="crumbs label" aria-label="Breadcrumb"><a href="collection.html">Collection</a><span class="tag" style="margin-left:22px">No. ${String(i + 1).padStart(2, "0")}</span></nav>
    <span class="ph">${w.ph}</span>
    <h1 class="t">${w.t}</h1>
    <div class="pos">${w.pos}</div>
    <ol class="defs">${w.def.map((d, j) => `<li><span>${j + 1}</span>${d}</li>`).join("")}</ol>
    <p class="lede">${w.lede}</p>
    <div class="story">${w.s.map(p => `<p>${p}</p>`).join("")}</div>
    <div class="spec">
      <div><span class="label">Width</span><b>${ft(w.w)}</b></div>
      <div><span class="label">Height</span><b>${ft(w.h)}</b></div>
      <div><span class="label">Area</span><b class="num">${area % 1 ? area.toFixed(2) : area} sq ft</b></div>
      <div><span class="label">Palette</span><b>${w.c}</b></div>
      <div><span class="label">Lookbook</span><b>2025</b></div>
      <div><span class="label">Made</span><b>By hand, India</b></div>
    </div>
    ${KT.materials[w.id] ? `<p class="mat"><span class="label">Material</span>${KT.materials[w.id]}</p>` : ""}
    <p class="atelier">From the atelier of Knotty Things, by master craftsman <b>Raja Ram Pradhan</b>. Made to commission; re-scaled and re-coloured on request.</p>
    <div class="actions"><a class="btn" href="commission.html?work=${w.id}">Enquire about ${w.t} <span class="arr">→</span></a><a class="btn ghost" href="trade.html#pack">Request spec sheet</a></div>
  </div>
</section>

${w.insp ? `<section class="sec"><div class="wrap insp">
  <div class="img-rv"><img src="img/${w.insp}.jpg" alt="Inspiration for ${w.t}" loading="lazy"></div>
  <div><div class="eyebrow rv"><span class="rod"></span><span class="label">The inspiration</span></div><blockquote class="rv">${w.s[0]}</blockquote></div>
</div></section>` : ""}

<section class="sec"><div class="wrap">
  <div class="sec-head"><h2 class="rv">On your wall,<br><em>to scale.</em></h2><p class="rv">Set the size of your wall to see how ${w.t} sits against it, next to a figure 5 ft 9 in tall.</p></div>
  <div class="viz">
    <figure class="rv" aria-label="Scale drawing"><svg id="viz" role="img"></svg></figure>
    <div class="ctl rv">
      <label for="ww"><span class="label">Wall width <output id="wwo"></output></span><input id="ww" type="range" min="6" max="30" step="0.5"></label>
      <label for="wh"><span class="label">Ceiling height <output id="who"></output></span><input id="wh" type="range" min="8" max="20" step="0.5" value="10"></label>
      <p class="fit" id="fit" aria-live="polite"></p>
      <p class="muted" style="font-size:16px">Every artwork can be commissioned in a bespoke size and palette for your space.</p>
      <p style="font-size:16px;margin:0"><a class="link" href="install.html?w=${w.id}">Installing ${w.t}</a></p>
    </div>
  </div>
</div></section>

<div class="knot-rule"></div>
<section><div class="wrap next">
  <a href="work.html?w=${prev.id}"><span class="label">Previous</span><b>${prev.t}</b></a>
  <a href="work.html?w=${next.id}"><span class="label">Next</span><b>${next.t}</b></a>
</div></section>`;

(() => {
  let ref; try { ref = document.referrer ? new URL(document.referrer) : null; } catch { ref = null; }
  const same = ref && ref.origin === location.origin && ref.href !== location.href;
  if (!same) return;
  const path = ref.pathname.split("/").pop() || "index.html";
  const names = { "index.html": "Back to home", "collection.html": "Back to the collection", "installations.html": "Back to sculpture", "trade.html": "Back to trade", "journal.html": "Back to the journal", "atelier.html": "Back to the atelier" };
  if (path.startsWith("work.html")) return;
  document.getElementById("backT").textContent = names[path] || "Back";
  document.getElementById("back").addEventListener("click", e => { e.preventDefault(); history.back(); });
})();
const main = document.getElementById("main"), cap = document.getElementById("cap");
const thumbs = [...document.querySelectorAll(".thumbs button")];
let cur = 0;
function show(j) {
  j = (j + shots.length) % shots.length; if (j === cur) return; cur = j;
  const [k, l] = shots[j];
  main.style.opacity = 0;
  setTimeout(() => { main.onload = () => main.style.opacity = 1; main.src = src(k); main.alt = altFor(k, l); main.classList.toggle("insitu", k === "room"); }, 250);
  cap.textContent = capFor(j);
  thumbs.forEach((x, n) => x.setAttribute("aria-pressed", n === j));
  const row = thumbs[j].parentNode, t = thumbs[j];
  if (row.scrollWidth > row.clientWidth) row.scrollLeft = t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2;
}
document.querySelector(".thumbs").onclick = e => { const b = e.target.closest("button"); if (b) show(thumbs.indexOf(b)); };
addEventListener("keydown", e => {
  if (e.target.closest?.("input,textarea,select") || main.getBoundingClientRect().bottom < 0) return;
  if (e.key === "ArrowRight") show(cur + 1); else if (e.key === "ArrowLeft") show(cur - 1);
});
let x0 = null;
main.parentNode.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true });
main.parentNode.addEventListener("touchend", e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); x0 = null; });
addEventListener("load", () => shots.forEach(([k]) => { new Image().src = src(k); }));

const ww = document.getElementById("ww"), wh = document.getElementById("wh");
ww.value = Math.max(12, Math.ceil(w.w + 7));
function draw() {
  const W = +ww.value, H = +wh.value, pad = 1.6, P = 5.75;
  document.getElementById("wwo").textContent = `· ${ft(W)}`; document.getElementById("who").textContent = `· ${ft(H)}`;
  const aw = w.w, ah = w.h, bottom = Math.max(1.5, 5.25 - ah / 2), top = bottom + ah;
  const ax = Math.max(pad + 3.2, (W - aw) / 2 + 1.2), fits = aw + 4 <= W && top + 0.75 <= H;
  const vbW = W + pad * 2, vbH = H + pad * 2, X = x => pad + x, Y = y => pad + H - y;
  const ink = "#1A1613", soft = "#7C7268", line = "rgba(26,22,19,.25)";
  const px = Math.min(W - 1.4, 1.4);
  document.getElementById("viz").setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);
  document.getElementById("viz").setAttribute("aria-label", `${w.t}, ${ft(aw)} by ${ft(ah)}, on a ${ft(W)} wall with a ${ft(H)} ceiling`);
  document.getElementById("viz").innerHTML = `
    <defs><pattern id="tx" patternUnits="userSpaceOnUse" width=".5" height=".7" x="${X(ax)}" y="${Y(top)}">
      <rect width=".5" height=".7" fill="${w.tone}"/>
      <path d="M.06 0V.7M.19 0V.7M.31 0V.7M.44 0V.7" stroke="rgba(255,255,255,.16)" stroke-width=".035"/>
      <path d="M.25 .12L.42 .35L.25 .58L.08 .35Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width=".03"/></pattern></defs>
    <rect x="${X(0)}" y="${Y(H)}" width="${W}" height="${H}" fill="#EFE8DC"/>
    <line x1="${X(0)}" y1="${Y(0)}" x2="${X(W)}" y2="${Y(0)}" stroke="${ink}" stroke-width=".06"/>
    <line x1="${X(0)}" y1="${Y(H)}" x2="${X(W)}" y2="${Y(H)}" stroke="${line}" stroke-width=".04" stroke-dasharray=".2 .2"/>
    <line x1="${X(ax - .25)}" y1="${Y(top)}" x2="${X(ax + aw + .25)}" y2="${Y(top)}" stroke="#B4904A" stroke-width=".09"/>
    <circle cx="${X(ax - .25)}" cy="${Y(top)}" r=".1" fill="#B4904A"/><circle cx="${X(ax + aw + .25)}" cy="${Y(top)}" r=".1" fill="#B4904A"/>
    <rect x="${X(ax)}" y="${Y(top)}" width="${aw}" height="${ah}" fill="url(#tx)"/><text x="${X(ax + aw / 2)}" y="${Y(bottom) - .35}" text-anchor="middle" font-family="Josefin Sans,sans-serif" font-size=".32" letter-spacing=".08" fill="rgba(255,255,255,.75)">${w.t.toUpperCase()}</text>
    <g stroke="${soft}" stroke-width=".03" fill="${soft}" font-family="Josefin Sans,sans-serif" font-size=".36" letter-spacing=".04">
      <line x1="${X(ax)}" y1="${Y(top) - .45}" x2="${X(ax + aw)}" y2="${Y(top) - .45}"/><text x="${X(ax + aw / 2)}" y="${Y(top) - .6}" text-anchor="middle" stroke="none">${ft(aw)}</text>
      <line x1="${X(ax + aw) + .45}" y1="${Y(top)}" x2="${X(ax + aw) + .45}" y2="${Y(bottom)}"/><text x="${X(ax + aw) + .62}" y="${Y(bottom + ah / 2)}" stroke="none">${ft(ah)}</text>
      <text x="${X(0)}" y="${Y(0) + .62}" stroke="none">WALL ${ft(W).toUpperCase()}</text>
      <text x="${X(W)}" y="${Y(H) - .25}" text-anchor="end" stroke="none">CEILING ${ft(H).toUpperCase()}</text>
    </g>
    <g fill="${ink}" opacity=".78">
      <circle cx="${X(px)}" cy="${Y(P - .38)}" r=".38"/>
      <rect x="${X(px) - .42}" y="${Y(P - .82)}" width=".84" height="2.3" rx=".3"/>
      <rect x="${X(px) - .36}" y="${Y(2.75)}" width=".32" height="2.75" rx=".12"/><rect x="${X(px) + .04}" y="${Y(2.75)}" width=".32" height="2.75" rx=".12"/>
    </g>`;
  document.getElementById("fit").textContent = fits
    ? `${w.t} sits comfortably on this wall, with ${ft(+(W - aw).toFixed(1))} of breathing room across.`
    : `This wall is tight for ${w.t} at its standard size. We can scale it to fit; tell us your dimensions.`;
}
ww.oninput = wh.oninput = draw; draw();
