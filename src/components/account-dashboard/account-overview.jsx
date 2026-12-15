'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Skeleton } from '@mui/material';
import { FiFileText, FiHeart, FiHelpCircle, FiMessageCircle, FiShoppingBag, FiTruck } from 'react-icons/fi';

import * as api from 'src/services';
import { getAssetUrl } from '@/utils/getAssetUrl';
import { SUPPORT_STATUS_LABELS } from 'src/constants/support';
import {
  ACCENT, BRAND, CANVAS, HEADER_BG, INK, LINE, MUTED, NEUTRAL, SELECTED,
  getQuoteStatusStyles, initials, readSeen
} from '@/components/_main/messages/shared';
import {
  RECENTLY_VIEWED, SHOW_ENQUIRIES_PANEL, SUPPORT_FILTERS,
  buildConversations, readRecentlyViewed, supportBucket
} from './overview-data';

/* ───────────────────────── order helpers (same rules as the Orders page) ───────────────────────── */

const itemStatus = (item) => (item?.vendorStatus || 'pending').toLowerCase();
const DONE = ['delivered', 'cancelled', 'rejected'];

const isOrderReturned = (o) => (o.status || '').toLowerCase() === 'returned';
const isOrderCancelled = (o) => {
  const items = o.items || [];
  const dead = ['cancelled', 'rejected'];
  return items.length ? items.every((i) => dead.includes(itemStatus(i))) : dead.includes((o.status || '').toLowerCase());
};
const isOrderDelivered = (o) => {
  const items = o.items || [];
  return items.length ? items.every((i) => i.vendorStatus === 'delivered') : (o.status || '').toLowerCase() === 'delivered';
};
const isOrderActive = (o) => {
  if (isOrderReturned(o) || isOrderCancelled(o)) return false;
  const items = o.items || [];
  return items.length
    ? items.some((i) => !DONE.includes(itemStatus(i)))
    : !['delivered', 'cancelled', 'returned'].includes((o.status || '').toLowerCase());
};

const expectedDate = (o) => {
  const dates = (o.items || [])
    .map((i) => i.expectedDelivery || i.estimatedDelivery || i.expectedDate)
    .filter(Boolean)
    .map((d) => new Date(d))
    .filter((d) => !Number.isNaN(d.getTime()));
  return dates.length ? new Date(Math.min(...dates)) : null;
};

const shortDay = (date) => (date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '');

const formatPrice = (amount, currency, conversionRate = 1) => {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: (currency || 'INR').toUpperCase(), minimumFractionDigits: 0, maximumFractionDigits: 2
    }).format(Number(amount || 0) * Number(conversionRate || 1));
  } catch {
    return `${currency || 'INR'} ${Number(amount || 0).toFixed(2)}`;
  }
};

/* Images are stored as relative paths: resolve them against the API like the product card does. */
const assetSrc = (path) => (path ? getAssetUrl(path) : '');
const orderItemImage = (i = {}) => i.imageUrl || i.image?.url || i.image || i.images?.[0]?.url || '';
const quoteImage = (q) => q.product?.image || q.product?.images?.[0]?.url || q.product?.cover?.url || '';

/* ───────────────────────────────── shared UI pieces ───────────────────────────────── */

const cardSx = { bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '24px', overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 };
const linkReset = { color: 'inherit', textDecoration: 'none' };
const actionSx = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 44, px: 1, borderRadius: '6px',
  fontSize: 14, color: INK, textDecoration: 'none', whiteSpace: 'nowrap', '&:hover': { bgcolor: 'rgba(21,23,26,.05)' },
  '&:focus-visible': { outline: `2px solid ${MUTED}`, outlineOffset: '-2px' }
};

