document.getElementById("f").onsubmit = e => {
  e.preventDefault(); const f = e.target, note = document.getElementById("note"), btn = f.querySelector('button[type="submit"]');
  note.textContent = "";
  for (const [el, msg] of [[f.n, KTcheck.name(f.n.value)], [f.e, KTcheck.email(f.e.value)], [f.ph, KTcheck.phone(f.ph.value)], [f.m, KTcheck.sentence(f.m.value, "Please tell us, in a sentence or two, how we can help.")]]) if (msg) { KTneed(el, msg); return; }
  if (f.elements.website.value) return;
  btn.disabled = true; note.textContent = "Sending…";
  KTsend("contact", { name: f.n.value, email: f.e.value, phone: f.ph.value, city: f.c.value, message: f.m.value })
    .then(() => { f.reset(); note.textContent = "Thank you. Your message has reached the studio; we'll reply personally."; })
    .catch(err => { const fld = { email: f.e, phone: f.ph, message: f.m, name: f.n }[err.code]; if (fld) { note.textContent = ""; KTneed(fld, KTcheck.SERVER[err.code]); return; } note.innerHTML = 'Sorry, that didn\'t send. Please try again, or email <a href="mailto:contact@theknottythings.com" style="border-bottom:1px solid">contact@theknottythings.com</a>.'; })
    .finally(() => { btn.disabled = false; });
};
