# Visual QA Notes

## 2026-08-24 preview pass

The desktop preview confirmed that the home, booking, tracking, and contact pages render as a coherent Aqueous Atelier system with clear hierarchy, visible demo disclosures, and no apparent desktop layout overflow. The original three service visual requests returned unavailable-image placeholders, so their URLs were replaced with a new service visual set.

The first mobile full-page capture returned blank frames for the home and booking pages, while the services capture did not complete because the Vite service had stopped. Restarting the development server resolved the issue. The recovered mobile preview confirmed the intended single-column layout, mobile navigation, stacked booking summary, service cards, and no apparent horizontal overflow. The replacement service visuals are now displaying correctly. Production TypeScript and build checks completed successfully before the mobile pass.