function CardHead({ icon: Icon, title, count, href, linkLabel }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, minHeight: 60, px: '14px', py: '10px', bgcolor: NEUTRAL, borderBottom: '1px solid rgba(21,23,26,.08)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
        <Box component="span" sx={{ display: 'grid', placeItems: 'center', width: 30, height: 30, borderRadius: '10px', bgcolor: 'rgba(255,255,255,.32)', color: BRAND, flex: 'none' }}>
          <Icon size={17} aria-hidden="true" />
        </Box>
        <Box component="h2" sx={{ m: 0, fontSize: 18, fontWeight: 500, lineHeight: 1.3, letterSpacing: '-.2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</Box>
        <Box component="span" sx={{ display: 'inline-flex', alignItems: 'center', px: '7px', height: 24, borderRadius: '8px', bgcolor: 'rgba(255,255,255,.36)', fontSize: 13 }}>{count}</Box>
      </Box>
      {href && <Box component={Link} href={href} sx={actionSx}>{linkLabel}</Box>}
    </Box>
  );
}

function Tabs({ label, options, value, onChange }) {
  return (
    <Box role="group" aria-label={label} sx={{ display: 'flex', gap: '18px', px: '14px', borderBottom: '1px solid #EEF0F2', flex: 'none' }}>
      {options.map((o) => {
        const on = value === o;
        return (
          <Box key={o} component="button" type="button" aria-pressed={on} onClick={() => onChange(o)}
            sx={{ position: 'relative', minHeight: 44, px: '2px', border: 0, bgcolor: 'transparent', cursor: 'pointer', font: 'inherit', fontSize: 14,
              color: on ? INK : MUTED, fontWeight: on ? 500 : 400,
              '&::after': on ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: -1, height: 2, borderRadius: 2, bgcolor: BRAND } : undefined,
              '&:hover': { color: INK } }}>
            {o}
          </Box>
        );
      })}
    </Box>
  );
}

function Thumb({ src, size = 60 }) {
  return (
    <Box sx={{ width: size, height: size, borderRadius: '8px', bgcolor: NEUTRAL, overflow: 'hidden', display: 'grid', placeItems: 'center', flex: 'none' }}>
      {src ? <Box component="img" src={assetSrc(src)} alt="" sx={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} />
        : <FiShoppingBag size={22} color="#9AA1A8" aria-hidden="true" />}
    </Box>
  );
}

function EmptyNote({ title, copy }) {
  return (
    <Box sx={{ p: '28px 22px', textAlign: 'center', m: 'auto' }}>
      <Box component="strong" sx={{ display: 'block', fontSize: 15, fontWeight: 500 }}>{title}</Box>
      <Box component="p" sx={{ m: '6px 0 0', color: MUTED, fontSize: 13, lineHeight: 1.6 }}>{copy}</Box>
    </Box>
  );
}

const SkeletonRows = ({ n = 3, h = 56 }) => (
  <Box sx={{ p: '10px 14px' }}>{Array.from({ length: n }).map((_, i) => <Skeleton key={i} variant="rounded" height={h} sx={{ mb: '10px' }} />)}</Box>
);

