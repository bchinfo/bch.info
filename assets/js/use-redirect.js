function openUseBookmark() {
  const id = location.hash.slice(1);
  if (["tokens", "defi", "tokens-defi"].includes(id)) {
    location.replace(new URL("../tokens-defi/", location.href));
    return;
  }
  const activity = id === "spend";
  const link = document.getElementById(activity ? "use-bitcoin-cash" : id);
  if (link && link.matches("nav.link-cells a")) {
    location.replace(link.href + (activity ? location.hash : ""));
  }
}
openUseBookmark();
window.addEventListener("hashchange", openUseBookmark);
