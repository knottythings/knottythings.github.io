// Builds the parts of the site that search engines need to read without running scripts.
// Run after changing assets/data.js, the menu or the footer:  node tools/build-pages.mjs
// It rewrites the marked blocks (<!--kt:...-->) in each page, one page per artwork in works/, and sitemap.xml.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const at = p => path.join(root, p);
const read = p => fs.readFileSync(at(p), "utf8");
const write = (p, s) => { if (!fs.existsSync(at(p)) || read(p) !== s) fs.writeFileSync(at(p), s); };
const SITE = "https://www.theknottythings.com";

const box = { window: {} };
vm.runInNewContext(read("assets/data.js"), box);
const KT = box.window.KT;
const tapestries = KT.works.filter(w => w.form === "Tapestry"), pieces = KT.works.filter(w => w.form !== "Tapestry");
const ft = n => (n % 1 ? n : n.toFixed(0)) + " ft";
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const esc = s => String(s).replace(/&(?!\w+;)/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const low = s => s.charAt(0).toLowerCase() + s.slice(1);

/* Titles and descriptions, as shown on Google. The home page title is left as it is: it already ranks first. */
const pages = {
  "index.html": { url: "/", img: "hands.jpg", alt: "An artisan's hands working a knot of ivory cord with a brass tool" },
  "collection.html": { title: "The Collection: Macramé Tapestries & Wall Art — Knotty Things", desc: "Sixteen handmade macramé tapestries and large wall hangings, plus sculpture and suspended installations, by Knotty Things, a fibre art studio in Hyderabad, India. Made to commission in your size and palette.", img: "komyo-room.jpg", alt: "Kōmyō, an ivory and gold macramé tapestry above a low credenza" },
  "installations.html": { title: "Macramé Sculpture & Suspended Installations — Knotty Things", desc: "Billow and Meander: macramé sculpture on stainless steel, and hanging ceiling installations at architectural scale for lobbies, atriums and large interiors.", img: "meander-room.jpg", alt: "Meander, a macramé installation suspended across the ceiling of a hotel lobby" },
  "atelier.html": { title: "Atelier: Our Founders and Master Craftsman — Knotty Things", desc: "Meet founders Megha Awasthy and Prabhat Kumar, master craftsman Raja Ram Pradhan, and the process behind every Knotty Things macramé artwork.", img: "founders.jpg", alt: "Megha Awasthy and Prabhat Kumar, founders of Knotty Things" },
  "journal.html": { title: "Journal: Exhibitions, New Work and Recognition — Knotty Things", desc: "Exhibitions, new work, recognition and stories of the artisans, from the Knotty Things fiber art studio.", img: "journal-bharat-tex-2026.jpg", alt: "Knotty Things at Bharat Tex 2026" },
  "trade.html": { title: "Macramé Art for Architects & Interior Designers — Knotty Things", desc: "For architects, interior designers and art consultants: specifications, bespoke sizing and project support for handmade macramé, fibre and textile art, from Knotty Things.", img: "meander-room.jpg", alt: "Meander, a macramé installation suspended across the ceiling of a hotel lobby" },
  "commission.html": { title: "Commission Macramé Art for Hotels, Offices & Homes — Knotty Things", desc: "Begin a commission with Knotty Things: handmade macramé tapestries, sculpture and installations for a hotel, workplace or private residence.", img: "billow-room.jpg", alt: "Billow, a macramé sculpture hung above a wooden credenza" },
  "contact.html": { title: "Contact the Studio in Hyderabad — Knotty Things", desc: "Write to or call Knotty Things, a fiber art studio in Hyderabad, India: questions, collaborations, press and studio visits.", img: "hands.jpg", alt: "An artisan's hands working a knot of ivory cord with a brass tool" },
  "install.html": { title: "How to Install Your Macramé Artwork — Knotty Things", img: "komyo-room.jpg", alt: "Kōmyō, an ivory and gold macramé tapestry above a low credenza" },
  "privacy.html": { img: "hands.jpg", alt: "An artisan's hands working a knot of ivory cord with a brass tool" },
};
const others = ["404.html", "system.html"];   // menu and footer only: these stay out of Google

/* Pages for a kind of space, and a guide to the craft. Text lives in tools/spaces.json. */
const spaces = JSON.parse(read("tools/spaces.json"));

/* What each artwork draws on, in the words people search with */
const theme = { ascend: "Lotus-Inspired", swarm: "Dragonfly-Inspired", okha: "Jharokha-Inspired", reef: "Coral Reef-Inspired", komyo: "Zen Garden-Inspired", "dripping-gold": "Gold & River Reed", sargasso: "River Reed", haulm: "River Reed", lune: "Moon Phase-Inspired", thoth: "Egyptian-Inspired" };

/* Facts about the studio, for Google. Each one is also stated on the site. */
const ORG = { "@id": SITE + "/#studio" };
const org = {
  "@type": "Organization", ...ORG, name: "Knotty Things", alternateName: "The Knotty Things", url: SITE + "/",
  logo: SITE + "/img/logo-square.png", image: SITE + "/img/hands.jpg",
  description: "Luxury fiber art studio in Hyderabad, India, creating large-scale handmade macramé tapestries, sculpture and suspended installations.",
  email: "contact@theknottythings.com", telephone: "+91 97170 40077",
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  knowsAbout: ["Macramé", "Fibre art", "Textile art", "Tapestry", "Soft sculpture", "Suspended art installations"],
  founder: [{ "@type": "Person", name: "Megha Awasthy" }, { "@type": "Person", name: "Prabhat Kumar" }],
  sameAs: ["https://www.instagram.com/the.knotty.things", "https://www.architecturaldigest.in/adpro/directory/profile/knotty-things/"],
};
const site = { "@type": "WebSite", "@id": SITE + "/#website", name: "Knotty Things", alternateName: ["The Knotty Things", "KnottyThings"], url: SITE + "/", publisher: ORG, inLanguage: "en" };
const crumbs = list => ({ "@type": "BreadcrumbList", itemListElement: list.map(([name, url], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + url })) });
const size = n => ({ "@type": "QuantitativeValue", value: n, unitCode: "FOT", unitText: "ft" });
const art = (w, url, desc) => ({
  "@type": "VisualArtwork", "@id": SITE + url + (url.includes("#") ? "" : "#artwork"), name: w.t, ...(plain(w.t) !== w.t ? { alternateName: plain(w.t) } : {}), url: SITE + url,
  image: SITE + `/img/${w.id}-room.jpg`, description: desc, artform: w.form === "Tapestry" ? "Macramé tapestry" : `Macramé ${w.form.toLowerCase()}`,
  ...(KT.materials[w.id] ? { artMedium: KT.materials[w.id] } : {}), ...(w.w ? { width: size(w.w), height: size(w.h) } : {}), creator: ORG,
});

