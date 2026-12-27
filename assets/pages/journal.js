const tags = ["All", ...new Set(KT.journal.map(j => j.tag))];
let tag = "All";
document.getElementById("tags").innerHTML = tags.map(t => `<button aria-pressed="${t === "All"}" data-t="${t}">${t}</button>`).join("");
document.getElementById("tags").onclick = e => { const b = e.target.closest("button"); if (!b) return; tag = b.dataset.t; document.querySelectorAll("#tags button").forEach(x => x.setAttribute("aria-pressed", x === b)); render(); };
const posts = [...document.querySelectorAll("#feed .month")];
function render() { posts.forEach(p => { p.style.display = tag === "All" || p.dataset.tag === tag ? "" : "none"; }); }
