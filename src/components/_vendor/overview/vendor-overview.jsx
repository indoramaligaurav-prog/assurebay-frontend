'use client';
import React from 'react';
import NextLink from 'next/link';
import { useSelector } from 'react-redux';
import { useQuery } from '@tanstack/react-query';

// mui
import { Box, Skeleton, Typography } from '@mui/material';

// icons
import { LuPackage, LuMessageSquare, LuBoxes, LuPlus, LuTruck, LuFileText,   LuArrowRight,
  LuChevronUp } from 'react-icons/lu';

// api / helpers
import * as api from 'src/services';
import { useCurrencyFormat } from '@/hooks/use-currency-format';
import { getAssetUrl } from '@/utils/getAssetUrl';
import { initials } from '@/components/_main/messages/shared';

import { ORDER_SUMMARY, NEXT_PAYOUT } from './overview-data';

// tokens (seller dashboard prototype)
const INK = '#20242D';
const MUTED = '#667576';
const LINE = 'rgba(29,29,31,.09)';
const ACTION = '#EF7541';
const CARD = {
  bgcolor: '#fff',
  border: `1px solid ${LINE}`,
  borderRadius: '16px',
  boxShadow: 'rgba(29,29,31,.04) 0 2px 8px',
  minWidth: 0,
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden'
};

