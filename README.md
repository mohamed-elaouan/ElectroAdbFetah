# ElectroAbdFetah

Arabic-first electronics, electrical, digital & smart home repair workshop (larger tech & home equipment — no phones or tablets) and used TV / motherboard storefront in Beni Mellal, with nationwide parts delivery across Morocco and store pickup. Repairs are carried out in the shop on Rue Al Baroudi (no home repair visits). All TVs and spare parts offered are used and workshop-tested (no new products, and no prices are listed on the website). The static frontend lets customers browse examples, build a cart, and generate WhatsApp order or repair inquiry drafts. Customers send the drafts themselves. Delivery, stock, and final totals require confirmation by the shop.

## Development

Use Node 22.23 or newer and npm. Run `npm ci`, then `npm run dev`. Use `npm test` for data and validation checks. Run `npm run test:browser` with Google Chrome installed for responsive and interaction tests. The browser test starts a temporary local server and verifies pages, cart flow, redirects, and responsive layouts.

Run `npm run build` for type checking and production output in `dist/`. Run `npm run preview` to inspect the build. The static host serves the root and generated page directories. Use the host's SPA fallback for unknown URLs.

## Store maintenance

- Edit the phone, hours, address and time zone in `src/domain.ts`. Keep the Friday rule and translated opening schedule in sync.
- Edit all three dictionaries under `src/locales/` together. Language preference and cart contents are saved locally in the browser.
- Inventory lives in `src/products.json` using the `Product` type in `src/domain.ts`. Add verified motherboard or TV entries to `src/products.json` as stock is published. Store product media under `public/images/`.
- Use unique lowercase URL slugs with hyphens, a source reference, a verified brand and part number, and a YYYY-MM-DD listing date in `added`. Supply localized names and descriptions for `ar`, `fr` and `en`. Use `null` for unconfirmed price or availability.
- Mark selected items with `featured`. The homepage derives the newest items from listing dates. Rebuild and deploy after inventory changes. No stock synchronization runs in the background.

## Reference catalog

The extraction snapshot in [data/reference.json](data/reference.json) records the electrolembarki.ma review (excluding backlight and LGP categories) and the store's service/policy structure. The extracted reference file stays outside the public build.

## Example TVs and location

The twelve illustrative used TV listings are separate from verified stock in `src/sample-tvs.json`. All use generated product illustrations and omit prices. Each brand link filters the catalog. To retire examples, set the file to an empty array, then rebuild. Replace examples with verified used products in `src/products.json` when inventory becomes available.

The original storefront photograph is in `public/images/storefront.png`. The shared Google Maps link in `src/domain.ts` points to 32.3384113, -6.3552824.
