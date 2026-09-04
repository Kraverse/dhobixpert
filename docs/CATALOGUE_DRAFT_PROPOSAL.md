# DhobiExpert Provisional Catalogue — Owner Approved

**Status:** The owner explicitly approved this provisional launch configuration on **25 August 2026**. It is active for booking in Supabase, but it remains a **draft commercial tariff**, not a final public price list. The owner must replace or reconfirm every rate and operating window before a public production launch.

## Proposed preview tariff

| Booking service | Pricing model | Draft rate | Booking unit | Rationale |
|---|---:|---:|---|---|
| Wash & Fold | Per kg | ₹85 | kg | Matches the published entry point of a national provider and is below a Mumbai doorstep benchmark. [1] [2] |
| Dry Cleaning | Per piece | ₹149 | piece | A conservative starting point above the cited ₹119 entry price; delicate garments should retain separate owner-set pricing later. [1] |
| Stain Removal | Per piece | ₹99 | piece | A provisional advanced-treatment add-on. Minor treatment is commonly included, while tougher cases can cost extra. [1] |
| Curtain Cleaning | Per square foot | ₹20 | sq ft | Falls within the published ₹15–₹40/sq-ft curtain range, depending on material. [3] |
| Carpet Cleaning | Per square foot | ₹80 | sq ft | Matches the middle of the published ₹60–₹100/sq-ft carpet range, depending on thickness. [3] |
| Shoe Cleaning | Per pair | ₹299 | pair | A mainstream entry-level pair price; material/restoration work must be quoted separately. Published market examples start lower for basic footwear and rise considerably for premium care. [1] |
| Blazer Cleaning | Per piece | ₹349 | piece | Slightly above the cited ₹309 blazer benchmark to leave room for careful handling. [1] |

## Proposed operating setup

| Configuration | Draft value | Owner confirmation required |
|---|---|---|
| Service area | Navre Nagar / Ambernath (E), Maharashtra — PIN `421501` | Confirm the exact PIN-code coverage list. |
| Store address | Shop No. 13, Telange Prestige, Navre Nagar, Royal Park Road, Ambernath (E) — `421501` | Confirm customer-facing spelling and map pin. |
| Delivery fee | ₹0 | Confirm whether pickup/delivery remains free. |
| Minimum order | ₹350 | Benchmark-aligned launch safeguard; confirm or change. [2] [4] |
| Pickup window | Daily 10:00–12:00 | Proposed only; owner must confirm staff availability and capacity. |
| Delivery window | Daily 17:00–19:00 | Proposed only; owner must confirm turnaround and capacity. |
| Capacity | 10 orders per window | Proposed only; owner must confirm operations capacity. |

## Activation and verification record

The owner-approved configuration was activated through controlled Supabase data changes on 25 August 2026. The inactive development-only catalogue data, zero-value demo tariff, and development service area remain disabled. A read-only verification confirmed the following configuration: seven active services with the exact rates above; no active service whose name begins with `DEMO`; the active **Navre Nagar, Ambernath (E)** area for PIN `421501`; ₹0 delivery fee; a ₹350 minimum order; and capacity `10` for every active slot.

Fourteen pickup slots and fourteen delivery slots were configured, each for the proposed daily windows. At verification time, one pickup and one delivery window had elapsed, so the customer-facing scheduling query correctly exposed **13 future pickup** and **13 future delivery** windows. Operations must extend this rolling schedule before the remaining windows expire.

The booking UI now shows each persisted starting rate and a concise **Draft launch tariff** notice. The server still recalculates every quote from active database prices and stores immutable snapshots at order creation; browser-submitted totals are never trusted. The customer-facing service-area label intentionally exposes only coverage information, not the supplied store address or a map pin.

## References

[1] [DhobiLite, Laundry and Dry-Cleaning Rates](https://www.dhobilite.com/laundry-dry-cleaning-rates-near-me) — published entry prices and service-specific examples, accessed 25 August 2026.

[2] [LaundryDaddy, Mumbai Price List](https://www.laundrydaddy.com/pricing) — public search result indicating Mumbai wash-and-fold from ₹100/kg and a minimum order; the page itself was protected by its CDN at review time.

[3] [WeClean, Curtains & Carpets](https://www.weclean.services/curtain) — published per-square-foot curtain and carpet rates, plus regional minimum/logistics notes.

[4] [Tumbledry, Ambernath Laundry Service](https://tumbledry.in/best-laundry-in-ambernath/) — local service availability and a stated ₹350 free-delivery threshold; city-level pricing varies.
