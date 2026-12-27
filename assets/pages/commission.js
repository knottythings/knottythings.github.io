const q = new URLSearchParams(location.search).get("work");
const opts = KT.works.filter(w => w.form === "Tapestry").map(w => `<label class="opt"><input type="radio" name="work" value="${w.t}"${q === w.id ? " checked" : ""}><span><img src="img/${w.id}-room.jpg" alt="" loading="lazy"><em>${w.t}</em></span></label>`);
// sculptures/installations with a photo get the same image card as the tapestries; the rest stay as dashed name cards
const pictured = ["billow", "meander"];
const sculpt = KT.works.filter(w => w.form !== "Tapestry").map(w => pictured.includes(w.id)
  ? `<label class="opt"><input type="radio" name="work" value="${w.t}"${q === w.id || (q === "sculpture" && w.id === "billow") ? " checked" : ""}><span><img src="img/${w.id}-room.jpg" alt="" loading="lazy"><em>${w.t}</em></span></label>`
  : `<label class="opt bespoke"><input type="radio" name="work" value="${w.t}"${q === w.id || (q === "sculpture" && w.id === "billow") ? " checked" : ""}><span>${w.t}<small class="label" style="margin-top:6px;font-size:9px">${w.form}</small></span></label>`);
document.getElementById("works").innerHTML = `<label class="opt bespoke dream"><input type="radio" name="work" value="Bespoke / not sure yet"><span><i aria-hidden="true"></i>Something bespoke<small class="label" style="margin-top:6px;font-size:9px">Co-create with us</small><small class="ask">Your space, your story.<br>Tell us what you see.</small></span></label>` + sculpt.join("") + opts.join("");

