let timer;
export function toast(message) {
  const box = document.getElementById("ts");
  box.textContent = message;
  box.style.display = "block";
  clearTimeout(timer);
  timer = setTimeout(() => (box.style.display = "none"), 2800);
}
