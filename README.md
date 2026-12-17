# Saveori

Saveori is a food management and waste tracking application for food businesses such as restaurants, caterers and cloud kitchens. It helps teams keep track of stock, use food before it expires and record what gets wasted, with built-in finance tools for invoices, expenses and GST.

## What's in this repository

| Folder | What it is |
| --- | --- |
| [`frontend/`](frontend/) | The main Saveori web dashboard, built with React, Vite and Tailwind CSS v4. It shows stock that is about to expire, food waste by category, revenue, GST and invoices in one place. |
| [`frontend/public/kitchen-guide/`](frontend/public/kitchen-guide/) | Kitchen guide, a page of the same app built with HTML and Tailwind CSS only (no JavaScript). It adapts to phones, touch, keyboard, dark mode, reduced motion, high contrast and printing. Open it from **Kitchen guide** in the dashboard sidebar. See [`README`](frontend/public/kitchen-guide/README.md). |
| [`Lab4/`](Lab4/) | Saveori Field Companion, a standalone progressive web app for logging food waste observations. It uses IndexedDB, geolocation, web workers, canvas charts and a service worker for offline use. See [`Lab4/README.md`](Lab4/README.md). |

## Features

**Food management**
- Inventory overview with items that expire soon and the stock value at risk
- Food waste tracking by category, with its estimated cost
- Field logging of waste observations (Field Companion)

**Finance**
- Revenue overview and monthly statistics
- Invoice list with paid, pending and overdue filters, and quick invoice drafts
- GST summary (CGST and SGST)

## Running the dashboard

You need Node.js 20.19 or newer.

```bash
cd frontend
npm install
npm run dev      # start the dev server
npm run build    # production build in frontend/dist
npm run lint     # run ESLint
```

Tailwind CSS is compiled by the `@tailwindcss/vite` plugin as part of `npm run dev` and `npm run build`, so no separate CSS build step is needed. The stylesheet entry point is `frontend/src/index.css`.

## Running the Field Companion

```bash
cd Lab4
python -m http.server 8000 --bind 127.0.0.1
```

Then open http://127.0.0.1:8000/ in Chrome.
