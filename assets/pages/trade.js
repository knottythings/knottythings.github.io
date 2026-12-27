const { ft } = KTfmt;
document.getElementById("rows").innerHTML = KT.works.filter(w => w.form === "Tapestry").map(w => {
  const a = w.w * w.h;
  return `<tr><td><a href="work.html?w=${w.id}">${w.t}</a></td><td class="n">${ft(w.w)}</td><td class="n">${ft(w.h)}</td><td class="n">${a % 1 ? a.toFixed(2) : a} sq ft</td><td><span class="sw" style="background:${w.tone}"></span>${w.c}</td><td class="n">${w.w > w.h ? "Landscape" : "Portrait"}</td></tr>`;
}).join("");
document.getElementById("f").onsubmit = e => {
  e.preventDefault(); const f = e.target, note = document.getElementById("note"), btn = f.querySelector('button[type="submit"]');
  note.textContent = "";
  for (const [el, msg] of [[f.n, KTcheck.name(f.n.value)], [f.s, f.s.value.trim().length < 2 ? "Please add your studio or company." : ""], [f.e, KTcheck.email(f.e.value)], [f.ph, KTcheck.phone(f.ph.value)], [f.p, KTcheck.sentence(f.p.value, "Please tell us about your project in a sentence or two.")]]) if (msg) { KTneed(el, msg); return; }
  if (f.elements.website.value) return;
  const wants = [...f.querySelectorAll(".checks input:checked")].map(x => x.value).join(", ");
  btn.disabled = true; note.textContent = "Sending…";
  KTsend("trade", { name: f.n.value, company: f.s.value, email: f.e.value, phone: f.ph.value, city: f.c.value, wants, project: f.p.value })
    .then(() => { f.reset(); note.innerHTML = 'Thank you. Your request has reached the studio; we\'ll reply personally.<br>While we prepare it, <a class="link" href="install.html">the installation guide</a> shows how each artwork is installed.'; })
    .catch(err => { const fld = { email: f.e, phone: f.ph, message: f.p, name: f.n }[err.code]; if (fld) { note.textContent = ""; KTneed(fld, KTcheck.SERVER[err.code]); return; } note.innerHTML = 'Sorry, that didn\'t send. Please try again, or email <a href="mailto:contact@theknottythings.com" style="border-bottom:1px solid">contact@theknottythings.com</a>.'; })
    .finally(() => { btn.disabled = false; });
};
