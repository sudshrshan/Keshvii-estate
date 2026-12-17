// Open and close the menu.
document.addEventListener("click", (event) => {
  const header = document.querySelector("header");
  if (!header) return;
  if (event.target.closest(".menu")) header.classList.toggle("open");
  else if (event.target.closest("nav a, nav button")) header.classList.remove("open");
});

// Hide the loading screen once the page and its content are ready.
const started = Date.now();
const timer = setInterval(() => {
  const content = document.querySelector("main");
  const ready = document.readyState === "complete" && content && content.children.length > 0;
  if (!ready && Date.now() - started < 10000) return;
  clearInterval(timer);
  const splash = document.getElementById("splash");
  splash?.classList.add("done");
  setTimeout(() => splash?.remove(), 500);
}, 150);

// Block copying and the right-click / long-press menu outside typing fields.
for (const type of ["copy", "cut", "contextmenu", "dragstart"]) {
  document.addEventListener(type, (event) => {
    if (!event.target.closest?.("input, textarea")) event.preventDefault();
  });
}
