// Old artwork addresses (work.html?w=komyo) go to the artwork's own page.
(() => {
  const id = new URLSearchParams(location.search).get("w"), w = KT.works.find(x => x.id === id);
  location.replace(!w ? "/collection.html" : w.form === "Tapestry" ? `/works/${w.id}.html` : `/installations.html#${w.id}`);
})();
