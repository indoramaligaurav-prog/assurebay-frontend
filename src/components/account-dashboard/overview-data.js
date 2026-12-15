/* ============================================================================
 * BUYER OVERVIEW · DATA + API REFERENCE
 * ----------------------------------------------------------------------------
 * ── ALREADY DYNAMIC (existing services, same query keys as Orders / Messages) ─
 *  Orders        api.getUserInvoice('?page=1')   key ['user-invoice','1']
 *                api.getUserOrderById(id)        key ['user-invoice-details','1',ids]
 *                Used fields: order._id, orderNo, total, currency, conversionRate,
 *                items[].productName / imageUrl / quantity / vendorStatus,
 *                items[].expectedDelivery | estimatedDelivery | expectedDate
 *  Enquiries     api.getqoutbyuser(user._id)     → { data: [ quote ] }
 *                Used fields: quote._id, status, quantity, lastMessageAt,
 *                product.title / vendorName / image | images[0].url | cover.url,
 *                lastMessage.senderType ('vendor' | 'seller' | 'buyer')
 *  Support       api.userGetMySupportTickets({}) key ['user-support-tickets']
 *                → { tickets: [ { _id, subject, status, lastMessagePreview,
 *                                 lastMessageAt, lastMessageByRole } ] }
 *  Wishlist      api.getWishlist()  /  api.updateWishlist(pid)  (heart button)
 *
 * ── API FIELDS THAT WOULD IMPROVE THE PAGE (optional, all fall back safely) ──
 *  1. Total number of orders on the invoice list response
 *       GET /user/invoice → { data: [...], "total": 42 }
 *     Without it, "My orders" counts the orders on page 1 only.
 *  2. Product image on quotes:  quote.product.image  (string URL)
 *  3. Who wrote last on quotes: quote.lastMessage.senderType  (already used)
 *
 * ── STATIC · TO BUILD LATER ──────────────────────────────────────────────────
 *  Recently viewed products (currently stored in this browser, see below)
 *       GET  /users/recently-viewed
 *       → { data: [ {
 *            "_id": "665f1c…",             // product id (used by the wishlist)
 *            "slug": "centrifugal-pump",   // used for /product/[slug]
 *            "name": "Centrifugal pump",
 *            "image": "https://…/pump.jpg",
 *            "seller": "Flow Parts Supply",
 *            "condition": "New",           // optional
 *            "price": 2800,                // null → shows "Price on request"
 *            "currency": "INR"
 *          } ] }                            // newest first, max 8
 *       POST /users/recently-viewed   ← { "pid": "665f1c…" }
 * ========================================================================== */

/* Third panel in the top row. Product enquiries take the place of the
 * prototype's "Seller offers" panel. Set to false to give My orders the width. */
export const SHOW_ENQUIRIES_PANEL = true;

/* STATIC fallback: shown when this browser has no recently viewed products yet.
 * Keep [] to show the empty message, or paste items in the shape documented above. */
export const RECENTLY_VIEWED = [];

/* ── Recently viewed, stored in this browser until the API above exists ─────
 * Call recordRecentlyViewed() once from the product page after the product loads:
 *
 *   import { recordRecentlyViewed } from '@/components/account-dashboard/overview-data';
 *   useEffect(() => {
 *     if (product?._id) recordRecentlyViewed({
 *       _id: product._id, slug: product.slug, name: product.name,
 *       image: product.images?.[0]?.url, seller: product.vendor?.shopName,
 *       condition: product.condition, price: product.price, currency: product.currency
 *     });
 *   }, [product?._id]);
 */
const RECENT_KEY = 'wreeo_recently_viewed';
const RECENT_MAX = 8;

export const readRecentlyViewed = () => {
  try {
    const list = JSON.parse(window.localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const recordRecentlyViewed = (product) => {
  if (!product?._id) return;
  try {
    const next = [product, ...readRecentlyViewed().filter((p) => p?._id !== product._id)].slice(0, RECENT_MAX);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: ignore */
  }
};

/* ── Messages panel ─────────────────────────────────────────────────────────── */

// Support filter chips in the Messages panel. Every ticket status maps to one bucket.
export const SUPPORT_FILTERS = ['All', 'Open', 'In progress', 'Awaiting'];

export const supportBucket = (status = '') => {
  if (status === 'open') return 'Open';
  if (status === 'awaiting_reply' || status === 'awaiting_vendor_response') return 'Awaiting';
  if (status === 'resolved' || status === 'closed') return 'Resolved';
  return 'In progress'; // in_progress, escalated, awaiting_customer_decision
};

/* One merged list of enquiry chats + support tickets (same rules as the Messages page).
 * `seen` is the map written by the Messages page: { [itemId]: isoDate }. */
export const buildConversations = ({ quotes = [], tickets = [], seen = {} }) => {
  const chats = quotes.map((q) => {
    const lastFrom = q.lastMessage?.senderType || q.lastMessageSenderType || q.lastMessageBy;
    return {
      id: `q-${q._id}`,
      type: 'chat',
      name: q.product?.vendorName || q.vendor?.name || q.product?.vendor?.shopName || 'Seller',
      context: `Product enquiry · ${q.product?.title || 'Product'}`,
      preview: q.lastMessage?.messageText || q.lastMessagePreview || `Quantity: ${q.quantity}`,
      date: q.lastMessageAt || q.updatedAt || q.createdAt,
      newActivity: lastFrom === 'vendor' || lastFrom === 'seller'
    };
  });

  const support = tickets.map((t) => ({
    id: `t-${t._id}`,
    type: 'support',
    name: 'Wreeo',
    context: t.subject,
    preview: t.lastMessagePreview || t.subject || 'No messages yet',
    date: t.lastMessageAt || t.updatedAt || t.createdAt,
    status: t.status,
    newActivity: t.lastMessageByRole === 'admin' && t.status !== 'closed'
  }));

  return [...chats, ...support]
    .map((item) => ({
      ...item,
      unread: item.newActivity && (!seen[item.id] || (item.date && new Date(item.date) > new Date(seen[item.id])))
    }))
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
};
