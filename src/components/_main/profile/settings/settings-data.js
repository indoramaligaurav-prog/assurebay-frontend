/* ============================================================================
 * ACCOUNT SETTINGS · DATA + API REFERENCE
 * ----------------------------------------------------------------------------
 * Everything below marked STATIC has no backend yet. Each static block is
 * written in the exact JSON shape the future endpoint should return, so wiring
 * it later means: replace the constant with a useQuery/useMutation and delete
 * the `staticSettingsApi` stub. The UI does not need to change.
 *
 * ── ALREADY DYNAMIC (existing services, nothing to build) ────────────────────
 *  GET  /users/profile            api.getProfile
 *       → { data: { _id, username, firstName, lastName, email, phone, gender,
 *                   about, cover: { _id, url }, address, city, state, country,
 *                   zip, isVerified, role: ['user'|'vendor'|'admin'],
 *                   accountType?: 'individual' | 'business'   ← OPTIONAL, see below } }
 *  PUT  /users/profile            api.updateProfile   (full profile payload)
 *  PUT  /users/change-password    api.changePassword  (AccountChangePassword form)
 *  POST /auth/resend-otp          api.resendOTP       (Verify email)
 *  GET  vendor tier               api.vendorGetMyTier (SellerTierCard, vendors only)
 *  Display currency               redux `currency.code` + localStorage via useGeoPrefs
 *
 * ── STATIC · TO BUILD LATER ──────────────────────────────────────────────────
 *  1. accountType (field on the profile response)
 *       "accountType": "individual" | "business"          // fixed at sign-up
 *     Until it exists, getAccountType() falls back to the user's role.
 *
 *  2. Address book            GET    /users/addresses   (services already exist:
 *                             POST   /users/addresses    getAddress / createAddress /
 *                             PUT    /users/addresses/:id updateAddress / deleteAddress)
 *       → { data: [ {
 *            "_id": "665f1c…",
 *            "label": "Home",                 // optional, ≤ 40 chars
 *            "recipient": "Aniket Singh",
 *            "company": "",                   // optional
 *            "phone": "+91 98765 43210",
 *            "line1": "12 MG Road",
 *            "line2": "",                     // optional
 *            "city": "Pune",
 *            "region": "Maharashtra",         // state / province
 *            "postal": "411001",
 *            "country": "India",
 *            "instructions": "",              // optional, ≤ 300 chars
 *            "isDefaultDelivery": true,
 *            "isDefaultBilling": true
 *          } ] }
 *     NOTE: the profile's own address/city/state/country/zip stay as the
 *     "Primary address" and are saved through PUT /users/profile.
 *
 *  3. Email notification preferences
 *       GET /users/notification-preferences
 *       → { data: [ { "key": "orders", "title": "...", "description": "...",
 *                     "enabled": true } ] }
 *       PUT /users/notification-preferences
 *       ← { preferences: { orders: true, messages: true, offers: true,
 *                          support: true, marketing: false } }
 *
 *  4. Security status
 *       GET /users/security
 *       → { data: { emailVerified: false, phoneVerified: false,
 *                   twoStep: { enabled: false, method: null | "authenticator" },
 *                   lastPasswordChange: "2026-10-02T09:12:00Z" | null } }
 *
 *  5. Signed-in devices
 *       GET    /users/sessions
 *       → { data: [ { "_id": "s1", "device": "Chrome on Windows",
 *                     "location": "Pune, India", "lastActive": "2026-12-09T03:20:00Z",
 *                     "current": true } ] }
 *       DELETE /users/sessions            (sign out all other devices)
 *
 *  6. Data export     POST /users/data-export     → { message: "…we'll email you" }
 *  7. Account closure POST /users/delete-request  ← { reason?: string }
 * ========================================================================== */

// ── 2. STATIC · address book (extra addresses besides the profile address) ────
export const ADDRESS_BOOK = [];

// ── 3. STATIC · email notification preferences ───────────────────────────────
export const NOTIFICATION_PREFERENCES = [
  { key: 'orders', title: 'Order & delivery updates', description: 'Purchase confirmations, order progress and delivery information.', enabled: true },
  { key: 'messages', title: 'Seller replies', description: 'Updates when a seller responds to your conversation.', enabled: true },
  { key: 'offers', title: 'Seller offers', description: 'Prices and terms shared by sellers for products you’re interested in.', enabled: true },
  { key: 'support', title: 'Wreeo & support updates', description: 'Replies to support queries and messages from Wreeo.', enabled: true },
  { key: 'marketing', title: 'News & promotions', description: 'Optional product suggestions, announcements and offers from Wreeo.', enabled: false }
];

// ── 4. STATIC · security status (email verification is dynamic: user.isVerified)
export const SECURITY_STATUS = {
  phoneVerified: false,
  twoStep: { enabled: false, method: null },
  lastPasswordChange: null
};

// ── 5. STATIC · signed-in devices ────────────────────────────────────────────
export const SIGNED_IN_DEVICES = [
  { _id: 'current', device: 'This browser', location: 'Current session', lastActive: null, current: true }
];

// ── 1. accountType helper ────────────────────────────────────────────────────
export const getAccountType = (user) => {
  if (user?.accountType) return user.accountType === 'business' ? 'Business' : 'Individual';
  return user?.role?.includes('vendor') ? 'Business' : 'Individual';
};

// ── Shown under static-backed sections until their API exists. Delete with the stub.
export const STATIC_NOTE = 'Saved for this session only.';

/* Stub that mimics the future API. Swap each function for the real service
 * (same arguments, same return shape) and remove STATIC_NOTE usage. */
const wait = (ms = 300) => new Promise((r) => setTimeout(r, ms));
export const staticSettingsApi = {
  saveNotifications: async (preferences) => { await wait(); return { success: true, preferences }; },
  saveAddress: async (address) => { await wait(); return { success: true, data: { ...address, _id: address._id || `local-${Date.now()}` } }; },
  removeAddress: async (id) => { await wait(); return { success: true, id }; }
};

export const SETTINGS_TABS = [
  { id: 'profile', label: 'Profile' },
  { id: 'addresses', label: 'Addresses & delivery' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'security', label: 'Security' }
];
