// Header navigation.
//
// Desktop: one menu open at a time; a click elsewhere or Escape closes it.
// Tablet and phone: the "Menu" button opens a panel with every section. On a
// tablet all sections are shown; on a phone each one opens on its own.
// Without JavaScript everything still opens and closes on click.
(function () {
  var groups = Array.prototype.slice.call(document.querySelectorAll(".nav-group"));
  var toggle = document.querySelector(".menu-toggle");
  var panelGroups = Array.prototype.slice.call(document.querySelectorAll(".menu-panel__group"));
  var phone = window.matchMedia("(max-width: 640px)");

  // When the menus do not fit on one line beside the logo (their names are
  // longer in some languages), the "Menu" button replaces them, as on a tablet.
  var header = document.querySelector(".site-header");
  var nav = header.querySelector(".site-nav");
  var brand = header.querySelector(".brand");
  var actions = header.querySelector(".site-actions");

  function fitHeader() {
    header.classList.remove("site-header--compact", "site-header--tight");
    var line = brand.getBoundingClientRect().bottom;
    if (nav.offsetParent) {
      var wraps = nav.getBoundingClientRect().top >= line || actions.getBoundingClientRect().top >= line ||
        nav.lastElementChild.offsetTop > nav.firstElementChild.offsetTop;
      header.classList.toggle("site-header--compact", wraps);
    }
    // When the buttons still do not fit beside the logo, the call to action
    // goes, as on a phone.
    header.classList.toggle("site-header--tight", actions.getBoundingClientRect().top >= line);
  }
  fitHeader();
  window.addEventListener("resize", fitHeader);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHeader);

  // Hugo can match the page when rendering the HTML. The browser also knows
  // which section is in the URL, so prefer that link within each menu.
  var menus = document.querySelectorAll(".site-nav .nav-menu, .menu-panel__links, .site-footer__groups nav");

  function updateCurrentLinks() {
    menus.forEach(function (menu) {
      var currentPage;
      var currentSection;
      menu.querySelectorAll("a:not([target])").forEach(function (link) {
        link.removeAttribute("aria-current");
        if (link.pathname !== location.pathname) return;
        if (!link.hash) currentPage = link;
        else if (link.hash === location.hash) currentSection = link;
      });
      if (currentSection) currentSection.setAttribute("aria-current", "location");
      else if (currentPage) currentPage.setAttribute("aria-current", "page");
    });
  }

  updateCurrentLinks();
  window.addEventListener("hashchange", updateCurrentLinks);

  function closeGroups(except) {
    groups.forEach(function (group) {
      if (group !== except) group.open = false;
    });
  }

  groups.forEach(function (group) {
    group.querySelector("summary").addEventListener("click", function () {
      closeGroups(group);
    });
  });

  // Sections in the panel: all open on a tablet, all closed on a phone.
  function fitPanel() {
    panelGroups.forEach(function (group) {
      group.open = !phone.matches;
    });
  }
  fitPanel();
  phone.addEventListener("change", fitPanel);

  // On a tablet a section heading is only a label.
  panelGroups.forEach(function (group) {
    group.querySelector("summary").addEventListener("click", function (event) {
      if (!phone.matches) event.preventDefault();
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-group")) closeGroups(null);
    if (toggle && toggle.open && !event.target.closest(".menu-toggle")) toggle.open = false;
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    var open = groups.filter(function (group) { return group.open; })[0];
    if (open) {
      open.open = false;
      open.querySelector("summary").focus();
    } else if (toggle && toggle.open) {
      toggle.open = false;
      toggle.querySelector("summary").focus();
    }
  });
})();
