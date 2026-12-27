/* Looping carousels on phones & tablets (the three pillars, and Seen at): [clones][originals][clones] so they loop in both directions without a visible jump. */
// "Now on view" marks an exhibition while it is running, and disappears by itself after its last day.
document.querySelectorAll(".mark[data-until]").forEach(m => {
  const end = new Date(m.dataset.until + "T23:59:59+05:30");
  if (Date.now() <= end) m.insertAdjacentHTML("afterbegin", '<span class="now">Now on view</span><br>');
});
function loopCarousel(box) {
  if (!box) return; const mq = matchMedia("(max-width:960px)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const originals = [...box.children], n = originals.length;
  let dots, timer, idle = 0, settle;
  const w = () => box.children[1].offsetLeft - box.children[0].offsetLeft;
  const index = () => Math.round(box.scrollLeft / w());
  const jump = i => { box.style.scrollSnapType = "none"; box.scrollLeft = i * w(); box.style.scrollSnapType = ""; };
  const mark = () => { const k = ((index() % n) + n) % n; dots.querySelectorAll("button").forEach((d, j) => d.setAttribute("aria-current", j === k)); };
  function normalise() { const i = index(); if (i < n) jump(i + n); else if (i >= 2 * n) jump(i - n); mark(); }
  function onScroll() { clearTimeout(settle); settle = setTimeout(normalise, 140); }
  function tick() { if (document.hidden || Date.now() < idle) return; box.scrollTo({ left: (index() + 1) * w(), behavior: "smooth" }); }
  const hold = () => { idle = Date.now() + 8000; };
  function on() {
    originals.forEach(p => p.classList.remove("rv", "pending"));
    const clone = p => { const c = p.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.inert = true; c.dataset.clone = ""; return c; };
    box.prepend(...originals.map(clone)); box.append(...originals.map(clone));
    box.classList.add("loop"); box.setAttribute("role", "group"); box.setAttribute("aria-roledescription", "carousel");
    originals.forEach((p, i) => p.setAttribute("aria-label", `${i + 1} of ${n}`));
    dots = document.createElement("div"); dots.className = "pillar-dots";
    dots.innerHTML = originals.map((p, i) => `<button type="button" aria-label="Show ${p.querySelector(".label").textContent}"></button>`).join("");
    dots.onclick = e => { const b = e.target.closest("button"); if (!b) return; hold(); box.scrollTo({ left: (n + [...dots.children].indexOf(b)) * w(), behavior: "smooth" }); };
    box.after(dots);
    requestAnimationFrame(() => { jump(n); mark(); });
    box.addEventListener("scroll", onScroll, { passive: true });
    ["pointerdown", "touchstart", "wheel"].forEach(t => box.addEventListener(t, hold, { passive: true }));
    if (!reduce) timer = setInterval(tick, 5000);
  }
  function off() {
    clearInterval(timer); box.removeEventListener("scroll", onScroll);
    box.querySelectorAll("[data-clone]").forEach(c => c.remove());
    box.classList.remove("loop"); box.removeAttribute("role"); box.removeAttribute("aria-roledescription");
    originals.forEach(p => p.removeAttribute("aria-label"));
    dots && dots.remove(); dots = null;
  }
  let rs; addEventListener("resize", () => { if (!dots) return; clearTimeout(rs); rs = setTimeout(() => { const k = [...dots.children].findIndex(d => d.getAttribute("aria-current") === "true"); jump(n + Math.max(0, k)); }, 150); });
  if (mq.matches) on();
  mq.addEventListener("change", e => e.matches ? on() : off());
}
loopCarousel(document.querySelector(".pillars"));
loopCarousel(document.querySelector(".marks"));
