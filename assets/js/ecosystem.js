// Static directory: category deep links, text search, count, reset and empty state.
(function () {
  const form = document.getElementById("ecosystem-filters");
  if (!form) return;
  const rows = Array.from(document.querySelectorAll("#ecosystem-list .directory-row"));
  const count = document.getElementById("ecosystem-count");
  const empty = document.getElementById("ecosystem-empty");
  const exchangeNotice = document.getElementById("ecosystem-exchange-notice");

  function update() {
    const query = form.elements.query.value.trim().toLocaleLowerCase();
    const category = form.elements.category.value;
    let shown = 0;
    rows.forEach((row) => {
      const match = row.dataset.search.toLocaleLowerCase().includes(query) &&
        (category === "all" || row.dataset.categories.split(" ").includes(category));
      row.hidden = !match;
      if (match) shown += 1;
    });
    count.textContent = shown;
    empty.hidden = shown > 0;
    empty.querySelector("p").textContent = category === "services" ? empty.dataset.servicesText : empty.dataset.defaultText;
    if (exchangeNotice) exchangeNotice.hidden = category !== "exchanges";
  }

  function fromHash() {
    let category;
    try {
      category = decodeURIComponent(location.hash.slice(1));
    } catch (_) {
      category = "all";
    }
    const target = document.getElementById(category);
    const entry = target && target.closest(".directory-row");
    if (entry) {
      category = entry.dataset.categories.split(" ")[0];
      form.elements.query.value = "";
    }
    const choice = Array.from(form.elements.category).find((input) => input.value === category);
    if (choice) choice.checked = true;
    else form.elements.category.value = "all";
    update();
    if (entry) entry.scrollIntoView({ block: "start" });
  }

  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", update);
  form.addEventListener("change", () => {
    const category = form.elements.category.value;
    history.replaceState(null, "", location.pathname + location.search + (category === "all" ? "" : "#" + category));
    update();
  });
  form.addEventListener("reset", () => {
    history.replaceState(null, "", location.pathname + location.search);
    setTimeout(update);
  });
  window.addEventListener("hashchange", fromHash);
  fromHash();
})();
