# ElectroFetah

Arabic-first TV parts and home visit requests in Beni Mellal. The static frontend creates WhatsApp drafts. Customers send the drafts themselves. Appointments, delivery, stock and commercial terms require confirmation by the shop.

## Development

Use Node 22.23 or newer and npm. Run `npm ci`, then `npm run dev`. Use `npm test` for data and validation checks. Run `npm run test:browser` with Google Chrome installed for responsive and interaction tests. The browser test starts a temporary local server and injects test products inside Playwright only.

Run `npm run build` for type checking and production output in `dist/`. Run `npm run preview` to inspect the build. The static host serves the root and generated page directories. Use the host's SPA fallback for unknown URLs.

## Store maintenance

- Edit the phone, hours, address and time zone in `src/domain.ts`. Keep the Friday rule and translated opening schedule in sync.
- Edit all three dictionaries under `src/locales/` together. The language preference is the only customer setting saved locally.
- Verified inventory starts empty. Add verified motherboard entries to `src/products.json` using the Product type in `src/domain.ts`. Store corresponding photographs under `public/images/`. The two existing editorial images illustrate the business and service.
- Use unique lowercase URL slugs with hyphens, a source reference, a verified brand and part number, and a YYYY-MM-DD listing date in `added`. Supply localized names and descriptions for ar, fr and en. Use null for unconfirmed price or availability. Omit undocumented specifications. Keep source references free of private data because the inventory ships to browsers.
- Mark selected items with `featured`. The homepage derives the newest items from listing dates. Rebuild and deploy after inventory changes. No stock synchronization runs in the background.

## Reference catalog

The extraction snapshot in [data/reference.json](data/reference.json) records both motherboard collections, their source URLs and the service topics. Neither collection had product records or motherboard photographs on the review date. The Samsung motherboard collection is for inquiries only. The storefront uses the shop's contact details and confirms terms on WhatsApp. The extracted reference file stays outside the public build.

## Example TVs and location

The six illustrative TV listings are separate from verified stock in `src/sample-tvs.json`. All use generated product illustrations and example prices. Each brand link filters the catalog. To retire examples, set the file to an empty array, then rebuild. Replace examples with verified products in `src/products.json` when inventory becomes available.

The original storefront photograph is in `public/images/storefront.png`. The shared Google Maps link in `src/domain.ts` points to 32.3384113, -6.3552824.
