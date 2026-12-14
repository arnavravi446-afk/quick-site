# Quick Rider

Delivery partner app for Quick Supermarket (Branch 3, Sharjah). Static site, no build step.

- `index.html`: the whole app (home, new-order alert, go to store, pick up, deliver, delivered, earnings).
- `orders.js`: the order bus. In this demo, orders and riders live in the phone's own storage, so
  "Test order" on the home screen stands in for a customer. To go live across phones, keep its API and
  back it with a shared database plus realtime.
- `manifest.webmanifest`, `sw.js`, `icons/`: let riders add it to their home screen like an app.

Deploy: a second Vercel project from the quick-site repository, Root Directory `rider`, Framework Preset Other, no build command, Production Branch `rider-app`.
