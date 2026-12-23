# Ileeye Building Materials — Inventory & Price Management

A small, fast web application for managing stock and prices at **Ileeye Building
Materials**, a building-materials shop in Hargeisa. It helps the shop owner track
what is in stock, what each item cost, what it sells for, and how much profit is
sitting on the shelves — without spreadsheets or a server.

Built with plain HTML, CSS and JavaScript. No frameworks, no build step, and no
external dependencies, so it works offline and loads instantly on any phone or
computer.

**Author:** Abdifatax Omer Aden — Hargeisa

---

## Features

- **Add products** with name, category, buy price, sell price and stock quantity
  (prices in USD), with a live profit-margin preview while you type.
- **Edit products** — click *Edit* on any row to load it back into the form.
- **Product table** showing buy price, sell price, profit per unit and margin
  percentage for every item.
- **Search and category filter** to find products quickly as the catalogue grows.
- **Stock controls** — `+` / `−` buttons on each row to adjust quantity in one tap.
- **Low-stock highlighting** — items with 10 units or fewer are highlighted in
  red with a "Low stock" badge, so reordering is never forgotten.
- **Summary dashboard** — total products, total stock value at cost, potential
  profit if all stock is sold, and a low-stock count.
- **Persistent data** — everything is saved automatically in the browser's
  `localStorage`, so stock survives page reloads and browser restarts.
- **Sample data** — twelve realistic building-materials products (cement, steel
  rebar, paint, blocks, timber, roofing, plumbing, electrical and tools) are
  loaded on the very first run only, so the app is useful immediately and never
  overwrites real data afterwards.
- **Responsive design** — a clean orange/amber construction theme that adapts
  from desktop down to small phone screens.

## Tech Stack

| Layer      | Technology                                  |
| ---------- | ------------------------------------------- |
| Markup     | HTML5 (`index.html`)                        |
| Styling    | CSS3 — custom properties, Grid, Flexbox (`style.css`) |
| Logic      | Vanilla JavaScript, ES6+ (`app.js`)         |
| Storage    | Browser `localStorage` (no backend needed)  |

## Getting Started

No installation is required.

1. Download or clone this folder.
2. Open `index.html` in any modern browser.

That is all. On first launch the sample catalogue appears; replace it with your
own products, or use **Reset sample data** in the header to restore the demo
catalogue at any time.

> **Note:** Because data lives in `localStorage`, it is stored per browser on
> that device. Clearing the browser's site data will remove the inventory, so
> treat the browser you use for the shop as the system of record.

## Project Structure

```
ileeye-inventory/
├── index.html   # Page structure: stats, product form, product table
├── style.css    # Orange/amber construction theme, responsive layout
├── app.js       # State, localStorage persistence, rendering, interactions
└── README.md    # This document
```

## How It Works

- On load, `app.js` checks `localStorage` for the key
  `ileeye-inventory-products-v1`. If nothing is stored yet (first run), it seeds
  the sample products; otherwise it loads the saved inventory exactly as it was
  left.
- Every change — adding, editing, deleting, or adjusting stock — is written back
  to `localStorage` immediately.
- Profit per unit is `sell price − buy price`; margin percentage is that profit
  divided by the buy price. Stock value and potential profit in the dashboard
  are recalculated from the full inventory on every render, while search and
  category filtering only affect which rows are displayed.

## Future Ideas

- Export / import inventory as CSV for backup and sharing.
- Sales recording with daily revenue reports.
- Supplier details and reorder reminders.
- Multi-user access with a cloud database (e.g. Supabase) so staff can share
  one live inventory across devices.

## License

This project was created for Ileeye Building Materials, Hargeisa. Feel free to
learn from the code and adapt it for your own shop.
