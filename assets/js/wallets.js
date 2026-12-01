// Wallets page: show only the wallets for the chosen device, and optionally
// only the ones that support CashTokens.
(function () {
  const form = document.getElementById("wallet-filters");
  if (!form) return;
  const rows = Array.from(document.querySelectorAll("#wallet-list .wallet-row"));
  const count = document.getElementById("wallet-count");
  const empty = document.getElementById("wallet-empty");

  function update() {
    const device = form.elements.device.value;
    const tokens = form.elements.cashtokens.checked;
    let shown = 0;
    rows.forEach((row) => {
      const match = (!device || row.dataset.devices.split(" ").includes(device)) && (!tokens || "cashtokens" in row.dataset);
      row.hidden = !match;
      if (match) shown += 1;
      // A wallet can have its own address for a device.
      const own = device && row.dataset["url" + device[0].toUpperCase() + device.slice(1)];
      row.href = own || row.dataset.url;
    });
    count.textContent = shown;
    empty.hidden = shown > 0;
  }

  form.hidden = false;
  form.addEventListener("change", update);
  // The form's values are reset after the "reset" event.
  form.addEventListener("reset", () => setTimeout(update));
  update();
})();
