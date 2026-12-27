const tones = { Process:"#3B342E", "New work":"#7A2E22", Events:"#5A1828", Travels:"#2F3A3F", Galleries:"#55613A", Recognition:"#8A6A2E", Atelier:"#3B342E", Craft:"#9A7E58" };
const tags = ["All", ...new Set(KT.journal.map(j => j.tag))];
let tag = "All";
document.getElementById("tags").innerHTML = tags.map(t => `<button aria-pressed="${t === "All"}" data-t="${t}">${t}</button>`).join("");
document.getElementById("tags").onclick = e => { const b = e.target.closest("button"); if (!b) return; tag = b.dataset.t; document.querySelectorAll("#tags button").forEach(x => x.setAttribute("aria-pressed", x === b)); render(); };
const fmt = d => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
function render() {
  const list = KT.journal.map((j, i) => ({ ...j, rank: i + 1 })).filter(j => tag === "All" || j.tag === tag);
  document.getElementById("feed").innerHTML = list.map(j => `
    <section class="month"><h2 class="num">${String(j.rank).padStart(2, "0")}</h2><div class="posts">
      <article class="post">
        <div class="im"><img src="img/${j.img}.jpg" alt="${j.t}" loading="lazy"></div>
        <div><div class="meta label"><span>${j.tag}</span><span class="num">${fmt(j.d)}</span></div><h3>${j.t}</h3><p>${j.x}</p>
        <a class="src link" href="${j.ig}" target="_blank" rel="noopener">On Instagram <span data-icon="ext"></span></a></div>
      </article></div></section>`).join("");
}
render();
