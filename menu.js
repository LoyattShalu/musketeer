const ITEMS = [
  { id: "espresso", name: "Espresso", note: "Short, bold and syrupy.", price: 90,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 22h20v7a10 10 0 0 1-20 0zM33 24h3a4 4 0 0 1 0 8h-4M9 43h28M19 8v7M27 8v7"/></svg>' },
  { id: "cappuccino", name: "Cappuccino", note: "Espresso under a deep cap of foam.", price: 140,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 22h28v5a14 12 0 0 1-28 0zM36 24h2a5 5 0 0 1 0 10h-5M8 22c2-8 8-4 10-8 4-5 9 2 12 1 5-1 6 4 6 7"/></svg>' },
  { id: "caramel", name: "Caramel Latte", note: "Milky, sweet, with a caramel drizzle.", price: 170,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 10h22l-4 32H17zM14 18l5 4 5-4 5 4 5-4M15 28h18"/></svg>' },
  { id: "coldbrew", name: "Cold Brew", note: "Steeped slowly, served over ice.", price: 170,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 14h24l-3 28H15zM28 14l5-10M18 22h8v8h-8zM24 31h7v7h-7z"/></svg>' },
  { id: "croissant", name: "Croissant", note: "Flaky, buttery layers.", price: 120,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M5 33c3-14 11-20 19-20s16 6 19 20l-9-3c-3-5-6-6-10-6s-7 1-10 6zM17 15l-3 15M31 15l3 15"/></svg>' },
  { id: "muffin", name: "Blueberry Muffin", note: "Soft crumb, bursting with berries.", price: 130,
    icon: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 24c-3-9 6-15 14-15s17 6 14 15zM13 24l4 18h14l4-18M22 24l1 18M18 17h1M29 15h1M25 20h1"/></svg>' }
];
const KEY = "coffeeShopCart";
const MAX = 20;
const menu = document.querySelector("#menu");

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY)) || {};
    return Object.fromEntries(ITEMS.map(({ id }) => {
      const qty = saved[id]?.qty;
      return [id, Number.isInteger(qty) && qty > 0 && qty <= MAX ? qty : 0];
    }));
  } catch {
    return Object.fromEntries(ITEMS.map(({ id }) => [id, 0]));
  }
}

let cart = loadCart();

function saveCart() {
  const stored = {};
  for (const { id, name, price } of ITEMS) {
    if (cart[id] > 0) stored[id] = { name, price, qty: cart[id] };
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    console.warn("The cart could not be saved in this browser.");
  }
}

menu.innerHTML = ITEMS.map(({ id, name, note, price, icon }) => `
  <li class="card" data-id="${id}">
    ${icon}
    <h3>${name}</h3>
    <p>${note}</p>
    <p class="price">₹${price}</p>
    <button type="button" class="button add" data-change="1" aria-label="Add ${name}">Add</button>
    <div class="controls">
      <button type="button" class="button minus" data-change="-1" aria-label="Remove one ${name}">−</button>
      <span class="quantity" aria-live="polite"></span>
      <button type="button" class="button plus" data-change="1" aria-label="Add one more ${name}">+</button>
    </div>
  </li>`).join("");

function render() {
  let count = 0;
  let subtotal = 0;
  for (const card of menu.children) {
    const { id } = card.dataset;
    const qty = cart[id];
    card.classList.toggle("selected", qty > 0);
    card.querySelector(".add").hidden = qty > 0;
    card.querySelector(".controls").hidden = qty === 0;
    card.querySelector(".quantity").textContent = qty;
    card.querySelector(".plus").disabled = qty === MAX;
    count += qty;
    subtotal += qty * ITEMS.find((item) => item.id === id).price;
  }
  document.querySelector("#count").textContent = `${count} ${count === 1 ? "item" : "items"}`;
  document.querySelector("#subtotal").textContent = `₹${subtotal.toLocaleString("en-IN")}`;
}

menu.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-change]");
  if (!button) return;
  const card = button.closest(".card");
  const { id } = card.dataset;
  const previous = cart[id];
  cart[id] = Math.min(MAX, Math.max(0, cart[id] + Number(button.dataset.change)));
  saveCart();
  render();
  if (previous === 0) card.querySelector(".plus").focus();
  if (cart[id] === 0) card.querySelector(".add").focus();
});

document.querySelector("#checkout").addEventListener("click", saveCart);

function refresh() {
  cart = loadCart();
  render();
}

window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
window.addEventListener("storage", refresh);
render();
