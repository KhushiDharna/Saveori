# Saveori dashboard

The main Saveori web app: a food management dashboard with built-in finance tools. See the [project README](../README.md) for an overview.

## Stack

- React 19 with Vite
- Tailwind CSS v4 through `@tailwindcss/vite` (no separate CSS build step)
- lucide-react icons

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Where things live

- `src/App.jsx`: the dashboard (sidebar, stats, expiring stock, food waste, revenue, GST, invoices)
- `src/InvoiceMediaSection.jsx` and `.css`: the invoice guide with video, audio and print slip
- `src/index.css`: global styles and the Tailwind entry point

The dashboard currently uses sample data defined at the top of `App.jsx`.
