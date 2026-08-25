# DhobyExpert Operating-Cost Estimate

> **Planning estimate, not a vendor quote.** Provider prices, Indian indirect taxes, exchange rates, and payment contracts can change. Confirm the live checkout and billing screens before purchasing anything.

This estimate covers the current **Next.js + Vercel + Supabase** website and its deferred Razorpay integration. It excludes laundry operations, staff, drivers, bags/packaging, refunds, marketing spend, call-centre support, accounting, and development/maintenance labour.

## Planning assumptions

The rupee examples use an intentionally rounded planning assumption of **₹90 per US dollar**, rather than a live foreign-exchange quote. Vercel Pro and Supabase Pro are the appropriate base configuration for a commercial customer platform: Vercel describes Hobby as personal/non-commercial, and Supabase Free projects pause after one week of inactivity. The current website's map assistance opens an external Maps search and in-app notifications use the existing database, so neither requires a paid map or notification API today.

| Scenario | Vercel | Supabase | Domain/DNS | Estimated website cost |
|---|---:|---:|---:|---:|
| Development/demo only | Hobby: $0 | Free: $0 | Optional | **₹0–₹900/year** plus any domain purchase |
| Recommended customer launch | Pro: $20/mo | Pro: $25/mo | `.in` renewal planning allowance: ₹899/year | **about ₹4,125/month** or **₹49,500/year**, before tax and overages |
| Launch with stronger recovery | Pro: $20/mo | Pro + PITR: $125/mo | ₹899/year | **about ₹13,125/month** or **₹157,500/year**, before tax and overages |

The recommended launch baseline is `$45/month × ₹90 = ₹4,050/month`, plus the annualised `.in` renewal allowance of approximately `₹75/month`. At normal early traffic, the included Vercel Pro and Supabase Pro allowances should cover the application; monitor each dashboard and set spend caps before accepting customers.

## What is included at the recommended launch baseline

| Component | Current price basis | Cost treatment |
|---|---|---|
| Vercel hosting, HTTPS, CDN, functions | Pro is `$20/month`, includes one deploying seat and `$20` monthly usage credit. | Included in the ₹4,125/month baseline. |
| Supabase database, Auth, RLS, storage | Pro is `$25/month`; the included `$10` compute credit covers one Micro instance. Pro also includes daily backups retained for seven days. | Included in the ₹4,125/month baseline. |
| `dhobyexpert.in` domain | Registrar-specific. One current reference lists ₹899/year renewal; first-year promotions may be lower. | Budget ₹900–₹1,500/year, paid separately to the registrar. |
| Custom domain, TLS/HTTPS | Vercel manages HTTPS with the domain connection. | No separate baseline line item. |
| In-app notifications and current map links | No paid external notification or browser map API is used by the current code. | ₹0 incremental cost today. |

## Deferred Razorpay cost

Razorpay is **not active** in the website today, so it adds no current recurring cost. Its official pricing advertises starting at **2%** and the current Razorpay guidance describes a **2% + GST** charge on successful transactions, with no setup fee or AMC. For planning, that is approximately **2.36% of successful payment volume** (`2% × 1.18 GST`). Check the final Razorpay onboarding quote and offer terms before enabling payments; its pricing page also advertises promotional and customised pricing.

| Successful monthly online payment volume | Indicative payment fee at 2% + GST |
|---:|---:|
| ₹1,00,000 | ₹2,360/month |
| ₹5,00,000 | ₹11,800/month |
| ₹10,00,000 | ₹23,600/month |

## Costs to add only when needed

Supabase Point-in-Time Recovery is listed at `$100/month` for each seven-day retention block. Add it before meaningful customer/order volume if a minute-level data recovery objective is important. A custom transactional-email provider, WhatsApp/SMS notifications, route optimisation, advanced map APIs, external monitoring, and larger database compute are separate future decisions—not required by the current implementation and therefore not included above.

## Recommended budget decision

For a real small-business launch, budget **₹5,000–₹6,000 per month before taxes and payment fees**. This provides a buffer above the approximately ₹4,125 baseline for exchange-rate movement, domain renewal, and modest usage. Keep Razorpay separate as a variable cost of about **₹2,360 for every ₹1 lakh** successfully collected online under the stated planning rate.

## References

[1] [Vercel Pricing](https://vercel.com/pricing)

[2] [Vercel Pro Plan](https://vercel.com/docs/plans/pro-plan)

[3] [Supabase Pricing](https://supabase.com/pricing)

[4] [Supabase Billing](https://supabase.com/docs/guides/platform/billing-on-supabase)

[5] [Razorpay Pricing](https://razorpay.com/pricing/)

[6] [Razorpay Payment-Gateway Cost Guide](https://razorpay.com/blog/low-cost-payment-gateway-in-india-the-complete-decision-guide/)

[7] [Hostinger `.in` Domain Pricing Reference](https://www.hostinger.com/in/tld/in-domain)
