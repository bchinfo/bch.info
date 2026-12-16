// Native SVG anchors handle focus, history and scrolling, including keyboard activation.
const map = document.querySelector(".technology figure svg");
let highlighted;
let highlightTimer;
map.addEventListener("click", (event) => {
  const link = event.target.closest("a[href^='#']");
  if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const target = document.querySelector(link.getAttribute("href"));
  if (!target) return;
  highlighted?.classList.remove("tech-highlight");
  clearTimeout(highlightTimer);
  highlighted = target;
  target.classList.add("tech-highlight");
  highlightTimer = setTimeout(() => target.classList.remove("tech-highlight"), 1600);
});
