/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  API REFERENCE: vendor Overview page
 * ─────────────────────────────────────────────────────────────────────────────
 *  Already live (used as-is by vendor-overview.jsx):
 *    GET /vendor/tier               -> { grades[], currentId, completedOrders }    (['vendor-tier'])
 *    GET /vendor/dashboard-analytics-> { data: { totalPendingOrders, ... } }       (['vendor-analytics'])
 *    GET /vendor/payments           -> { data: { payoutsEnabled, summary:{pendingAmount,...}, history[] } }
 *    GET /getqoutbyvendor/:vendorId -> { data: [ { _id, status, quantity, product:{title,image}, createdAt } ] }
 *    GET /vendor/low-stock-products -> { data: [ product ] }
 *
 *  Not available yet (static below). Replace each constant with the response of
 *  the endpoint named above it, keeping the same shape, and nothing else in the
 *  component needs to change:
 *
 *    GET /vendor/orders/summary
 *      -> { data: { inTransit, delivered, cancelled, returned, periodLabel } }
 *
 *    GET /vendor/payouts/next
 *      -> { data: { expectedDate: ISO string | null } }
 * ─────────────────────────────────────────────────────────────────────────────
 */

// GET /vendor/orders/summary
export const ORDER_SUMMARY = {
  inTransit: 0,
  delivered: 0,
  cancelled: 0,
  returned: 0,
  periodLabel: 'This month'
};

// GET /vendor/payouts/next
export const NEXT_PAYOUT = {
  expectedDate: null
};
