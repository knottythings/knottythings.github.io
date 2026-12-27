const pieces = KT.works.filter(w => w.form !== "Tapestry");
document.getElementById("pieces").innerHTML = pieces.map(w => `
<article class="piece" id="${w.id}">
  <div class="visual ${w.id}">${w.id === "billow"
    ? `<img src="img/billow-room.jpg" alt="Billow, two terra-red macramé waves on a stainless steel form, hung above a wooden credenza">`
    : `<img src="img/meander-room.jpg" alt="Meander, a red and natural macramé installation suspended across the ceiling of a hotel lobby">`}
  </div>
  <div>
    <span class="status label">${w.status}</span>
    <div class="ph">${w.ph}</div>
    <h2>${w.t}</h2>
    <div class="pos">${w.pos}</div>
    <ol>${w.def.map((d, j) => `<li><span>${j + 1}</span>${d}</li>`).join("")}</ol>
    <p class="lede">${w.lede}</p>
    ${w.s.map(p => `<p class="s">${p}</p>`).join("")}
    <div class="specline">${w.spec}</div>
    <a class="btn" href="commission.html?work=${w.id}">Enquire about ${w.t} <span class="arr">→</span></a>
  </div>
</article>`).join("");

if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 60);
