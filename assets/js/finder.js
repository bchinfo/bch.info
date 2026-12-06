// Finder (the wallets and exchanges pages): search by name; the chosen kinds
// (a wallet's devices, an exchange's type) match any of them. The wallets page
// adds its capability switches, combined with the name and device choices.
(function () {
  const form = document.querySelector(".wallets__filters");
  if (!form) return;
  const section = form.closest(".wallets");
  const rows = Array.from(section.querySelectorAll(".wallet-row"));
  const count = section.querySelector(".wallets__count b");
  const empty = section.querySelector(".wallets__empty");
  // The name of the checkboxes that pick a kind ("device", "type"); each row
  // lists its own kinds in "data-<name>s".
  const field = form.dataset.field;

  function update() {
    const chosen = new FormData(form).getAll(field);
    const query = form.elements.query.value.trim().toLocaleLowerCase();
    // These switches are only on the wallets page; the second one only when a
    // wallet is marked as well known.
    const tokens = form.elements.cashtokens && form.elements.cashtokens.checked;
    const known = form.elements.known && form.elements.known.checked;
    let shown = 0;
    rows.forEach((row) => {
      const kinds = (row.dataset[field + "s"] || "").split(" ");
      // A wallet may support CashTokens on some of its devices only.
      const tokenDevices = (row.dataset.cashtokens || "").split(" ").filter(Boolean);
      const hasTokens = chosen.length ? chosen.some((kind) => tokenDevices.includes(kind)) : tokenDevices.length > 0;
      const match = row.dataset.name.toLocaleLowerCase().includes(query) &&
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
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("change", update);
  // The form's values are reset after the "reset" event.
  form.addEventListener("reset", () => setTimeout(update));
  update();
})();
