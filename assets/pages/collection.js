const { ft } = KTfmt;
const families = { Oxblood:["Oxblood"], Natural:["Natural cord","Earthy beige","Beige & metal","Reed & ivory","Reed & red"], Ivory:["Ivory","Ivory & gold"], Gold:["Gold & river reed","Ivory & gold"], Colour:["Sage green","Fuchsia","Silver grey","Charcoal & tan","Terra tones"] };
const famTone = { Oxblood:"#5C1A2A", Natural:"#C4A47F", Ivory:"#E6DECF", Gold:"#B08A3E", Colour:"linear-gradient(135deg,#6F7D47 0 33%,#B5245E 33% 66%,#6B6E72 66%)" };
let form = "All", fam = null;
const sw = document.getElementById("sw");
sw.innerHTML = Object.keys(families).map(f => `<button aria-pressed="false" data-fam="${f}" title="${f}" aria-label="${f} palette" style="background:${famTone[f]}"></button>`).join("");
function render() {
  const list = KT.works.filter(w => (form === "All" || w.form === form) && (!fam || families[fam].includes(w.c)));
  document.getElementById("count").textContent = `${list.length} artwork${list.length === 1 ? "" : "s"}`;
  document.getElementById("grid").innerHTML = list.length ? list.map(w => w.form === "Tapestry"
    ? `<a class="card" href="work.html?w=${w.id}"><div class="im"><img src="img/${w.id}-room.jpg" alt="${w.t} installed in a room" loading="lazy"><img class="d" src="img/${w.id}-detail.jpg" alt="" loading="lazy"></div>
       <div class="row"><h2>${w.t}</h2><span class="dims">${ft(w.w)} × ${ft(w.h)}</span></div><p class="def">${w.def[0]}</p></a>`
    : `<a class="card" href="installations.html#${w.id}"><div class="im"><img src="img/${w.id}-room.jpg" alt="${w.t}, ${w.form.toLowerCase()} by Knotty Things" loading="lazy"></div>
       <div class="row"><h2>${w.t}</h2><span class="dims">${w.form}</span></div><p class="def">${w.def[0]}</p></a>`).join("")
    : `<p class="empty">No artworks match this combination. <button class="link" style="background:none;border:0;border-bottom:1px solid;cursor:pointer" type="button" data-reset>Show everything</button></p>`;
}
function reset() { form = "All"; fam = null; sync(); render(); }
function sync() {
  document.querySelectorAll("[data-f]").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === form));
  document.querySelectorAll("[data-fam]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fam === fam));
}
document.querySelector(".chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; form = b.dataset.f; sync(); render(); };
sw.onclick = e => { const b = e.target.closest("button"); if (!b) return; fam = fam === b.dataset.fam ? null : b.dataset.fam; sync(); render(); };
render();
document.getElementById("grid").addEventListener("click", e => { if (e.target.closest("[data-reset]")) reset(); });
