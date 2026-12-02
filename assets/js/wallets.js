// Wallet finder: search by name; selected platforms match any of those platforms.
// Capability filters are combined with platform and name choices.
(function () {
  const form = document.getElementById("wallet-filters");
  if (!form) return;
  const rows = Array.from(document.querySelectorAll("#wallet-list .wallet-row"));
  const count = document.getElementById("wallet-count");
  const empty = document.getElementById("wallet-empty");

  function update() {
    const devices = new FormData(form).getAll("device");
    const query = form.elements.query.value.trim().toLocaleLowerCase();
    const tokens = form.elements.cashtokens.checked;
    // This switch is only on the page when a wallet is marked as well known.
    const known = form.elements.known && form.elements.known.checked;
    let shown = 0;
    rows.forEach((row) => {
      // A wallet may support CashTokens on some of its devices only.
      const tokenDevices = (row.dataset.cashtokens || "").split(" ").filter(Boolean);
      const hasTokens = devices.length ? devices.some((device) => tokenDevices.includes(device)) : tokenDevices.length > 0;
      const match = row.dataset.name.toLocaleLowerCase().includes(query) &&
        (!devices.length || devices.some((device) => row.dataset.devices.split(" ").includes(device))) &&
        (!tokens || hasTokens) && (!known || "known" in row.dataset);
      const badge = row.querySelector(".wallet-row__tokens");
      if (badge) badge.hidden = !hasTokens;
      row.hidden = !match;
      if (match) shown += 1;
      // A wallet can have its own address for a device.
      const device = devices.length === 1 ? devices[0] : null;
      const own = device && row.dataset["url" + device[0].toUpperCase() + device.slice(1)];
      row.href = own || row.dataset.url;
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