/* Page parts */
const block = (html, name, body) => {
  const a = `<!--kt:${name}-->`, b = `<!--/kt:${name}-->`, i = html.indexOf(a), j = html.indexOf(b);
  if (i < 0 || j < 0) throw new Error(`Marker ${name} is missing`);
  return html.slice(0, i + a.length) + body + html.slice(j);
};
const ensure = (html, name, place) => html.includes(`<!--kt:${name}-->`) ? html : place(html, `<!--kt:${name}--><!--/kt:${name}-->`);
const links = [["collection.html","Collection","collection"],["installations.html","Sculpture","installations"],["atelier.html","Atelier","atelier"],["journal.html","Journal","journal"],["trade.html","Trade","trade"]];
const header = (page, light) => `<header class="hdr${light ? " light" : ""}"><div class="in">
    <a href="/" class="logo" aria-label="Knotty Things home"></a>
    <nav aria-label="Primary">${links.map(([h,t,k])=>`<a href="/${h}"${k===page?' aria-current="page"':""}>${t}</a>`).join("")}</nav>
    <a class="cta" href="/commission.html">Commission</a>
    <button class="burger" aria-expanded="false" aria-controls="drawer">Menu</button></div></header>`;
const footer = () => `<footer class="ftr"><div class="wrap">
    <a href="/" class="logo" aria-label="Knotty Things home"></a>
    <p class="big">Every knot,<br><em>a decision made by hand.</em></p>
    <div class="cols">
      <div><h4>Studio</h4><span>Luxuriously Artisanal. Radically Human.</span><span class="muted" style="color:rgba(243,238,230,.5)">Hyderabad · Handmade in India</span></div>
      <div><h4>Explore</h4>${links.map(([h,t])=>`<a href="/${h}">${t}</a>`).join("")}${spaces.map(p => `<a href="/${p.file}">${p.nav}</a>`).join("")}</div>
      <div><h4>Contact</h4><a href="/contact.html">Write to us</a><a href="/install.html">Installation guide</a><a href="mailto:contact@theknottythings.com">contact@theknottythings.com</a><a href="tel:+919717040077">+91 97170 40077</a><a href="tel:+919717844077">+91 97178 44077</a></div>
      <div><h4>Follow</h4><a href="https://www.instagram.com/the.knotty.things" target="_blank" rel="noopener">Instagram</a><a href="/commission.html">Begin a commission</a><a href="/system.html">Design system</a></div>
    </div>
    <div class="base"><span class="credits"><img class="adpro" src="/img/ad-pro-2027-white.png" alt="AD PRO Directory, Featured Brand 2027" width="56" height="56" loading="lazy"><span>© <span data-year>2026</span> Knotty Things. All rights reserved.</span></span><span><a href="/privacy.html">Privacy</a> · <a href="/system.html">Design system</a> · <a href="https://in.linkedin.com/in/pankaj4927" target="_blank" rel="noopener">Website designed by Pankaj Rathoure</a></span></div></div></footer>
<div class="drawer" id="drawer">${links.map(([h,t])=>`<a href="/${h}">${t}</a>`).join("") + `<a href="/commission.html">Commission</a><a href="/contact.html">Contact</a><span class="label">contact@theknottythings.com</span>`}</div>`;
const head = ({ url, title, desc, img, alt, type = "website" }, ld) => {
  const [W, H] = jpeg(at("img/" + img)), u = SITE + url;
  return `
<link rel="canonical" href="${u}">
<meta property="og:site_name" content="Knotty Things">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${u}">
<meta property="og:image" content="${SITE}/img/${img}">
<meta property="og:image:width" content="${W}">
<meta property="og:image:height" content="${H}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="author" content="Website designed by Pankaj Rathoure">
<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": ld }).replace(/</g, "\\u003c")}</script>
`;
};
function jpeg(file) {   // width and height from the JPEG header
  const b = fs.readFileSync(file);
  for (let i = 2; i < b.length;) {
    if (b[i] !== 0xff) throw new Error("Not a JPEG: " + file);
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error("No size in " + file);
}
function chrome(html) {
  const page = (html.match(/<body[^>]*data-page="([^"]*)"/) || [])[1] || "", light = /<body[^>]*data-header="light"/.test(html);
  html = ensure(html, "header", (h, m) => h.replace(/<body[^>]*>/, x => `${x}\n${m}`));
  html = ensure(html, "footer", (h, m) => h.replace(/<script src="\/?assets\/data\.js/, x => `${m}\n${x}`));
  return block(block(html, "header", header(page, light)), "footer", footer());
}

/* Lists that used to be drawn by script */
const lists = {
  "index.html": { rail: tapestries.map(w => `<a href="/works/${w.id}.html"><div class="im"><img src="/img/${w.id}-room.jpg" alt="${w.t} installed" loading="lazy"></div><div class="meta"><b>${w.t}</b><span>${ft(w.w)} × ${ft(w.h)}</span></div></a>`).join("\n") },
  "collection.html": {
    count: `${KT.works.length} artworks`,
    grid: KT.works.map(w => w.form === "Tapestry"
      ? `<a class="card" data-form="${w.form}" data-palette="${esc(w.c)}" href="/works/${w.id}.html"><div class="im"><img src="/img/${w.id}-room.jpg" alt="${w.t} installed in a room" loading="lazy"><img class="d" src="/img/${w.id}-detail.jpg" alt="" loading="lazy"></div><div class="row"><h2>${w.t}</h2><span class="dims">${ft(w.w)} × ${ft(w.h)}</span></div><p class="def">${w.def[0]}</p></a>`
      : `<a class="card" data-form="${w.form}" data-palette="${esc(w.c)}" href="/installations.html#${w.id}"><div class="im"><img src="/img/${w.id}-room.jpg" alt="${w.t}, ${w.form.toLowerCase()} by Knotty Things" loading="lazy"></div><div class="row"><h2>${w.t}</h2><span class="dims">${w.form}</span></div><p class="def">${w.def[0]}</p></a>`).join("\n"),
  },
  "trade.html": { rows: tapestries.map(w => { const a = w.w * w.h; return `<tr><td><a href="/works/${w.id}.html">${w.t}</a></td><td class="n">${ft(w.w)}</td><td class="n">${ft(w.h)}</td><td class="n">${a % 1 ? a.toFixed(2) : a} sq ft</td><td><span class="sw" style="background:${w.tone}"></span>${w.c}</td><td class="n">${w.w > w.h ? "Landscape" : "Portrait"}</td></tr>`; }).join("\n") },
  "journal.html": { feed: KT.journal.map((j, i) => { j = { ...j, rank: i + 1 }; return `<section class="month" data-tag="${j.tag}"><h2 class="num">${String(j.rank).padStart(2, "0")}</h2><div class="posts">
      <article class="post">
        <div class="im"><img src="/img/${j.img}.jpg" alt="${j.t}" loading="lazy"></div>
        <div><div class="meta label"><span>${j.tag}</span><span class="num">${fmt(j.d)}</span></div><h3>${j.t}</h3><p>${j.x}</p>
        <a class="src link" href="${j.ig}" target="_blank" rel="noopener">On Instagram <span data-icon="ext"></span></a></div>
      </article></div></section>`; }).join("\n") },
  "installations.html": { pieces: pieces.map(w => `<article class="piece" id="${w.id}">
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
</article>`).join("\n") },
};
function fmt(d) { return new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }

for (const [file, p] of Object.entries(pages)) {
  let h = read(file);
  if (p.title) h = h.replace(/<title>.*?<\/title>/, () => `<title>${esc(p.title)}</title>`);
  if (p.desc) h = h.replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(p.desc)}">`);
  const title = h.match(/<title>(.*?)<\/title>/)[1], desc = h.match(/<meta name="description" content="([^"]*)">/)[1];
  p.url ||= "/" + file;
  h = ensure(h, "head", (x, m) => x.replace(/<meta name="description"[^>]*>/, y => `${y}\n${m}`));
  const ld = file === "index.html" ? [org, site] : [crumbs([["Home", "/"], [title.split(" — ")[0].replace(/&amp;/g, "&"), p.url]])];
  if (file === "installations.html") ld.push(...pieces.map(w => art(w, "/installations.html#" + w.id, w.lede)));
  h = block(h, "head", head({ ...p, title, desc }, ld));
  for (const [name, body] of Object.entries(lists[file] || {})) h = block(h, name, body);
  write(file, chrome(h));
}
for (const f of others) write(f, chrome(read(f)));

/* One page per artwork */
const shell = read("tools/work-template.html");
fs.mkdirSync(at("works"), { recursive: true });
for (const f of fs.readdirSync(at("works"))) if (!tapestries.some(w => w.id + ".html" === f)) fs.unlinkSync(at("works/" + f));
tapestries.forEach((w, i) => {
  const prev = tapestries[(i - 1 + tapestries.length) % tapestries.length], next = tapestries[(i + 1) % tapestries.length], area = w.w * w.h;
  const closeups = Array.from({ length: w.more || 0 }, (_, j) => [`detail-${j + 2}`, "Close-up"]);
  const shots = [["room", "In situ"]]
    .concat(w.detailLast ? closeups.concat([["detail", "Detail"]]) : [["detail", "Detail"]].concat(closeups))
    .concat(w.insp ? [["insp", "Inspiration"]] : []);
  (w.lead || []).forEach((k, n) => { const i = shots.findIndex(([x]) => x === k); if (i > 0) shots.splice(1 + n, 0, shots.splice(i, 1)[0]); });
  const src = k => k === "insp" ? `/img/${w.insp}.jpg` : `/img/${w.id}-${k}.jpg`;
  const altFor = (k, l) => k === "room" ? `${w.t} installed in a room` : k === "insp" ? `Inspiration for ${w.t}` : `${l} of ${w.t}: the knotting and cord`;
  const capFor = j => shots.length > 3 ? `${shots[j][1]} · ${j + 1} / ${shots.length}` : shots[j][1];
  const body = `<section class="top" data-hero>
  <div class="stage${shots.length > 5 ? " many" : ""}">
    <img id="main" class="insitu" src="${src("room")}" alt="${w.t}, a handmade macramé wall hanging in ${esc(low(w.c))}, installed in a room">
    <div class="thumbs" role="group" aria-label="Views">${shots.map(([k, l], j) => `<button aria-pressed="${!j}" data-k="${k}" aria-label="${l}"><img src="${src(k)}" alt=""></button>`).join("")}</div>
    <span class="cap label" id="cap">${capFor(0)}</span>
  </div>
  <div class="body">
    <a class="back label" id="back" href="/collection.html"><span data-icon="back"></span> <span id="backT">Back to the collection</span></a>
    <nav class="crumbs label" aria-label="Breadcrumb"><a href="/collection.html">Collection</a><span class="tag" style="margin-left:22px">No. ${String(i + 1).padStart(2, "0")}</span></nav>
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
    <div class="actions"><a class="btn" href="/commission.html?work=${w.id}">Enquire about ${w.t} <span class="arr">→</span></a><a class="btn ghost" href="/trade.html#pack">Request spec sheet</a></div>
  </div>
</section>

${w.insp ? `<section class="sec"><div class="wrap insp">
  <div class="img-rv"><img src="/img/${w.insp}.jpg" alt="Inspiration for ${w.t}" loading="lazy"></div>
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
      <p style="font-size:16px;margin:0"><a class="link" href="/install.html?w=${w.id}">Installing ${w.t}</a></p>
    </div>
  </div>
</div></section>

<div class="knot-rule"></div>
<section><div class="wrap next">
  <a href="/works/${prev.id}.html"><span class="label">Previous</span><b>${prev.t}</b></a>
  <a href="/works/${next.id}.html"><span class="label">Next</span><b>${next.t}</b></a>
</div></section>`;
  const url = `/works/${w.id}.html`, title = `${w.t}, ${theme[w.id] || "Handmade"} Macramé Tapestry — Knotty Things`;
  const desc = `${w.t}, a handmade macramé tapestry and fibre art wall hanging by Knotty Things, ${ft(w.w)} wide × ${ft(w.h)} high, in ${low(w.c)}. ${w.lede} Made to commission in India, in your size and palette.`;
  const meta = head({ url, title, desc, img: `${w.id}-room.jpg`, alt: `${w.t} installed in a room` }, [art(w, url, desc), crumbs([["Home", "/"], ["Collection", "/collection.html"], [w.t, url]])]);
  write(`works/${w.id}.html`, chrome(shell.replace("{{title}}", () => esc(title)).replace("{{desc}}", () => esc(desc)).replace("{{id}}", w.id).replace("{{head}}", () => meta).replace("{{body}}", () => body)));
});

/* Space pages */
const card = w => `<a class="card" href="${w.form === "Tapestry" ? `/works/${w.id}.html` : `/installations.html#${w.id}`}"><div class="im"><img src="/img/${w.id}-room.jpg" alt="${w.t}, handmade macramé ${w.form.toLowerCase()} by Knotty Things" loading="lazy"></div><div class="row"><h3>${w.t}</h3><span class="dims">${w.w ? `${ft(w.w)} × ${ft(w.h)}` : w.form}</span></div></a>`;
const spaceShell = read("tools/space-template.html");
for (const p of spaces) {
  const url = "/" + p.file, title = `${p.title} — Knotty Things`, picks = p.works.map(id => KT.works.find(w => w.id === id));
  const body = `<header class="phero"><div class="wrap"><span class="label">${p.label}</span><h1>${p.h1}</h1><p>${p.intro}</p></div></header>
<section class="sec" style="padding-top:0"><div class="wrap"><figure class="wide img-rv"><img src="/img/${p.img}" alt="${esc(p.alt)}"></figure>${p.caption ? `<p class="capt">${p.caption}</p>` : ""}</div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><h2 class="rv">${p.h2}</h2><p class="rv">${p.h2text}</p></div>
<div class="pts corded">${p.points.map(([l, h, t]) => `<div class="rv"><span class="label">${l}</span><h3>${h}</h3><p>${t}</p></div>`).join("")}</div></div></section>
<section class="sec dark"><div class="wrap"><div class="sec-head"><h2 class="rv">${p.worksTitle}</h2><p class="rv">${p.worksText}</p></div><div class="picks">${picks.map(card).join("")}</div></div></section>
<section class="sec"><div class="wrap qa"><h2 class="rv">Questions,<br><em>answered.</em></h2><div>${p.faq.map(([q, a]) => `<div class="rv"><h3>${q}</h3><p>${a}</p></div>`).join("")}</div></div></section>
<section class="cta-band"><div class="wrap"><h2 class="rv">Begin a<br><em>commission.</em></h2><div class="rv"><p>${p.cta}</p><a class="btn ghost" href="/commission.html">Start the conversation <span class="arr">→</span></a></div></div></section>`;
  const meta = head({ url, title, desc: p.desc, img: p.img, alt: p.alt }, [crumbs([["Home", "/"], [p.title, url]])]);
  write(p.file, chrome(spaceShell.replace("{{title}}", () => esc(title)).replace("{{desc}}", () => esc(p.desc)).replace("{{head}}", () => meta).replace("{{body}}", () => body)));
}

const urls = [...Object.values(pages).map(p => [p.url, []]), ...spaces.map(p => ["/" + p.file, [`/img/${p.img}`]]), ...tapestries.map(w => [`/works/${w.id}.html`, [`/img/${w.id}-room.jpg`, `/img/${w.id}-detail.jpg`]])];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map(([u, im]) => `<url><loc>${SITE}${u}</loc>${im.map(x => `<image:image><image:loc>${SITE}${x}</image:loc></image:image>`).join("")}</url>`).join("\n")}
</urlset>
`);
write("robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Built ${Object.keys(pages).length + others.length} pages, ${tapestries.length} artwork pages and the sitemap.`);
