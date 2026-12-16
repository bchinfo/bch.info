// Finder (the wallets, exchanges and ecosystem pages): search, and show the rows
// of the chosen kinds (a wallet's devices, an exchange's type, a project's
// categories); several kinds match any of them. The wallets page adds its
// capability switches, combined with the search and the device choices.
(function () {
  const form = document.querySelector(".wallets__filters");
  if (!form) return;
  const section = form.closest(".wallets");
  const rows = Array.from(section.querySelectorAll(".wallet-row"));
  const count = section.querySelector(".wallets__count b");
  const empty = section.querySelector(".wallets__empty");
  // The checkboxes that pick a kind share this name ("device", "type",
  // "category"); each row lists its own kinds in "data-kinds".
  const field = form.dataset.field;
  const boxes = Array.from(form.querySelectorAll('input[name="' + field + '"]'));

  function update() {
    const chosen = new FormData(form).getAll(field);
    const query = form.elements.query.value.trim().toLocaleLowerCase();
    // These switches are only on the wallets page; the second one only when a
    // wallet is marked as well known.
    const tokens = form.elements.cashtokens && form.elements.cashtokens.checked;
    const known = form.elements.known && form.elements.known.checked;
    let shown = 0;
    rows.forEach((row) => {
      const kinds = (row.dataset.kinds || "").split(" ");
      // A wallet may support CashTokens on some of its devices only.
      const tokenDevices = (row.dataset.cashtokens || "").split(" ").filter(Boolean);
      const hasTokens = chosen.length ? chosen.some((kind) => tokenDevices.includes(kind)) : tokenDevices.length > 0;
      // A row is searched by its name, or by a longer text when it gives one.
      const match = (row.dataset.search || row.dataset.name).toLocaleLowerCase().includes(query) &&
        (!chosen.length || chosen.some((kind) => kinds.includes(kind))) &&
        (!tokens || hasTokens) && (!known || "known" in row.dataset);
      const badge = row.querySelector(".wallet-row__tokens");
      if (badge) badge.hidden = !hasTokens;
      row.hidden = !match;
      if (match) shown += 1;
      // A wallet can have its own address for a device.
      if (row.dataset.url) {
        const only = chosen.length === 1 ? chosen[0] : null;
        const own = only && row.dataset["url" + only[0].toUpperCase() + only.slice(1)];
        row.href = own || row.dataset.url;
      }
    });
    count.textContent = shown;
    empty.hidden = shown > 0;
    return chosen;
  }

  // An address ending in "#<kind>" opens the page on that kind alone, and one
  // ending in the id of a row (or of something inside it) shows every row and
  // goes to that one. Either way the search and the other choices are emptied.
  function fromHash() {
    let id = "";
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch (_) {}
    const box = boxes.find((input) => input.value === id);
    const target = id && document.getElementById(id);
    const row = target && target.closest(".wallet-row");
    if (box || row) {
      Array.from(form.elements).forEach((input) => {
        if (input.type === "checkbox") input.checked = input === box;
      });
      form.elements.query.value = "";
    }
    update();
    if (row) {
      row.scrollIntoView({ block: "start" });
      // Once the fonts are in, the rows above may have changed height.
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => row.scrollIntoView({ block: "start" }));
    }
  }

  // The address follows the choice while exactly one kind is chosen, so that it
  // can be shared.
  function toHash() {
    const chosen = update();
    history.replaceState(null, "", location.pathname + location.search + (chosen.length === 1 ? "#" + chosen[0] : ""));
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("change", (event) => {
    if (event.target.name === field) toHash();
    else update();
  });
  // The form's values are reset after the "reset" event.
  form.addEventListener("reset", () => setTimeout(toHash));
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
