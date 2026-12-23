"use strict";

/**
 * Ileeye Building Materials — Inventory & Price Management
 * Author: Abdifatax Omer Aden, Hargeisa
 *
 * Vanilla JavaScript, no dependencies. Products persist in localStorage;
 * sample data is seeded only on the very first run.
 */

const STORAGE_KEY = "ileeye-inventory-products-v1";
const LOW_STOCK_THRESHOLD = 10;

const SAMPLE_PRODUCTS = [
  { name: "Portland Cement 50kg", category: "Cement & Concrete", buyPrice: 7.5, sellPrice: 9.0, stock: 240 },
  { name: "Steel Rebar 12mm (per bar)", category: "Steel & Metal", buyPrice: 11.0, sellPrice: 13.5, stock: 180 },
  { name: "Steel Rebar 8mm (per bar)", category: "Steel & Metal", buyPrice: 6.2, sellPrice: 7.8, stock: 8 },
  { name: "Concrete Blocks 20cm (each)", category: "Blocks & Bricks", buyPrice: 0.55, sellPrice: 0.8, stock: 1500 },
  { name: "Emulsion Paint White 20L", category: "Paint & Finishing", buyPrice: 28.0, sellPrice: 36.0, stock: 45 },
  { name: "Gloss Paint 4L", category: "Paint & Finishing", buyPrice: 9.5, sellPrice: 13.0, stock: 6 },
  { name: "Timber Plank 2x4 (per piece)", category: "Timber & Wood", buyPrice: 4.8, sellPrice: 6.5, stock: 320 },
  { name: "Corrugated Roofing Sheet", category: "Roofing", buyPrice: 8.4, sellPrice: 11.0, stock: 95 },
  { name: "PVC Pipe 110mm (per length)", category: "Plumbing", buyPrice: 5.6, sellPrice: 7.5, stock: 70 },
  { name: "Electrical Cable 2.5mm (100m roll)", category: "Electrical", buyPrice: 32.0, sellPrice: 42.0, stock: 25 },
  { name: "Wheelbarrow", category: "Tools & Hardware", buyPrice: 24.0, sellPrice: 32.0, stock: 14 },
  { name: "Ceramic Floor Tiles (per m²)", category: "Paint & Finishing", buyPrice: 6.0, sellPrice: 8.5, stock: 210 },
];

/* ---------- State ---------- */

function loadProducts() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    // First run only: seed sample data.
    const seeded = SAMPLE_PRODUCTS.map((p) => ({ id: createId(), ...p }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
    return seeded;
  }
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

let products = loadProducts();

/* ---------- DOM references ---------- */

const form = document.getElementById("productForm");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const formError = document.getElementById("formError");
const marginPreview = document.getElementById("marginPreview");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const tableBody = document.getElementById("productTableBody");
const emptyState = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");

const fields = {
  id: document.getElementById("productId"),
  name: document.getElementById("name"),
  category: document.getElementById("category"),
  buyPrice: document.getElementById("buyPrice"),
  sellPrice: document.getElementById("sellPrice"),
  stock: document.getElementById("stock"),
};

/* ---------- Helpers ---------- */

function formatUSD(value) {
  return "$" + value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Profit per unit and margin % relative to the buy price. */
function profitOf(product) {
  const perUnit = product.sellPrice - product.buyPrice;
  const marginPct = product.buyPrice > 0 ? (perUnit / product.buyPrice) * 100 : 0;
  return { perUnit, marginPct };
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = String(text);
  return div.innerHTML;
}

/* ---------- Rendering ---------- */

function renderStats() {
  const stockValue = products.reduce((sum, p) => sum + p.buyPrice * p.stock, 0);
  const potentialProfit = products.reduce(
    (sum, p) => sum + (p.sellPrice - p.buyPrice) * p.stock,
    0
  );
  const lowStockCount = products.filter((p) => p.stock <= LOW_STOCK_THRESHOLD).length;

  document.getElementById("statProducts").textContent = String(products.length);
  document.getElementById("statStockValue").textContent = formatUSD(stockValue);
  document.getElementById("statProfit").textContent = formatUSD(potentialProfit);
  document.getElementById("statLowStock").textContent = String(lowStockCount);
}

function renderCategoryFilter() {
  const selected = categoryFilter.value || "all";
  const categories = [...new Set(products.map((p) => p.category))].sort();
  categoryFilter.innerHTML =
    '<option value="all">All categories</option>' +
    categories
      .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
      .join("");
  categoryFilter.value = categories.includes(selected) ? selected : "all";
}

function getVisibleProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  return products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(query);
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });
}

