/* =============================================================
   TOS TOV AS A TRAVEL AGENCY: your business settings
   The traveller pays Tos Tov once; Tos Tov then books the flights
   (automatically, through Duffel) and the hotels, restaurant
   tables and entrance tickets (by hand, from /admin/orders).
   Change these numbers to suit your business.
   ============================================================= */
export const agency = {
  /** Your service fee, as a percentage of everything in the order (0 = no fee). */
  serviceFeePercent: 0,
  /** What you charge to reserve one restaurant table, in US$ (0 = free; the meal is paid at the restaurant). */
  tableFeeUsd: 0,
  /** Shown to travellers after they pay. */
  promise: "Our team books each hotel, table and ticket for you and emails every confirmation to you.",
};