const Head = ({ title, children }) => (
  <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2, px: '20px', pt: '20px', pb: '14px' }}>
    <Typography component="h2" sx={{ fontSize: 20, fontWeight: 500, letterSpacing: '-.02em', color: INK, lineHeight: 1.2 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

const TextLink = ({ href, children }) => (
  <Box
    component={NextLink}
    href={href}
    sx={{ fontSize: 13, fontWeight: 500, color: INK, textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { color: ACTION } }}
  >
    {children}
  </Box>
);

const Foot = ({ href, children }) => (
  <Box
    component={NextLink}
    href={href}
    sx={{
      mt: 'auto',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      px: '20px',
      py: '14px',
      borderTop: `1px solid ${LINE}`,
      fontSize: 13.5,
      fontWeight: 500,
      color: INK,
      textDecoration: 'none',
      '&:hover': { bgcolor: '#FAFAFA', color: ACTION }
    }}
  >
    <span>{children}</span>
    <LuArrowRight size={16} />
  </Box>
);

const Badge = ({ n }) =>
  n > 0 ? (
    <Box
      component="span"
      sx={{
        position: 'absolute',
        top: -7,
        right: -9,
        minWidth: 17,
        height: 17,
        px: '4px',
        borderRadius: '9px',
        bgcolor: ACTION,
        color: '#fff',
        fontSize: 11,
        fontWeight: 600,
        display: 'grid',
        placeItems: 'center'
      }}
    >
      {n > 99 ? '99+' : n}
    </Box>
  ) : null;

const Avatar = ({ children, src }) => (
  <Box
    sx={{
      width: 38,
      height: 38,
      flex: 'none',
      borderRadius: '50%',
      bgcolor: '#EEF0F2',
      color: '#505D5E',
      display: 'grid',
      placeItems: 'center',
      fontSize: 12,
      fontWeight: 600,
      overflow: 'hidden'
    }}
  >
    {src ? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : children}
  </Box>
);

const pluralise = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const num = (v) => (Number.isFinite(+v) ? +v : 0);

export default function VendorOverview() {
  const { user } = useSelector((s) => s.user);
  const fCurrency = useCurrencyFormat();
const { currency: cur, baseCurrency } = useSelector((s) => s.settings);
// use the app formatter when it adds a symbol, otherwise fall back to Intl
const money = (v) => {
  const s = fCurrency(v);
  if (typeof s === 'string' && /[^\d.,\s]/.test(s)) return s;
  try {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: cur || baseCurrency || 'INR', maximumFractionDigits: 0 }).format(v);
  } catch {
    return String(v);
  }
};

  // existing queries (same keys as the other vendor pages, so the cache is shared)
  const { data: tier, isPending: tierLoading } = useQuery({ queryKey: ['vendor-tier'], queryFn: api.vendorGetMyTier });
  const { data: analytics, isPending: analyticsLoading } = useQuery({
    queryKey: ['vendor-analytics'],
    queryFn: api.vendorDashboardAnalytics,
    refetchInterval: 30000
  });
  const { data: paymentsRes, isPending: paymentsLoading } = useQuery({
    queryKey: ['vendor-payments'],
    queryFn: api.getVendorPayments,
    retry: false
  });
  const { data: quotesRes, isPending: quotesLoading } = useQuery({
    queryKey: ['vendor-quotes', user?._id],
    queryFn: () => api.getqoutbyvendor(user._id),
    enabled: Boolean(user?._id)
  });
  const { data: lowStockRes, isPending: stockLoading } = useQuery({
    queryKey: ['vendor-low-stock-overview'],
    queryFn: () => api.getVendorLowStockProducts(1)
  });

  // ---- derived ------------------------------------------------------------
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const firstName = user?.firstName || 'there';

  // tier (same logic as SellerTierCard)
  const grades = tier?.grades || [];
  const steps = grades.filter((g) => g.key !== 'review');
  const currentIdx = Math.max(0, steps.findIndex((g) => g._id === tier?.currentId));
  const current = steps[currentIdx];
  const next = steps[currentIdx + 1];
  const completed = tier?.completedOrders || 0;
  const target = next?.eligibility?.minCompletedOrders || 0;
  const SEGMENTS = 5;
 const filled = target
  ? Math.min(SEGMENTS, Math.floor((Math.min(completed, target) / target) * SEGMENTS))
  : 0;

  const stats = analytics?.data || {};
  const toShip = num(stats.totalPendingOrders);

  const quotes = Array.isArray(quotesRes?.data) ? quotesRes.data : [];
  const pendingQuotes = quotes.filter((q) => q.status === 'pending');
  const recentQuotes = [...quotes]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
    .slice(0, 3);

  const lowStock = Array.isArray(lowStockRes?.data) ? lowStockRes.data : [];

  const payments = paymentsRes?.data;
  const pendingAmount = num(payments?.summary?.pendingAmount);
  const failedCount = num(payments?.summary?.failedCount);
  const payoutRows = (payments?.history || []).filter((r) => r.payoutStatus !== 'released' && r.payoutStatus !== 'failed');

  const attention = [
    toShip > 0 && { id: 'orders', title: `${pluralise(toShip, 'order is', 'orders are')} waiting to ship`, sub: 'Open orders and dispatch them', href: '/vendor/orders' },
    pendingQuotes.length > 0 && {
      id: 'quotes',
      title: `${pluralise(pendingQuotes.length, 'quote request needs', 'quote requests need')} a reply`,
      sub: 'Buyers are waiting for your offer',
      href: '/vendor/qouterequest'
    },
    failedCount > 0 && { id: 'payout', title: `${pluralise(failedCount, 'payout', 'payouts')} failed`, sub: 'Check your payment setup', href: '/vendor/payments' },
    lowStock.length > 0 && {
      id: 'stock',
      title: `${pluralise(lowStock.length, 'product is', 'products are')} low on stock`,
      sub: 'Update stock to keep selling',
      href: '/vendor/products'
    }
  ].filter(Boolean);
  const attentionLoading = analyticsLoading || quotesLoading || paymentsLoading || stockLoading;

  const quick = [
    { label: 'Orders', href: '/vendor/orders', icon: <LuPackage size={22} />, badge: toShip },
    { label: 'Messages', href: '/vendor/qouterequest', icon: <LuMessageSquare size={22} />, badge: pendingQuotes.length },
    { label: 'Listings', href: '/vendor/products', icon: <LuBoxes size={22} />, badge: lowStock.length },
    { label: 'Create listing', href: '/vendor/products/add', icon: <LuPlus size={22} />, badge: 0 }
  ];

  const stage = (label, value, icon) => (
    <Box key={label} sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
      <Box sx={{ color: '#8A9496', display: 'flex' }}>{icon}</Box>
      <Box>
        <Typography sx={{ fontSize: 14, color: INK }}>{label}</Typography>
        <Typography sx={{ fontSize: 34, fontWeight: 500, lineHeight: 1.1, letterSpacing: '-.03em', color: INK }}>
          {analyticsLoading ? '–' : value}
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ containerType: 'inline-size', maxWidth: 1400, mx: 'auto' }}>
      {/* hero */}
      <Box sx={{ mb: '22px' }}>
        <Typography component="time" sx={{ display: 'block', fontSize: 13, color: MUTED, mb: '6px' }}>
          {today}
        </Typography>
        <Typography component="h1" sx={{ fontSize: { xs: 30, md: 40 }, fontWeight: 500, letterSpacing: '-.045em', lineHeight: 1.1, color: INK }}>
          Welcome back, {firstName}
        </Typography>
      </Box>

      {/* row 1: tier + quick actions */}
      <Box sx={{ display: 'grid', gap: '20px', mb: '20px', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0,1.62fr) minmax(0,1fr)' } }}>
        
<Box component="section" sx={CARD}>
  <Head title="Seller tier">
    <TextLink href="/vendor/settings">View tier journey →</TextLink>
  </Head>

  <Box
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', sm: 'row' },
      alignItems: { sm: 'center' },
      gap: { xs: 2.5, sm: 3.5 },
      px: '20px',
      pb: '22px',
      flex: 1
    }}
  >
    {tierLoading ? (
      <Skeleton variant="rounded" height={84} sx={{ flex: 1 }} />
    ) : current ? (
      <>
        {/* Current tier */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '17px',
            flex: '0 0 auto'
          }}
        >
          {/* Metallic tier badge */}
          <Box
            sx={{
              width: 68,
              height: 68,
              flex: 'none',
              borderRadius: '50%',
              display: 'grid',
              placeItems: 'center',
              background:
                'linear-gradient(145deg, #FFFFFF 0%, #D9DDE0 35%, #F7F8F9 65%, #BFC5CA 100%)',
              border: '1px solid #C9CED2',
              boxShadow:
                'inset 0 0 0 3px #FFFFFF, inset 0 0 0 5px #D7DBDE, 0 2px 4px rgba(0,0,0,.08)'
            }}
          >
            <Box
              sx={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                background:
                  'linear-gradient(145deg, #F9FAFB, #E1E5E8)',
                border: '1px solid #D0D5D9',
                color: '#77838B'
              }}
            >
              <LuChevronUp size={35} strokeWidth={3} />
            </Box>
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: 27,
                fontWeight: 600,
                letterSpacing: '-.045em',
                lineHeight: 1.15,
                color: INK
              }}
            >
              {current.name}
            </Typography>

            <Typography
              sx={{
                fontSize: 13.5,
                color: MUTED,
                mt: '5px'
              }}
            >
              Tier {String(currentIdx + 1).padStart(2, '0')} of{' '}
              {String(steps.length).padStart(2, '0')}
            </Typography>
          </Box>
        </Box>

        {/* Next tier progress */}
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            borderLeft: {
              sm: `1px solid ${LINE}`
            },
            pl: {
              sm: '28px'
            },
            pt: {
              xs: 2,
              sm: 0
            },
            borderTop: {
              xs: `1px solid ${LINE}`,
              sm: 0
            }
          }}
        >
          {next ? (
            <>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 2,
                  mb: '10px'
                }}
              >
                <Typography
                  sx={{
                    fontSize: 13.5,
                    color: MUTED
                  }}
                >
                  Next tier
                </Typography>

                <Typography
                  sx={{
                    fontSize: 16,
                    fontWeight: 600,
                    color: INK
                  }}
                >
                  {next.name}
                </Typography>
              </Box>

              <Box
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={target}
                aria-valuenow={Math.min(completed, target)}
                sx={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${SEGMENTS}, minmax(0, 1fr))`,
                  gap: '5px'
                }}
              >
                {Array.from({ length: SEGMENTS }).map((_, i) => (
                  <Box
                    key={i}
                    sx={{
                      height: 5,
                      borderRadius: '5px',
                      bgcolor:
                        i < filled ? ACTION : '#E3E5E8',
                      transition: 'background-color .2s ease'
                    }}
                  />
                ))}
              </Box>

              <Typography
                sx={{
                  fontSize: 13.5,
                  color: MUTED,
                  mt: '9px'
                }}
              >
                <Box
                  component="strong"
                  sx={{
                    color: INK,
                    fontWeight: 600
                  }}
                >
                  {Math.min(completed, target)} of {target}
                </Box>{' '}
                completed orders
              </Typography>
            </>
          ) : (
            <Typography sx={{ fontSize: 14, color: MUTED }}>
              You're at the top tier. Keep your standards up to stay here.
            </Typography>
          )}
        </Box>
      </>
    ) : (
      <Typography sx={{ fontSize: 14, color: MUTED }}>
        Tier details are not available yet.
      </Typography>
    )}
  </Box>
</Box>


        <Box component="section" sx={CARD}>
          <Head title="Quick actions" />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: `1px solid ${LINE}`, flex: 1 }}>
            {quick.map((q, i) => (
              <Box
                key={q.label}
                component={NextLink}
                href={q.href}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  px: '20px',
                  py: '15px',
                  fontSize: 14.5,
                  color: INK,
                  textDecoration: 'none',
                  borderLeft: i % 2 ? `1px solid ${LINE}` : 0,
                  borderTop: i > 1 ? `1px solid ${LINE}` : 0,
                  '&:hover': { bgcolor: '#FAFAFA', color: ACTION }
                }}
              >
                <Box sx={{ position: 'relative', display: 'flex', color: i === 3 ? ACTION : '#505D5E' }}>
                  {q.icon}
                  <Badge n={q.badge} />
                </Box>
                <span>{q.label}</span>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* row 2: attention / orders / payout */}
      <Box sx={{ display: 'grid', gap: '20px', mb: '20px', gridTemplateColumns: { xs: '1fr', md: 'repeat(2,minmax(0,1fr))', lg: 'repeat(3,minmax(0,1fr))' } }}>
        <Box component="section" sx={CARD}>
          <Head title="Needs your attention" />
          <Box component="ul" sx={{ listStyle: 'none', m: 0, px: '20px', pb: '8px', flex: 1 }}>
            {attentionLoading ? (
              <Skeleton variant="rounded" height={90} />
            ) : attention.length ? (
              attention.map((a, i) => (
                <Box
                  component="li"
                  key={a.id}
                  sx={{ borderTop: i ? `1px solid ${LINE}` : `1px solid ${LINE}` }}
                >
                  <Box
                    component={NextLink}
                    href={a.href}
                    sx={{ display: 'flex', alignItems: 'center', gap: '13px', py: '13px', textDecoration: 'none', color: INK, '&:hover strong': { color: ACTION } }}
                  >
                    <Avatar>
                      <LuFileText size={17} />
                    </Avatar>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="strong" sx={{ display: 'block', fontSize: 14.5, fontWeight: 500, lineHeight: 1.3 }}>
                        {a.title}
                      </Typography>
                      <Typography component="small" sx={{ display: 'block', fontSize: 12.5, color: MUTED, mt: '2px' }}>
                        {a.sub}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              ))
            ) : (
              <Typography sx={{ fontSize: 14, color: MUTED, py: '14px', borderTop: `1px solid ${LINE}` }}>You're all caught up.</Typography>
            )}
          </Box>
        </Box>

        <Box component="section" sx={CARD}>
          <Head title="Order overview" />
          <Box sx={{ px: '20px', pb: '18px', flex: 1 }}>
            <Box sx={{ display: 'flex', gap: '16px', pb: '18px', borderBottom: `1px solid ${LINE}` }}>
              {stage('To ship', toShip, <LuPackage size={34} strokeWidth={1.3} />)}
              {stage('In transit', ORDER_SUMMARY.inTransit, <LuTruck size={34} strokeWidth={1.3} />)}
            </Box>
            <Typography sx={{ fontSize: 12.5, color: MUTED, mt: '14px', mb: '10px' }}>{ORDER_SUMMARY.periodLabel}</Typography>
            <Box sx={{ display: 'flex', gap: '16px' }}>
              {[
                ['Delivered', ORDER_SUMMARY.delivered],
                ['Cancelled', ORDER_SUMMARY.cancelled],
                ['Returned', ORDER_SUMMARY.returned]
              ].map(([l, v]) => (
                <Box key={l} sx={{ flex: 1 }}>
                  <Typography sx={{ fontSize: 13, color: INK }}>{l}</Typography>
                  <Typography sx={{ fontSize: 20, fontWeight: 500, color: INK }}>{v}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
          <Foot href="/vendor/orders">Manage orders</Foot>
        </Box>

        <Box component="section" sx={CARD}>
          <Head title="Upcoming payout" />
          <Box sx={{ px: '20px', pb: '18px', flex: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 2, pb: '16px', borderBottom: `1px solid ${LINE}` }}>
              <Box>
                {paymentsLoading ? (
                  <Skeleton width={120} height={44} />
                ) : (
                  <Typography sx={{ fontSize: 36, fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1.1, color: INK }}>{money(pendingAmount)}</Typography>
                )}
                <Typography sx={{ fontSize: 13, color: MUTED, mt: '4px' }}>Estimated transfer</Typography>
              </Box>
              {NEXT_PAYOUT.expectedDate && (
                <Box sx={{ textAlign: 'right' }}>
                  <Typography sx={{ fontSize: 13, color: MUTED }}>Expected date</Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 500, color: INK }}>
                    {new Date(NEXT_PAYOUT.expectedDate).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}
                  </Typography>
                </Box>
              )}
            </Box>
            <Typography sx={{ fontSize: 13, color: MUTED, mt: '14px', mb: '8px' }}>
              {payoutRows.length ? `From ${pluralise(payoutRows.length, 'order', 'orders')}` : 'No orders waiting for payout'}
            </Typography>
            {payoutRows.slice(0, 2).map((r) => (
              <Box key={r._id} sx={{ py: '6px' }}>
                <Typography sx={{ fontSize: 14, color: INK }}>
                  <b style={{ fontWeight: 600 }}>{r.orderNo}</b> · {r.productName}
                </Typography>
              </Box>
            ))}
          </Box>
          <Foot href="/vendor/payments">View payout</Foot>
        </Box>
      </Box>

      {/* row 3: inbox + growth */}
      <Box sx={{ display: 'grid', gap: '20px', gridTemplateColumns: { xs: '1fr', lg: 'minmax(0,1.45fr) minmax(0,1fr)' } }}>
        
        <Box component="section" sx={CARD}>
          <Head
            title={
              <>
                Inbox{' '}
                {pendingQuotes.length > 0 && (
                  <Box component="span" sx={{ fontSize: 13, fontWeight: 400, color: MUTED, ml: '8px' }}>
                    {pendingQuotes.length} unread
                  </Box>
                )}
              </>
            }
          >
            <Box sx={{ display: 'flex', gap: '22px' }}>
              <TextLink href="/vendor/qouterequest">Enquiries ({quotes.length})</TextLink>
              <TextLink href="/vendor/qouterequest">All messages →</TextLink>
            </Box>
          </Head>
          <Box sx={{ px: '20px', pb: '8px', flex: 1, borderTop: `1px solid ${LINE}` }}>
            {quotesLoading ? (
              <Skeleton variant="rounded" height={120} sx={{ mt: '14px' }} />
            ) : recentQuotes.length ? (
              recentQuotes.map((q, i) => {
                const who = q.buyer?.firstName || q.user?.firstName || q.product?.title || 'Buyer';
                const when = q.updatedAt || q.createdAt;
                const d = when ? new Date(when) : null;
                const isToday = d && d.toDateString() === new Date().toDateString();
                const stamp = d
                  ? isToday
                    ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
                    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
                  : '';
                const preview =
                  q.status === 'pending' ? 'Waiting for your reply.' : q.status === 'accepted' ? 'Offer accepted.' : `Status: ${q.status}`;
                return (
                  <Box
                    key={q._id}
                    component={NextLink}
                    href="/vendor/qouterequest"
                    sx={{ display: 'flex', gap: '14px', py: '14px', borderTop: i ? `1px solid ${LINE}` : 0, textDecoration: 'none', color: INK, '&:hover strong': { color: ACTION } }}
                  >
                    <Avatar>{initials(who)}</Avatar>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Typography component="strong" noWrap sx={{ fontSize: 14.5, fontWeight: 600 }}>{who}</Typography>
                        {q.status === 'pending' && (
                          <Box component="span" sx={{ fontSize: 11, px: '6px', borderRadius: '4px', bgcolor: '#FFF2CC', color: '#7A5A00' }}>Unread</Box>
                        )}
                        <Typography component="span" sx={{ ml: 'auto', fontSize: 12.5, color: MUTED, whiteSpace: 'nowrap' }}>{stamp}</Typography>
                      </Box>
                      <Typography noWrap sx={{ fontSize: 14, color: INK, mt: '3px' }}>
                        Quote request{q.product?.title ? ` for ${q.product.title}` : ''}
                      </Typography>
                      <Typography noWrap sx={{ fontSize: 13, color: MUTED, mt: '1px' }}>
                        {q.quantity ? `${q.quantity} ${q.quantity === 1 ? 'unit' : 'units'} requested. ` : ''}
                        {preview}
                      </Typography>
                    </Box>
                  </Box>
                );
              })
            ) : (
              <Typography sx={{ fontSize: 14, color: MUTED, py: '14px' }}>No quote requests yet.</Typography>
            )}
          </Box>
        </Box>


        <Box component="section" sx={CARD}>
          <Head title="Growth opportunities">
            <TextLink href="/vendor/products">All listings →</TextLink>
          </Head>
          <Box sx={{ px: '20px', pb: '8px', flex: 1 }}>
            {stockLoading ? (
              <Skeleton variant="rounded" height={120} />
            ) : lowStock.length ? (
              lowStock.slice(0, 3).map((p) => (
                <Box key={p._id || p.slug} sx={{ display: 'flex', alignItems: 'center', gap: '14px', py: '14px', borderTop: `1px solid ${LINE}` }}>
                  <Box sx={{ width: 44, height: 44, flex: 'none', borderRadius: '8px', bgcolor: '#F1F2F3', overflow: 'hidden' }}>
                    {p.images?.[0]?.url && <img src={getAssetUrl(p.images[0].url)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography noWrap sx={{ fontSize: 14.5, fontWeight: 500, color: INK }}>
                      {p.name || p.title}
                    </Typography>
                    <Typography sx={{ fontSize: 13, color: MUTED }}>
                      {num(p.stock) > 0 ? `${p.stock} left in stock` : 'Out of stock'}
                    </Typography>
                  </Box>
                  <Box
                    component={NextLink}
                    href={p.slug ? `/vendor/products/${p.slug}` : '/vendor/products'}
                    sx={{ fontSize: 13, fontWeight: 500, color: INK, textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { color: ACTION } }}
                  >
                    Update stock ›
                  </Box>
                </Box>
              ))
            ) : (
              <Typography sx={{ fontSize: 14, color: MUTED, py: '14px', borderTop: `1px solid ${LINE}` }}>Nothing to improve right now.</Typography>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