function renderTable() {
  const visible = getVisibleProducts();
  resultCount.textContent =
    `Showing ${visible.length} of ${products.length} product${products.length === 1 ? "" : "s"}`;
  emptyState.hidden = visible.length > 0;

  tableBody.innerHTML = visible
    .map((p) => {
      const { perUnit, marginPct } = profitOf(p);
      const isLow = p.stock <= LOW_STOCK_THRESHOLD;
      const marginClass = perUnit >= 0 ? "margin-positive" : "margin-negative";
      return `
        <tr class="${isLow ? "low-stock" : ""}">
          <td>
            <span class="product-name">${escapeHtml(p.name)}</span>
            ${isLow ? '<span class="low-stock-tag">Low stock</span>' : ""}
          </td>
          <td><span class="badge">${escapeHtml(p.category)}</span></td>
          <td class="num">${formatUSD(p.buyPrice)}</td>
          <td class="num">${formatUSD(p.sellPrice)}</td>
          <td class="num ${marginClass}">${formatUSD(perUnit)}<br><small>${marginPct.toFixed(1)}%</small></td>
          <td class="num">
            <span class="stock-controls">
              <button type="button" class="stock-btn" data-action="decrease" data-id="${p.id}"
                ${p.stock === 0 ? "disabled" : ""} aria-label="Decrease stock of ${escapeHtml(p.name)}">−</button>
              <span class="stock-qty">${p.stock}</span>
              <button type="button" class="stock-btn" data-action="increase" data-id="${p.id}"
                aria-label="Increase stock of ${escapeHtml(p.name)}">+</button>
            </span>
          </td>
          <td class="num">
            <span class="row-actions">
              <button type="button" class="btn btn-small btn-edit" data-action="edit" data-id="${p.id}">Edit</button>
              <button type="button" class="btn btn-small btn-delete" data-action="delete" data-id="${p.id}">Delete</button>
            </span>
          </td>
        </tr>`;
    })
    .join("");
}

function render() {
  renderStats();
  renderCategoryFilter();
  renderTable();
}

/* ---------- Form handling ---------- */

function updateMarginPreview() {
  const buy = parseFloat(fields.buyPrice.value);
  const sell = parseFloat(fields.sellPrice.value);
  if (Number.isNaN(buy) || Number.isNaN(sell) || buy <= 0) {
    marginPreview.textContent = "";
    marginPreview.classList.remove("negative");
    return;
  }
  const perUnit = sell - buy;
  const pct = (perUnit / buy) * 100;
  marginPreview.textContent =
    `Profit per unit: ${formatUSD(perUnit)} (${pct.toFixed(1)}% margin)`;
  marginPreview.classList.toggle("negative", perUnit < 0);
}

function resetForm() {
  form.reset();
  fields.id.value = "";
  formTitle.textContent = "Add Product";
  submitBtn.textContent = "Add Product";
  cancelEditBtn.hidden = true;
  formError.textContent = "";
  marginPreview.textContent = "";
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = fields.name.value.trim();
  const category = fields.category.value;
  const buyPrice = parseFloat(fields.buyPrice.value);
  const sellPrice = parseFloat(fields.sellPrice.value);
  const stock = parseInt(fields.stock.value, 10);

  if (!name || !category) {
    formError.textContent = "Please enter a product name and choose a category.";
    return;
  }
  if ([buyPrice, sellPrice].some((n) => Number.isNaN(n) || n < 0)) {
    formError.textContent = "Buy and sell prices must be numbers of 0 or more.";
    return;
  }
  if (Number.isNaN(stock) || stock < 0) {
    formError.textContent = "Stock quantity must be a whole number of 0 or more.";
    return;
  }

  if (fields.id.value) {
    const existing = products.find((p) => p.id === fields.id.value);
    if (existing) {
      Object.assign(existing, { name, category, buyPrice, sellPrice, stock });
    }
  } else {
    products.unshift({ id: createId(), name, category, buyPrice, sellPrice, stock });
  }

  saveProducts();
  resetForm();
  render();
  fields.name.focus();
});

cancelEditBtn.addEventListener("click", resetForm);
fields.buyPrice.addEventListener("input", updateMarginPreview);
fields.sellPrice.addEventListener("input", updateMarginPreview);

/* ---------- Table actions (event delegation) ---------- */

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const product = products.find((p) => p.id === button.dataset.id);
  if (!product) return;

  switch (button.dataset.action) {
    case "increase":
      product.stock += 1;
      break;
    case "decrease":
      product.stock = Math.max(0, product.stock - 1);
      break;
    case "edit":
      fields.id.value = product.id;
      fields.name.value = product.name;
      fields.category.value = product.category;
      fields.buyPrice.value = product.buyPrice;
      fields.sellPrice.value = product.sellPrice;
      fields.stock.value = product.stock;
      formTitle.textContent = "Edit Product";
      submitBtn.textContent = "Save Changes";
      cancelEditBtn.hidden = false;
      formError.textContent = "";
      updateMarginPreview();
      fields.name.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return; // nothing to save yet
    case "delete":
      if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
      products = products.filter((p) => p.id !== product.id);
      if (fields.id.value === product.id) resetForm();
      break;
    default:
      return;
  }

  saveProducts();
  render();
});

/* ---------- Search, filter, reset ---------- */

searchInput.addEventListener("input", renderTable);
categoryFilter.addEventListener("change", renderTable);

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  if (!window.confirm("Replace all current products with the original sample data?")) return;
  products = SAMPLE_PRODUCTS.map((p) => ({ id: createId(), ...p }));
  saveProducts();
  resetForm();
  searchInput.value = "";
  categoryFilter.value = "all";
  render();
});

/* ---------- Init ---------- */

render();
