# Aozora App — UI kit

A minimal mobile App for the brand. Three screens demonstrate the system end-to-end:

1. **Home** — sky-gradient page, hero glass card, flavor grid. Establishes the "blue sky + droplet" voice.
2. **Detail** — full-bleed colored hero with a floating 3D drop, then a white sheet with size picker, tags and a glass order summary.
3. **Settings** — calm white sectioned list. Shows quieter chrome — `Switch`, profile card, hairline-stroked rows.

`index.html` shows three phones side by side on desktop. On narrow screens, tapping a flavor or the Me tab scrolls to the corresponding phone. Back returns to the first phone. Filtering updates the grid. The detail screen uses the selected flavor, size and quantity for the sample total. The kit does not place orders.

Built from `Button`, `IconButton`, `Card`, `Tag`, `Badge`, `Switch` — no custom primitives.
