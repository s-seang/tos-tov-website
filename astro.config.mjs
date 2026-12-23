// @ts-check
import { defineConfig, envField } from "astro/config";
import node from "@astrojs/node";

// Pages are built ahead of time as before. The adapter only runs the few
// routes in src/pages/api/ (flight search and checkout), which need secret keys.
export default defineConfig({
  adapter: node({ mode: "standalone" }),
  env: {
    schema: {
      // Duffel: live flight offers and tickets (a duffel_test_… token uses test mode)
      DUFFEL_ACCESS_TOKEN: envField.string({ context: "server", access: "secret", optional: true }),
      // Stripe: card payments (an sk_test_… key uses test mode: no real money)
      STRIPE_SECRET_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      // Google Maps Places API (New): opening hours, phone and website of each place
      GOOGLE_MAPS_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      // Password for the team's order list at /admin/orders (user name: admin)
      ADMIN_PASSWORD: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },
});
