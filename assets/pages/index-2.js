/* The studio on phones: the two supporting paragraphs fold behind "Read more". */
(() => { const btn = document.querySelector(".thesis .more"), box = document.getElementById("studio-more");
  btn.onclick = () => { const open = box.classList.toggle("open"); btn.setAttribute("aria-expanded", open); btn.textContent = open ? "Read less" : "Read more"; }; })();