/* A product row used by both the orders and enquiries panels. */
function ProductRow({ image, name, meta, end, href, actionLabel }) {
  return (
    <Box component="li" sx={{ listStyle: 'none', borderBottom: '1px solid #EEF0F2', '&:last-of-type': { borderBottom: 0 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '60px minmax(0,1fr) auto', alignItems: 'center', gap: '2px 10px', px: '14px', py: '7px', minHeight: 74 }}>
        <Box sx={{ gridRow: '1 / span 3' }}><Thumb src={image} /></Box>
        <Box component="strong" title={name} sx={{ fontSize: 14, fontWeight: 500, lineHeight: '18px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</Box>
        <Box component="span" title={meta} sx={{ gridColumn: 2, color: MUTED, fontSize: 12, lineHeight: '16px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{meta}</Box>
        <Box sx={{ gridColumn: 2, fontSize: 14, fontWeight: 500, lineHeight: '18px' }}>{end}</Box>
        <Box component={Link} href={href} aria-label={`${actionLabel}: ${name}`} sx={{ ...actionSx, gridColumn: 3, gridRow: '1 / span 3' }}>{actionLabel}</Box>
      </Box>
    </Box>
  );
}

const listSx = { m: 0, p: 0, overflowY: 'auto', flex: 1, minHeight: 0 };

/* ─────────────────────────────────── stat tiles ─────────────────────────────────── */

function Pulse({ tiles }) {
  return (
    <Box component="section" aria-label="Your buying activity" data-top data-pulse
      sx={{ gridArea: 'summary', bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '20px', p: '8px', display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '9px' }}>
      {tiles.map(({ label, value, note, icon: Icon, href }) => (
        <Box key={label} component={Link} href={href}
          sx={{ ...linkReset, position: 'relative', display: 'flex', flexDirection: 'column', gap: '6px', p: '14px', minHeight: 126, bgcolor: NEUTRAL, borderRadius: '14px', '&:hover': { bgcolor: '#F1F3F6' }, '&:focus-visible': { outline: `2px solid ${MUTED}`, outlineOffset: 2 } }}>
          <Box component="span" sx={{ pr: '28px', fontSize: 16, lineHeight: '24px', minHeight: 48 }}>{label}</Box>
          <Box component="span" sx={{ position: 'absolute', top: 14, right: 14, color: BRAND, display: 'grid' }}><Icon size={20} aria-hidden="true" /></Box>
          <Box component="strong" sx={{ fontSize: 36, fontWeight: 500, lineHeight: '42px', letterSpacing: '-1.2px', fontVariantNumeric: 'tabular-nums' }}>{value}</Box>
          <Box component="span" sx={{ pt: '4px', color: MUTED, fontSize: 14, lineHeight: '22px' }}>{note}</Box>
        </Box>
      ))}
    </Box>
  );
}

/* ───────────────────────────────────── panels ───────────────────────────────────── */

const ORDER_TABS = ['All', 'In progress', 'Delivered'];

function OrdersPanel({ orders, total, loading }) {
  const [tab, setTab] = useState('All');
  const shown = orders.filter((o) => (tab === 'All' ? true : tab === 'Delivered' ? isOrderDelivered(o) : isOrderActive(o)));
  return (
    <Box component="section" aria-label="My orders" data-top sx={{ ...cardSx, gridArea: 'orders' }}>
      <CardHead icon={FiShoppingBag} title="My orders" count={tab === 'All' ? total : shown.length} href="/profile/orders" linkLabel="View all" />
      <Tabs label="Filter orders" options={ORDER_TABS} value={tab} onChange={setTab} />
      {loading ? <SkeletonRows /> : shown.length ? (
        <Box component="ul" aria-label="My orders" tabIndex={0} sx={listSx}>
          {shown.map((o) => {
            const items = o.items || [];
            const first = items[0] || {};
            const qty = items.reduce((s, i) => s + Number(i.quantity || 1), 0) || 1;
            const more = items.length > 1 ? ` + ${items.length - 1} more` : '';
            return (
              <ProductRow key={o._id} image={orderItemImage(first)} name={`${first.productName || 'Order'}${more}`}
                meta={`${o.orderNo} · Qty ${qty}`} end={formatPrice(o.total, o.currency, o.conversionRate)}
                href={`/order/${o._id}`} actionLabel="View order" />
            );
          })}
        </Box>
      ) : (
        <EmptyNote title={tab === 'In progress' ? 'No orders in progress' : tab === 'Delivered' ? 'No delivered orders yet' : 'No orders yet'} copy="Your purchases will appear here." />
      )}
    </Box>
  );
}

const ENQUIRY_TABS = ['All', 'Replied'];

function EnquiriesPanel({ quotes, repliedIds, loading }) {
  const [tab, setTab] = useState('All');
  const shown = quotes.filter((q) => (tab === 'All' ? true : repliedIds.has(`q-${q._id}`)));
  return (
    <Box component="section" aria-label="Product enquiries" data-top sx={{ ...cardSx, gridArea: 'offers' }}>
      <CardHead icon={FiFileText} title="Product enquiries" count={shown.length} href="/profile/messages" linkLabel="View all" />
      <Tabs label="Filter product enquiries" options={ENQUIRY_TABS} value={tab} onChange={setTab} />
      {loading ? <SkeletonRows /> : shown.length ? (
        <Box component="ul" aria-label="Product enquiries" tabIndex={0} sx={listSx}>
          {shown.map((q) => {
            const st = getQuoteStatusStyles(q.status);
            return (
              <ProductRow key={q._id} image={quoteImage(q)} name={q.product?.title || 'Product'}
                meta={`${q.product?.vendorName || q.vendor?.name || 'Seller'} · Qty ${q.quantity ?? 1}`}
                end={<Box component="span" sx={{ display: 'inline-flex', px: '7px', py: '2px', borderRadius: '5px', fontSize: 12, fontWeight: 400, textTransform: 'capitalize', ...st }}>{q.status || 'pending'}</Box>}
                href={`/profile/messages?open=q-${q._id}`} actionLabel="Open" />
            );
          })}
        </Box>
      ) : (
        <EmptyNote title={tab === 'Replied' ? 'No seller replies yet' : 'No product enquiries yet'} copy="Seller prices for your enquiries will appear here." />
      )}
    </Box>
  );
}

const CHAT_FILTERS = ['All', 'Unread'];

const statusChip = (status) => {
  const bucket = supportBucket(status);
  const tone = bucket === 'Awaiting' ? { bgcolor: '#FFF0E9', color: '#B4501F' } : bucket === 'Resolved' ? { bgcolor: '#F2F7F5', color: '#18794E' } : { bgcolor: NEUTRAL, color: INK };
  return { label: SUPPORT_STATUS_LABELS[status] || status || 'Open', tone };
};

function MessagesPanel({ items, loading }) {
  const [kind, setKind] = useState('chats');
  const [filter, setFilter] = useState('All');
  const support = kind === 'support';

  const pool = support ? items.filter((i) => i.type === 'support') : items;
  const filters = support ? SUPPORT_FILTERS : CHAT_FILTERS;
  const countFor = (f) => (support
    ? (f === 'All' ? pool.length : pool.filter((i) => supportBucket(i.status) === f).length)
    : (f === 'All' ? pool.length : pool.filter((i) => i.unread).length));
  const shown = pool.filter((i) => (filter === 'All' ? true : support ? supportBucket(i.status) === filter : i.unread));

  const switchKind = (k) => { setKind(k); setFilter('All'); };

  const tabBtn = (id, label, Icon) => {
    const on = kind === id;
    return (
      <Box key={id} component="button" type="button" role="tab" aria-selected={on} onClick={() => switchKind(id)}
        sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '7px', minHeight: 44, px: '2px', border: 0, bgcolor: 'transparent', cursor: 'pointer', font: 'inherit', fontSize: 14,
          color: on ? INK : MUTED, fontWeight: on ? 500 : 400,
          '& svg': { color: on ? BRAND : MUTED },
          '&::after': on ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, borderRadius: 2, bgcolor: BRAND } : undefined }}>
        <Icon size={16} aria-hidden="true" />{label}
      </Box>
    );
  };

  return (
    <Box component="section" aria-label="Messages" sx={{ ...cardSx, gridArea: 'messages' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 20px', px: '18px', minHeight: 58, bgcolor: HEADER_BG, borderBottom: `1px solid ${LINE}` }}>
        <Box component="h2" sx={{ m: 0, fontSize: 18, fontWeight: 500, letterSpacing: '-.2px', '@container (max-width: 480px)': { flex: 1 } }}>Messages</Box>
        <Box role="group" aria-label={support ? 'Filter support queries' : 'Filter chats'}
          sx={{ display: 'flex', gap: '18px', ml: 'auto', '@container (max-width: 480px)': { order: 3, flexBasis: '100%', ml: 0, mt: '-8px' } }}>
          {filters.map((f) => {
            const on = filter === f;
            return (
              <Box key={f} component="button" type="button" aria-pressed={on} onClick={() => setFilter(f)}
                sx={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '7px', minHeight: 44, px: '2px', border: 0, bgcolor: 'transparent', cursor: 'pointer', font: 'inherit', fontSize: 14,
                  color: on ? INK : MUTED, fontWeight: on ? 500 : 400,
                  '&::after': on ? { content: '""', position: 'absolute', left: 0, right: 0, bottom: 0, height: 2, borderRadius: 2, bgcolor: BRAND } : undefined }}>
                {f}<Box component="span" sx={{ fontSize: 12, color: MUTED, fontWeight: 400 }}>{countFor(f)}</Box>
              </Box>
            );
          })}
        </Box>
        <Box component={Link} href={support ? '/support' : '/profile/messages'} sx={actionSx}>{support ? 'New query' : 'View all'}</Box>
      </Box>

      <Box role="tabpanel" sx={{ maxHeight: 216, minHeight: 72, overflowY: 'auto' }} tabIndex={0} aria-label={support ? 'Support queries' : 'Chats'}>
        {loading ? <SkeletonRows n={2} h={52} /> : shown.length ? shown.map((i) => {
          const chip = i.type === 'support' ? statusChip(i.status) : null;
          return (
            <Box key={i.id} component={Link} href={`/profile/messages?open=${i.id}`} aria-label={`Open ${i.type === 'support' ? 'support query' : 'conversation'}: ${i.name}. ${i.context}`}
              sx={{ ...linkReset, display: 'grid', gridTemplateColumns: '36px minmax(0,1fr) auto 7px', alignItems: 'center', gap: '12px', px: '18px', py: '7px', minHeight: 72, borderBottom: '1px solid #EEF0F2',
                '&:last-of-type': { borderBottom: 0 }, '&:hover': { bgcolor: CANVAS } }}>
              <Box component="span" aria-hidden="true" sx={{ display: 'grid', placeItems: 'center', width: 36, height: 36, borderRadius: '12px', bgcolor: SELECTED, color: ACCENT, fontSize: 11, fontWeight: 500 }}>
                {i.type === 'support' ? 'W' : initials(i.name)}
              </Box>
              <Box component="span" sx={{ minWidth: 0 }}>
                <Box component="span" sx={{ display: 'flex', alignItems: 'baseline', gap: '10px', minWidth: 0 }}>
                  <Box component="strong" sx={{ fontSize: 16, fontWeight: 500, lineHeight: '22px', whiteSpace: 'nowrap' }}>{i.name}</Box>
                  <Box component="span" sx={{ color: MUTED, fontSize: 13, lineHeight: '20px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', '@container (max-width: 480px)': { display: 'none' } }}>{i.context}</Box>
                </Box>
                <Box component="span" sx={{ display: 'block', color: MUTED, fontSize: 14, lineHeight: '20px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i.preview}</Box>
              </Box>
              <Box component="span" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                <Box component="small" sx={{ color: MUTED, fontSize: 12 }}>{shortDay(i.date)}</Box>
                {chip ? <Box component="span" sx={{ px: '8px', py: '3px', borderRadius: '6px', fontSize: 12, fontWeight: 500, lineHeight: '18px', ...chip.tone }}>{chip.label}</Box>
                  : i.unread ? <Box component="span" sx={{ px: '8px', py: '3px', borderRadius: '6px', fontSize: 12, fontWeight: 500, lineHeight: '18px', bgcolor: NEUTRAL }}>New reply</Box> : null}
              </Box>
              {i.unread ? <Box component="span" aria-label="Unread" sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: BRAND }} /> : <span />}
            </Box>
          );
        }) : (
          <EmptyNote
            title={support ? (filter === 'All' ? 'No support queries yet' : `No ${filter.toLowerCase()} queries`) : filter === 'Unread' ? 'You’re all caught up' : 'No conversations yet'}
            copy={support ? 'Your conversations with Wreeo Support will appear here.' : 'Messages from sellers and Wreeo will appear here.'} />
        )}
      </Box>

      <Box role="tablist" aria-label="Messages" sx={{ display: 'flex', gap: '24px', px: '18px', minHeight: 45, bgcolor: CANVAS, borderTop: `1px solid ${LINE}` }}>
        {tabBtn('chats', 'Chats', FiMessageCircle)}
        {tabBtn('support', 'Support queries', FiHelpCircle)}
      </Box>
    </Box>
  );
}

function RecentlyViewed({ products, loading }) {
  const queryClient = useQueryClient();
  const { user } = useSelector((state) => state.user);

  const { data: wishlist } = useQuery({
    queryKey: ['user-wishlist'],
    queryFn: api.getWishlist,
    enabled: Boolean(user?._id),
    retry: false
  });
  const saved = new Set((wishlist?.data || []).map((w) => String(typeof w === 'string' ? w : w?._id)));

  const { mutate: toggle, variables, isPending } = useMutation({
    mutationFn: api.updateWishlist,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user-wishlist'] })
  });

  return (
    <Box component="section" aria-labelledby="ov-viewed" sx={{ ...cardSx, gridArea: 'viewed', p: { xs: '19px 17px', sm: '26px' }, gap: '20px' }}>
      <Box component="h2" id="ov-viewed" sx={{ m: 0, fontSize: 20, fontWeight: 500, lineHeight: '28px', letterSpacing: '-.3px' }}>Recently viewed</Box>
      {loading ? <Skeleton variant="rounded" height={260} /> : products.length ? (
        <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: '18px', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', '@container (max-width: 840px)': { gridTemplateColumns: 'repeat(2,minmax(0,1fr))' } }}>
          {products.slice(0, 4).map((p) => {
            const on = saved.has(String(p._id)) !== (isPending && variables === p._id);
            return (
              <Box component="li" key={p._id} sx={{ position: 'relative', border: `1px solid ${LINE}`, borderRadius: '11px', overflow: 'hidden', bgcolor: '#fff' }}>
                <Box component={Link} href={`/product/${p.slug || p._id}`} aria-label={`View ${p.name}`} sx={{ ...linkReset, display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <Box sx={{ aspectRatio: '1 / 1', bgcolor: NEUTRAL, display: 'grid', placeItems: 'center' }}>
                    {p.image ? <Box component="img" src={assetSrc(p.image)} alt="" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }} /> : <FiShoppingBag size={32} color="#9AA1A8" aria-hidden="true" />}
                  </Box>
                  <Box component="span" sx={{ display: 'flex', flexDirection: 'column', p: '14px 16px 16px', flex: 1 }}>
                    <Box component="span" sx={{ fontSize: 16, fontWeight: 500, lineHeight: '24px', minHeight: 48, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.name}</Box>
                    {p.seller && <Box component="span" sx={{ mt: '2px', color: MUTED, fontSize: 13, lineHeight: '20px' }}>{p.seller}</Box>}
                    {p.condition && <Box component="span" sx={{ mt: '6px', color: MUTED, fontSize: 12, lineHeight: '20px' }}>{p.condition}</Box>}
                    <Box component="span" sx={{ mt: 'auto', pt: '10px', fontSize: 18, fontWeight: 500, lineHeight: '26px' }}>
                      {Number.isFinite(p.price) ? formatPrice(p.price, p.currency) : 'Price on request'}
                    </Box>
                  </Box>
                </Box>
                <Box component="button" type="button" aria-pressed={on} aria-label={`${on ? 'Remove' : 'Save'} ${p.name} ${on ? 'from' : 'to'} wishlist`}
                  onClick={() => toggle(p._id)}
                  sx={{ position: 'absolute', top: 10, right: 10, display: 'grid', placeItems: 'center', width: 44, height: 44, border: `1px solid ${LINE}`, borderRadius: '6px', bgcolor: '#fff', color: BRAND, cursor: 'pointer', '&:hover': { bgcolor: NEUTRAL } }}>
                  <FiHeart size={20} fill={on ? 'currentColor' : 'none'} aria-hidden="true" />
                </Box>
              </Box>
            );
          })}
        </Box>
      ) : (
        <Box component="p" sx={{ m: 0, color: MUTED, fontSize: 14 }}>Your recently viewed products will appear here.</Box>
      )}
    </Box>
  );
}

function StartCard() {
  return (
    <Box component="section" data-top sx={{ ...cardSx, gridArea: 'start', justifyContent: 'center', p: { xs: '24px 20px', sm: '36px' }, gap: '12px', alignItems: 'flex-start' }}>
      <Box component="h2" sx={{ m: 0, fontSize: 24, fontWeight: 500, letterSpacing: '-.4px' }}>Find what you need.</Box>
      <Box component="p" sx={{ m: 0, color: MUTED, fontSize: 14, lineHeight: 1.7, maxWidth: 520 }}>Your orders, messages and product enquiries will be organised here.</Box>
      <Box component={Link} href="/products" sx={{ ...actionSx, mt: '8px', px: 2.5, bgcolor: '#F28748', color: '#fff', fontWeight: 500, '&:hover': { bgcolor: BRAND } }}>Explore the marketplace</Box>
    </Box>
  );
}

/* ─────────────────────────────────── the page ─────────────────────────────────── */

export default function AccountOverview() {
  const { user } = useSelector((state) => state.user);

  /* orders: same queries (and cache keys) as the Orders page, first page only */
  const { data: invoiceResponse, isPending: invoicesLoading, isError: invoicesError } = useQuery({
    queryKey: ['user-invoice', '1'],
    queryFn: () => api.getUserInvoice('?page=1'),
    retry: false
  });
  const invoiceOrders = Array.isArray(invoiceResponse?.data) ? invoiceResponse.data : [];
  const { data: orders = [], isPending: detailsPending } = useQuery({
    queryKey: ['user-invoice-details', '1', invoiceOrders.map((o) => o._id)],
    enabled: !invoicesLoading && !invoicesError && invoiceOrders.length > 0,
    retry: false,
    queryFn: async () =>
      Promise.all(
        invoiceOrders.map(async (order) => {
          try {
            const response = await api.getUserOrderById(order._id);
            const details = response?.data || {};
            return { ...order, ...details, items: details.items || order.items || [] };
          } catch {
            return { ...order, items: order.items || [] };
          }
        })
      )
  });
  const ordersLoading = invoicesLoading || (invoiceOrders.length > 0 && detailsPending);
  const totalOrders = Math.max(orders.length, Number(invoiceResponse?.total ?? invoiceResponse?.totalOrders ?? 0) || 0);

  /* product enquiries + support tickets: same sources as the Messages page */
  const { data: quoteResponse, isPending: quotesLoading } = useQuery({
    queryKey: ['user-quotes', user?._id],
    queryFn: () => api.getqoutbyuser(user._id),
    enabled: Boolean(user?._id),
    retry: false
  });
  const quotes = quoteResponse?.data || [];
  const { data: ticketData, isPending: ticketsLoading } = useQuery({
    queryKey: ['user-support-tickets'],
    queryFn: () => api.userGetMySupportTickets({})
  });

  const [seen, setSeen] = useState({});
  useEffect(() => setSeen(readSeen()), []);
  const items = useMemo(() => buildConversations({ quotes, tickets: ticketData?.tickets || [], seen }), [quotes, ticketData, seen]);
  const repliedIds = useMemo(() => new Set(items.filter((i) => i.type === 'chat' && i.newActivity).map((i) => i.id)), [items]);

  /* recently viewed: this browser (see overview-data.js), static fallback */
  const [recent, setRecent] = useState(null);
  useEffect(() => {
    const local = readRecentlyViewed();
    setRecent(local.length ? local : RECENTLY_VIEWED);
  }, []);

  /* stats */
  const active = orders.filter(isOrderActive);
  const nextDate = active.map(expectedDate).filter(Boolean).sort((a, b) => a - b)[0];
  const unread = items.filter((i) => i.unread);
  const fromWreeo = unread.filter((i) => i.type === 'support').length;
  const replied = quotes.filter((q) => repliedIds.has(`q-${q._id}`)).length;

  const tiles = [
    { label: 'My orders', value: totalOrders, note: active.length ? `${active.length} in progress` : 'None in progress', icon: FiShoppingBag, href: '/profile/orders' },
    { label: 'Unread messages', value: unread.length, note: fromWreeo ? `${fromWreeo} from Wreeo` : unread.length ? 'From sellers' : 'All caught up', icon: FiMessageCircle, href: '/profile/messages' },
    { label: 'Upcoming deliveries', value: active.length, note: nextDate ? `Next ${shortDay(nextDate)}` : active.length ? 'Date pending' : 'None on the way', icon: FiTruck, href: '/profile/orders' },
    { label: 'Product enquiries', value: quotes.length, note: replied ? `${replied} with a reply` : quotes.length ? 'Awaiting sellers' : 'None yet', icon: FiFileText, href: '/profile/messages' }
  ];

  const loadedAll = !ordersLoading && !quotesLoading && !ticketsLoading;
  const isNewAccount = loadedAll && totalOrders === 0 && quotes.length === 0 && (ticketData?.tickets || []).length === 0;

  /* grid areas per container width: wide / mid (<=840px) / narrow (<=600px) */
  const areas = isNewAccount
    ? { wide: '"summary start start" "viewed viewed viewed"', mid: '"summary summary" "start start" "viewed viewed"', narrow: '"summary" "start" "viewed"' }
    : SHOW_ENQUIRIES_PANEL
      ? { wide: '"summary orders offers" "messages messages messages" "viewed viewed viewed"', mid: '"summary summary" "orders offers" "messages messages" "viewed viewed"', narrow: '"summary" "orders" "offers" "messages" "viewed"' }
      : { wide: '"summary orders orders" "messages messages messages" "viewed viewed viewed"', mid: '"summary summary" "orders orders" "messages messages" "viewed viewed"', narrow: '"summary" "orders" "messages" "viewed"' };

  return (
    <Box sx={{ containerType: 'inline-size', color: INK, fontSize: 14, minWidth: 0 }}>
      <Box sx={{
        display: 'grid', gap: '28px', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gridTemplateAreas: areas.wide,
        '& > section': { minHeight: 0 },
        '& > [data-top]': { height: 336 },
        '@container (max-width: 840px)': {
          gap: '18px', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gridTemplateAreas: areas.mid,
          '& > [data-top]': { height: 'auto', maxHeight: 360 },
          '& > [data-pulse]': { gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }
        },
        '@container (max-width: 600px)': {
          gap: '14px', gridTemplateColumns: 'minmax(0,1fr)',
          gridTemplateAreas: areas.narrow,
          '& > [data-pulse]': { gridTemplateColumns: 'repeat(2,minmax(0,1fr))' }
        }
      }}>
        <Pulse tiles={tiles} />
        {isNewAccount ? <StartCard /> : (
          <>
            <OrdersPanel orders={orders} total={totalOrders} loading={ordersLoading} />
            {SHOW_ENQUIRIES_PANEL && <EnquiriesPanel quotes={quotes} repliedIds={repliedIds} loading={quotesLoading} />}
            <MessagesPanel items={items} loading={quotesLoading || ticketsLoading} />
          </>
        )}
        <RecentlyViewed products={recent || []} loading={recent === null} />
      </Box>
    </Box>
  );
}
