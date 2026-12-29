const KEY = "coffeeShopCart";
const GST_RATE = 0.05;
const money = (value) => `₹${value.toFixed(2)}`;

function readLines() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return Object.values(saved).filter((line) =>
      line && typeof line.name === "string" && Number.isFinite(line.price) && line.price >= 0 &&
      Number.isInteger(line.qty) && line.qty > 0);
  } catch {
    return [];
  }
}

function render() {
  const lines = readLines();
  document.querySelector("#empty").hidden = lines.length > 0;
  document.querySelector("#bill").hidden = lines.length === 0;
  document.querySelector("#lines").replaceChildren(...lines.map(({ name, price, qty }) => {
    const row = document.createElement("tr");
    for (const value of [name, money(price), qty, money(price * qty)]) {
      row.insertCell().textContent = value;
    }
    return row;
  }));
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const tax = Math.round(subtotal * GST_RATE * 100) / 100;
  const totals = [["Subtotal", subtotal], [`GST (${GST_RATE * 100}%)`, tax], ["Total Amount", subtotal + tax]];
  document.querySelector("#totals").innerHTML = totals.map(([label, value]) =>
    `<tr><th scope="row" colspan="3">${label}</th><td>${money(value)}</td></tr>`).join("");
  document.querySelector("#date").textContent = new Date().toLocaleString("en-IN");
}

const printButton = document.querySelector("#print");
printButton.addEventListener("click", () => window.print());
if (window.claude?.use) {
  printButton.hidden = true;
  document.querySelector("#hint").textContent = "To print from this preview, use Export → PDF.";
}

window.addEventListener("pageshow", render);
window.addEventListener("storage", render);
render();