const form = document.getElementById("form"), steps = [...form.querySelectorAll("fieldset")], bars = [...document.querySelectorAll(".prog span")];
const err = document.getElementById("err"), back = document.getElementById("back"), go = document.getElementById("go");
let cur = 0;
function show(n) {
  cur = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); bars.forEach((b, i) => b.classList.toggle("on", i <= n));
  back.style.visibility = n ? "visible" : "hidden"; go.innerHTML = n === steps.length - 1 ? 'Send the brief <span class="arr">→</span>' : 'Continue <span class="arr">→</span>';
  err.textContent = ""; document.querySelectorAll(".need").forEach(x => x.remove()); document.querySelectorAll(".needs").forEach(x => x.classList.remove("needs")); if (n === steps.length - 1) review();
}
const val = n => (form.querySelector(`[name="${n}"]:checked`) || form.elements[n] || {}).value || "";
function review() {
  // For, Space and Work are editable here: each dropdown changes the answer given in the earlier step.
  const e = v => String(v || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const pick = (name, label) => {
    const opts = [...form.querySelectorAll(`input[name="${name}"]`)], now = val(name);
    return `<select data-sync="${name}" aria-label="${label}"><option value=""${now ? "" : " selected"} disabled>Choose…</option>${opts.map(i =>
      `<option value="${e(i.value)}"${i.value === now ? " selected" : ""}>${e(i.value === "Bespoke / not sure yet" ? "Something bespoke" : i.value)}</option>`).join("")}</select>`;
  };
  const where = [val("city"), val("wall_size")].filter(Boolean).join(" · ");
  const rows = [["For", pick("who", "Who the work is for")], ["Space", pick("space", "Where the work will live") + (where ? `<small class="sub">${e(where)}</small>` : "")], ["Work", pick("work", "The work")]];
  if (look.value.trim()) rows.push(["Looking for", e(look.value.trim())]);
  const nl = (val("links").match(/https?:\/\/\S+/gi) || []).length;
  if (nl || shots.length || val("describe").trim()) rows.push(["References", e([nl ? nl + " link" + (nl > 1 ? "s" : "") : "", shots.length ? shots.length + " photo" + (shots.length > 1 ? "s" : "") : "", val("describe").trim() ? "a description" : ""].filter(Boolean).join(" · "))]);
  document.getElementById("review").innerHTML = rows.map(([k, v]) => `<div><span class="label">${k}</span><span>${v}</span></div>`).join("");
}
document.getElementById("review").addEventListener("change", ev => {
  const sel = ev.target.closest("select[data-sync]"); if (!sel) return;
  const r = [...form.querySelectorAll(`input[name="${sel.dataset.sync}"]`)].find(i => i.value === sel.value);
  if (r) r.checked = true;   // set quietly: no jump between steps
  review();
});
// Returns [message, the field to point at]. Only these are required: who, space, name, email,
// and "What are you looking for?" on the Bespoke route. Everything else is optional.
function valid() {
  const q = sel => form.querySelector(sel);
  if (cur === 0 && !val("who")) return ["Choose who the work is for.", q('input[name="who"]')];
  if (cur === 1 && !val("space")) return ["Choose where the work will live.", q('input[name="space"]')];
  if (cur === 2 && bespokeInput.checked && !look.value.trim()) return ["Please tell us what you are looking for.", look];
  if (cur === 3 && !val("who")) return ["Choose who the work is for.", q('#review select[data-sync="who"]')];
  if (cur === 3 && !val("space")) return ["Choose where the work will live.", q('#review select[data-sync="space"]')];
  if (cur === 3) { const nm = form.elements.name, em = form.elements.email;
    const ph = form.elements.phone, ms = form.elements.message; let m;
    if ((m = KTcheck.name(nm.value))) return [m, nm];
    if ((m = KTcheck.email(em.value))) return [m, em];
    if ((m = KTcheck.phone(ph.value))) return [m, ph];
    // One real sentence somewhere in the brief: what they are looking for, a description, or the story of the place.
    const told = [look.value, val("describe"), ms.value].some(x => !KTcheck.sentence(x));
    if (!told) return [KTcheck.sentence(ms.value, "Please tell us about the place in a sentence or two: the room, the light, the people who will live with the artwork."), ms]; }
  return null;
}
// Eased page scroll: slow start, quick middle, gentle arrival. Duration grows a little with distance.
function glide(to, done) {
  const from = scrollY, dist = to - from;
  if (Math.abs(dist) < 4) { done(); return; }
  const dur = Math.min(1500, 900 + Math.abs(dist) * 0.2), t0 = performance.now();
  const ease = t => -(Math.cos(Math.PI * t) - 1) / 2;   // gentle ease-in-out: unhurried start, soft landing
  let stop = false; const halt = () => { stop = true; };
  ["wheel", "touchstart", "keydown"].forEach(ev => addEventListener(ev, halt, { once: true, passive: true }));
  (function step(now) {
    if (stop) { done(); return; }
    const t = Math.min(1, (now - t0) / dur);
    scrollTo({ top: from + dist * ease(t), behavior: "instant" });
    if (t < 1) requestAnimationFrame(step); else { ["wheel", "touchstart", "keydown"].forEach(ev => removeEventListener(ev, halt)); done(); }
  })(t0);
}
// Point at the missing field: scroll to it, put the cursor in it, and say what is needed right underneath.
function needs([msg, el]) {
  err.textContent = "";
  document.querySelectorAll(".need").forEach(n => n.remove()); document.querySelectorAll(".needs").forEach(n => n.classList.remove("needs"));
  if (!el) return;
  const box = el.closest(".f, .lookbox, .opts, #review div") || el;
  const note = document.createElement("p"); note.className = "need"; note.setAttribute("role", "alert"); note.textContent = msg;
  (el.tagName === "TEXTAREA" || el.tagName === "INPUT" && el.type !== "radio" ? el : box).insertAdjacentElement("afterend", note);
  // Glide to the field: starts slowly, gathers speed, then settles on it (our own animation, so a click can't cancel it;
  // the visitor scrolling or touching takes over). The cursor lands in the field when the glide ends.
  const target = el.type === "radio" ? box : el;
  const r = target.getBoundingClientRect();
  const to = Math.max(0, scrollY + r.top - Math.max(120, (innerHeight - r.height) / 2));
  // One thing at a time: glide, then the line and note fade in, then the cursor.
  const arrive = () => { box.classList.add("needs"); note.classList.add("on"); setTimeout(() => el.focus({ preventScroll: true }), 250); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { scrollTo({ top: to, behavior: "instant" }); arrive(); }
  else glide(to, arrive);
  const clear = () => { note.remove(); box.classList.remove("needs"); err.textContent = ""; };
  el.addEventListener(el.tagName === "SELECT" || el.type === "radio" ? "change" : "input", clear, { once: true });
  if (el.type === "radio") form.querySelectorAll(`input[name="${el.name}"]`).forEach(r => r.addEventListener("change", clear, { once: true }));
}
form.addEventListener("change", () => { err.textContent = ""; });
form.onsubmit = e => {
  e.preventDefault(); const m = valid(); if (m) { needs(m); return; }
  if (cur < steps.length - 1) { show(cur + 1); scrollTo({ top: 0, behavior: "smooth" }); return; }
  if (form.elements.website.value) return;
  const data = { who: val("who"), space: val("space"), city: val("city"), wall_size: val("wall_size"), artwork: val("work") || "Bespoke / not sure yet",
    name: val("name"), email: val("email"), phone: val("phone"), timeline: val("timeline"), links: val("links"), ...photoFields(), message: [look.value.trim() ? "Looking for: " + look.value.trim() : "", val("describe").trim() ? "Described: " + val("describe").trim() : "", val("message")].filter(Boolean).join("\n\n") };
  go.disabled = true; go.innerHTML = 'Sending…';
  KTsend("commission", data).then(() => {
    form.hidden = true; document.querySelector(".prog").hidden = true; thanks(); document.getElementById("done").classList.add("on"); setTimeout(() => document.getElementById("done").scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }).catch(fail => {
    go.disabled = false; go.innerHTML = 'Send the brief <span class="arr">→</span>';
    const fld = { email: form.elements.email, phone: form.elements.phone, message: form.elements.message, name: form.elements.name }[fail.code];
    if (fld) { needs([KTcheck.SERVER[fail.code], fld]); return; }
    err.innerHTML = 'Sorry, the brief didn\'t send. Please try again, or email <a href="mailto:contact@theknottythings.com" style="border-bottom:1px solid">contact@theknottythings.com</a>.';
  });
};
back.onclick = () => show(Math.max(0, cur - 1));

// "Something bespoke" opens a box in step 3 to write what they are looking for, then Continue leads to the details.
// Picking an artwork goes straight to the details form.
const look = form.elements.looking_for, lookbox = document.getElementById("lookbox");
const bespokeInput = form.querySelector('input[name="work"][value="Bespoke / not sure yet"]');
form.querySelectorAll('input[name="work"]').forEach(i => i.addEventListener("click", () => {
  if (i === bespokeInput) {
    lookbox.hidden = false; lookbox.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => look.focus({ preventScroll: true }), 400);
  } else {
    lookbox.hidden = true; show(steps.length - 1);
    document.querySelector(".main").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => form.elements.name.focus({ preventScroll: true }), 400);
  }
}));
// ── Match their words to the collection. Uses only what the site already says about each work
// (name, form, colour, size, materials, meaning, story, inspiration). Every match shows why.
const STOP = new Set("a an and the of to in for on with without from into at by or but our my we you your i me it its is are be was were this that these those there here some any very really just also more most less much many have has had want wants wanted would like looking look need needs something piece pieces artwork artworks art work works wall walls room rooms space spaces home house place office please thank thanks kind kinds sort maybe perhaps around about feel feeling made make making macrame knotty things tapestry tapestries inspire inspired inspiration love loved tone tones style colour colours color colors large big huge small compact tall wide".split(" "));
const stem = w => w.length < 5 ? w.replace(/s$/, "") : w.replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "");
const plain = t => (t.toLowerCase().match(/[a-z]+/g) || []).filter(w => w.length > 2 && !STOP.has(w));
const words = t => plain(t).map(stem);
// everyday words → the words the collection itself uses
const SYN = {
  colour: { red:"oxblood red terra", maroon:"oxblood", burgundy:"oxblood", wine:"oxblood", crimson:"oxblood red", green:"green sage jade", olive:"sage green", sage:"sage", emerald:"jade green", gold:"gold", golden:"gold", yellow:"gold", mustard:"gold", grey:"grey silver charcoal", gray:"grey silver charcoal", silver:"silver", charcoal:"charcoal", black:"charcoal", white:"ivory", cream:"ivory", ivory:"ivory", offwhite:"ivory", beige:"beige", natural:"natural beige", neutral:"natural beige ivory", tan:"tan", brown:"tan earthy", earthy:"earthy terra", nude:"beige", pink:"fuchsia", fuchsia:"fuchsia", magenta:"fuchsia", terracotta:"terra", rust:"terra", orange:"terra", metal:"metal", metallic:"metal silver gold" },
  idea: { ceiling:"ceiling suspended installation", suspended:"suspended ceiling", hanging:"suspended", installation:"installation", lobby:"installation", atrium:"ceiling installation", sculpture:"sculpture", sculptural:"sculpture", calm:"serenity peace stillness", peaceful:"peace serenity stillness", serene:"serenity", zen:"zen", meditative:"meditative meditation", quiet:"stillness", nature:"nature", natural:"nature", flower:"lotus jasmine", floral:"lotus jasmine", sea:"coral reef", ocean:"coral reef", water:"river ripple coral", wave:"wave ripple", waves:"wave ripple", river:"river reed", moon:"moon lune", geometric:"geometry geometric", geometry:"geometry", lines:"line lines", architecture:"architectural", window:"window jharokha", egypt:"hieroglyph egyptian", egyptian:"hieroglyph egyptian", hieroglyph:"hieroglyph", indian:"india", japanese:"japanese zen" }
};
// specific themes count as much as a colour
const STRONG = new Set("ceiling suspended installation atrium sculpture sculptural sea ocean moon window egypt egyptian hieroglyph japanese zen flower floral".split(" "));
const pool = KT.works.map(w => {
  const text = [w.t, w.form, w.c, (w.def || []).join(" "), w.lede || "", (w.s || []).join(" "), (w.insp || "").replace(/-/g, " "), (KT.materials || {})[w.id] || ""].join(" ");
  return { w, bag: new Set(words(text)), title: new Set(words(w.t)) };
});
const ft = n => (n % 1 ? n.toFixed(1) : n) + " ft";
function matchWorks(text) {
  const raw = (text.toLowerCase().match(/[a-z]+/g) || []);
  const said = new Map(plain(text).map(w => [stem(w), w])); const mine = [...said.keys()];
  const num = text.match(/(\d+(?:\.\d+)?)\s*(?:ft|feet|foot|')/i);
  const big = /\b(large|big|huge|grand|statement|tall|double.height|massive)\b/i.test(text), small = /\b(small|compact|little|petite)\b/i.test(text);
  const wide = /\b(wide|horizontal|landscape|long|sofa|bed|console|headboard)\b/i.test(text), tall = /\b(tall|vertical|portrait|narrow|column|stair)\b/i.test(text);
  return pool.map(({ w, bag, title }) => {
    let score = 0; const why = [];
    for (const m of mine) {
      if (title.has(m)) { score += 6; why.push(w.t); continue; }
      const o = said.get(m), syn = SYN.colour[o] || SYN.idea[o] || SYN.colour[m] || SYN.idea[m];
      if (syn) { const hit = syn.split(" ").map(stem).find(x => bag.has(x)); if (hit) { score += (SYN.colour[o] || SYN.colour[m] || STRONG.has(o)) ? 3 : 2; why.push(o); continue; } }
      if (bag.has(m)) { score += 1; why.push(o); }
    }
    if (w.form === "Tapestry") {
      const area = w.w * w.h;
      if (num) { const n = +num[1]; if (Math.abs(Math.max(w.w, w.h) - n) <= 1.5) { score += 2; why.push(`${ft(w.w)} × ${ft(w.h)}`); } }
      if (big && area >= 30) { score += 1; why.push("large scale"); }
      if (small && area < 20) { score += 1; why.push("compact"); }
      if (wide && w.w > w.h) { score += 1; why.push("landscape"); }
      if (tall && w.h > w.w) { score += 1; why.push("portrait"); }
    }
    return { w, score, why: [...new Set(why)].slice(0, 4) };
  }).filter(r => r.score >= 2 && r.why.length).sort((a, b) => b.score - a.score).slice(0, 3);
}
const matchBox = document.getElementById("match"); let mt;
look.addEventListener("input", () => { clearTimeout(mt); mt = setTimeout(() => {
  const t = look.value.trim();
  if (words(t).length < 2) { matchBox.innerHTML = ""; return; }
  const found = matchWorks(t);
  matchBox.innerHTML = found.length
    ? `<p class="mh">From the collection, closest to your words. Choose one to start from it, or carry on and we'll create something new.</p><div class="mc">${found.map(r => `<button type="button" data-v="${r.w.t}"><img src="img/${r.w.id}-room.jpg" alt="${r.w.t}" loading="lazy"><b>${r.w.t}</b><small>Because: ${r.why.join(" · ")}</small></button>`).join("")}</div>`
    : `<p class="mh">Nothing in the collection matches these words yet. That's fine: continue, and your brief goes straight to the studio at contact@theknottythings.com, and the design team will begin something made for you.</p>`;
}, 350); });
matchBox.addEventListener("click", e => { const b = e.target.closest("button[data-v]"); if (!b) return;
  const r = [...form.querySelectorAll('input[name="work"]')].find(i => i.value === b.dataset.v); if (r) { r.checked = true; r.click(); } });
// ── References: links and up to 3 photos. Photos are resized in the browser (longest side 1600 px, JPEG)
// so a phone photo goes up at a few hundred KB. They are sent with the form and saved privately by the studio.
const refs = document.getElementById("refs"), picsEl = document.getElementById("pics"), picin = document.getElementById("picin"),
      addpic = document.getElementById("addpic"), picerr = document.getElementById("picerr");
let shots = [];
// The references box lives only in the Bespoke route (inside "What are you looking for?"); a collection pick goes straight to the details.
function drawPics() {
  picsEl.innerHTML = shots.map((d, i) => `<figure><img src="${d}" alt="Your photo ${i + 1}"><button type="button" data-i="${i}" aria-label="Remove photo ${i + 1}">×</button></figure>`).join("");
  addpic.classList.toggle("full", shots.length >= 3); picin.disabled = shots.length >= 3;
}
picsEl.onclick = e => { const b = e.target.closest("button[data-i]"); if (b) { shots.splice(+b.dataset.i, 1); drawPics(); } };
function shrink(file) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement("canvas");
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      ok(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); bad(); };
    img.src = url;
  });
}
picin.onchange = async () => {
  picerr.textContent = "";
  const files = [...picin.files]; picin.value = "";
  for (const f of files) {
    if (shots.length >= 3) { picerr.textContent = "Up to 3 photos, please."; break; }
    if (!/^image\//.test(f.type) && !/\.(heic|heif)$/i.test(f.name)) { picerr.textContent = "Please choose a photo (JPEG, PNG or WebP)."; continue; }
    try { shots.push(await shrink(f)); } catch { picerr.textContent = "That photo couldn't be read. Try a JPEG or PNG."; }
  }
  drawPics();
};
const photoFields = () => Object.fromEntries(shots.map((d, i) => ["photo" + (i + 1), d]));
// ── Recognition: honest, specific affirmation of the visitor's eye. No numbers, no pressure: their own words, reflected back.
const affirm = document.getElementById("affirm"), affirm2 = document.getElementById("affirm2");
const say = (el, t) => { if (el.textContent === t) return; el.classList.remove("on"); el.textContent = t; if (t) requestAnimationFrame(() => el.classList.add("on")); };
look.addEventListener("input", () => { clearTimeout(look._a); look._a = setTimeout(() => {
  const t = look.value.trim(), n = (t.match(/\S+/g) || []).length;
  document.getElementById("nudge").classList.toggle("gone", n >= 6);
  if (n < 6) { say(affirm, ""); return; }
  const keys = [...new Set(plain(t).filter(w => SYN.colour[w] || SYN.idea[w]))].slice(0, 3);
  const echo = keys.length ? keys.map((w, i) => i ? w : w[0].toUpperCase() + w.slice(1)).join(", ") + ". " : "";
  say(affirm, echo + "You already see the feeling you want. Very few people can look at a space and see what it could become. You do.");
}, 700); });
function refAffirm() {
  const hasLink = /https?:\/\/\S+/i.test(val("links")), d = (val("describe").match(/\S+/g) || []).length;
  say(affirm2, shots.length || hasLink ? "Good eye. This tells us more than a page of words."
    : d >= 6 ? "Beautifully put. That is how every piece we make begins: with someone who notices." : "");
}
["links", "describe"].forEach(n => form.elements[n].addEventListener("input", () => { clearTimeout(refAffirm._t); refAffirm._t = setTimeout(refAffirm, 600); }));
new MutationObserver(refAffirm).observe(picsEl, { childList: true });
function thanks() {
  const h = document.getElementById("doneh"), p = document.getElementById("donep"), w = val("work");
  if (!w || w === "Bespoke / not sure yet") {
    h.innerHTML = "Your idea is on the studio table.<br><em>And it is yours alone.</em>";
    p.textContent = "What you described doesn't exist anywhere yet, and that is exactly why it is worth making. It takes a rare eye to see a space this way, through design, art, craft and tradition, whether or not anyone has told you so. A member of the studio will read your brief personally and write back to you.";
  } else {
    const esc = w.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    h.innerHTML = `${esc}, for your space.<br><em>A rare choice.</em>`;
    p.textContent = "Few people choose a piece the way you just did: for what it says about how they see the world. It takes an eye for craft and tradition, and you have it. Your brief has reached the studio, and a member of the team will reply to you personally.";
  }
}
show(0);
