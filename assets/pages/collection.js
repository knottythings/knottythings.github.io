const families = { Oxblood:["Oxblood"], Natural:["Natural cord","Earthy beige","Beige & metal","Reed & ivory","Reed & red"], Ivory:["Ivory","Ivory & gold"], Gold:["Gold & river reed","Ivory & gold"], Colour:["Sage green","Fuchsia","Silver grey","Charcoal & tan","Terra tones"] };
const famTone = { Oxblood:"#5C1A2A", Natural:"#C4A47F", Ivory:"#E6DECF", Gold:"#B08A3E", Colour:"linear-gradient(135deg,#6F7D47 0 33%,#B5245E 33% 66%,#6B6E72 66%)" };
let form = "All", fam = null;
const sw = document.getElementById("sw");
sw.innerHTML = Object.keys(families).map(f => `<button aria-pressed="false" data-fam="${f}" title="${f}" aria-label="${f} palette" style="background:${famTone[f]}"></button>`).join("");
const cards = [...document.querySelectorAll("#grid .card")];
const none = document.createElement("p"); none.className = "empty";
none.innerHTML = 'No artworks match this combination. <button class="link" style="background:none;border:0;border-bottom:1px solid;cursor:pointer">Show everything</button>';
none.querySelector("button").onclick = () => reset();
function render() {
  let n = 0;
  for (const c of cards) { const on = (form === "All" || c.dataset.form === form) && (!fam || families[fam].includes(c.dataset.palette)); c.style.display = on ? "" : "none"; if (on) n++; }
  document.getElementById("count").textContent = `${n} artwork${n === 1 ? "" : "s"}`;
  n ? none.remove() : document.getElementById("grid").append(none);
}
function reset() { form = "All"; fam = null; sync(); render(); }
function sync() {
  document.querySelectorAll("[data-f]").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === form));
  document.querySelectorAll("[data-fam]").forEach(b => b.setAttribute("aria-pressed", b.dataset.fam === fam));
}
document.querySelector(".chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; form = b.dataset.f; sync(); render(); };
sw.onclick = e => { const b = e.target.closest("button"); if (!b) return; fam = fam === b.dataset.fam ? null : b.dataset.fam; sync(); render(); };
render();
