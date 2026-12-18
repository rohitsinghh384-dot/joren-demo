# Joren

A QR menu and table ordering site that builds a restaurant its own customer database.

Joren (常連) means "regular customer". Diners scan a QR code at the table, order in their own language, and can sign up for rewards. Every order builds the restaurant a customer list it owns, so it can bring guests back without paying a delivery or booking platform.

**Status:** working pilot demo. Everything runs in the browser with demo data for a fictional restaurant.

## Three views

- **Customer (phone):** menu in English, Japanese, Korean and Chinese, dietary and allergen filters, cart, order status and rewards.
- **Staff (tablet):** live incoming orders to approve or reject, with a sound alert.
- **Owner (desktop):** sales overview, menu editing, customer list and simple campaigns to bring customers back.

The three views sync live across browser tabs, so you can play all roles at once.

## Run it

```bash
npm install
npm run dev
```

Then open the demo hub at the local address it prints.

## Built with

Vite, React 18, TypeScript, React Router and plain CSS. No backend: demo state lives in the browser's local storage.
