'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams, useRouter } from 'next/navigation';

import { Box, Stack, Typography, Button, Pagination, Skeleton } from '@mui/material';
import { ShoppingBagOutlined, Inventory2Outlined } from '@mui/icons-material';
import { FiSearch } from 'react-icons/fi';

import { getAssetUrl } from '@/utils/getAssetUrl';
import * as api from 'src/services';

const INK = '#15171A';
const MUTED = '#676D76';
const LINE = '#E1E4E8';
const NEUTRAL = '#F7F8FA';
const BRAND = '#EC5800';
const BRAND_FILL = '#F28748';
const BRAND_FILL_HOVER = '#EF7632';
const DELIVERED = '#18794E';

/* ---------- helpers (same logic as before + returned / cancelled) ---------- */

const itemStatus = (item) => (item?.vendorStatus || 'pending').toLowerCase();

const isOrderDelivered = (order) => {
  const items = order.items || [];
  return items.length
    ? items.every((item) => item.vendorStatus === 'delivered')
    : (order.status || '').toLowerCase() === 'delivered';
};

const isOrderCancelled = (order) => {
  const items = order.items || [];
  const dead = ['cancelled', 'rejected'];
  return items.length
    ? items.every((item) => dead.includes(itemStatus(item)))
    : dead.includes((order.status || '').toLowerCase());
};

const isOrderReturned = (order) => (order.status || '').toLowerCase() === 'returned';

const isOrderActive = (order) => {
  if (isOrderReturned(order) || isOrderCancelled(order)) return false;
  const items = order.items || [];

  if (items.length) {
    return items.some((item) => !['delivered', 'cancelled', 'rejected'].includes(itemStatus(item)));
  }

  return !['delivered', 'cancelled', 'returned'].includes((order.status || '').toLowerCase());
};

// Heading shown at the top of the card body.
const getOrderState = (order) => {
  if (isOrderReturned(order)) return { key: 'returned', label: 'Returned' };
  if (isOrderCancelled(order)) return { key: 'cancelled', label: 'Cancelled' };
  if (isOrderDelivered(order)) return { key: 'delivered', label: 'Delivered' };
  return { key: 'active', label: 'In progress' };
};

const formatLong = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

const formatDay = (date) =>
  date ? new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) : '';

const formatPrice = (amount, currency, conversionRate = 1) => {
  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: (currency || 'INR').toUpperCase(),
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(Number(amount || 0) * Number(conversionRate || 1));
  } catch {
    return `${currency || 'INR'} ${Number(amount || 0).toFixed(2)}`;
  }
};

const getVariant = (variant) => {
  if (!variant) return '';
  if (typeof variant === 'string') return variant;
  if (typeof variant === 'object') {
    return Object.entries(variant)
      .map(([key, value]) => `${key}: ${value}`)
      .join(' · ');
  }
  return '';
};

// Status note on the right of the card body. Adjust the field names to match your API.
const getStatusNote = (order, state) => {
  const first = (order.items || [])[0] || {};
  if (state.key === 'delivered') {
    const d = first.deliveredAt || first.deliveredDate;
    return d ? `Delivered ${formatDay(d)}` : '';
  }
  if (state.key === 'active') {
    const d = first.expectedDelivery || first.estimatedDelivery || first.expectedDate;
    const transit = ['shipped', 'out_for_delivery'].includes(itemStatus(first));
    if (d) return `${transit ? 'In transit · ' : ''}Estimated arrival ${formatDay(d)}`;
    return transit ? 'In transit' : 'Your seller is preparing this order.';
  }
  return '';
};

/* ---------- shared button styles ---------- */

const buttonBase = {
  textTransform: 'none',
  fontSize: 14,
  fontWeight: 400,
  borderRadius: '6px',
  minHeight: 44,
  px: 2,
  boxShadow: 'none',
  whiteSpace: 'nowrap'
};

const outlinedButton = {
  ...buttonBase,
  color: INK,
  bgcolor: '#fff',
  border: `1px solid ${LINE}`,
  '&:hover': { bgcolor: NEUTRAL, borderColor: '#CFD4DA', boxShadow: 'none' }
};

const filledButton = {
  ...buttonBase,
  color: '#fff',
  bgcolor: BRAND_FILL,
  border: `1px solid ${BRAND_FILL}`,
  '&:hover': { bgcolor: BRAND_FILL_HOVER, boxShadow: 'none' }
};

const textButton = {
  textTransform: 'none',
  fontSize: 14,
  fontWeight: 400,
  color: INK,
  minWidth: 0,
  px: 0.5,
  '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' }
};

const FILTERS = [
  { value: 'all', label: 'All', test: () => true },
  { value: 'active', label: 'In progress', test: isOrderActive },
  { value: 'delivered', label: 'Delivered', test: isOrderDelivered },
  { value: 'returned', label: 'Returned', test: isOrderReturned },
  { value: 'cancelled', label: 'Cancelled', test: isOrderCancelled }
];

/* ---------- order card ---------- */

function OrderItemRow({ item }) {
  const seller = item.vendor?.shopName || item.shopName || 'Seller';
  const variant = getVariant(item.variant);
  const meta = [item.condition, `Qty ${item.quantity || 1}`, item.sku].filter(Boolean).join(' · ');

  return (
    <Stack direction="row" spacing={2} alignItems="flex-start" sx={{ minWidth: 0 }}>
      <Box
        sx={{
          width: { xs: 64, sm: 76 },
          height: { xs: 64, sm: 76 },
          borderRadius: '8px',
          bgcolor: '#F3F4F2',
          flexShrink: 0,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        {item.imageUrl ? (
          <Box
            component="img"
            src={getAssetUrl(item.imageUrl)}
            alt={item.productName || 'Product'}
            sx={{ width: '100%', height: '100%', objectFit: 'contain', mixBlendMode: 'multiply' }}
          />
        ) : (
          <ShoppingBagOutlined sx={{ color: '#9AA1A8', fontSize: 28 }} />
        )}
      </Box>

      <Box sx={{ minWidth: 0 }}>
        <Typography sx={{ fontSize: 16, fontWeight: 500, color: INK, lineHeight: 1.4 }}>
          {item.productName}
        </Typography>
        <Typography sx={{ mt: '6px', fontSize: 14, color: MUTED }}>{meta}</Typography>
        {variant && <Typography sx={{ mt: '2px', fontSize: 14, color: MUTED }}>{variant}</Typography>}
        <Typography sx={{ mt: '2px', fontSize: 14, color: MUTED }}>Sold by {seller}</Typography>
      </Box>
    </Stack>
  );
}

function OrderCard({ order, compact }) {
  const items = order.items || [];
  const state = getOrderState(order);
  const note = getStatusNote(order, state);
  const trackingItem = items.find((item) => item.trackingLink);

  const stateColor =
    state.key === 'delivered'
      ? DELIVERED
      : state.key === 'cancelled' || state.key === 'returned'
        ? '#B54747'
        : INK;

  return (
    <Box
      component="article"
      aria-label={`Order ${order.orderNo}`}
      sx={{ bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '12px', overflow: 'hidden' }}
    >
      {/* meta header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '12px 24px',
          px: { xs: 2, sm: '22px' },
          py: '17px',
          bgcolor: NEUTRAL,
          borderBottom: `1px solid ${LINE}`
        }}
      >
        <Stack direction="row" spacing={4} component="dl" sx={{ m: 0 }}>
          <Box>
            <Typography component="dt" sx={{ fontSize: 13, color: MUTED }}>
              Order placed
            </Typography>
            <Typography component="dd" sx={{ m: 0, mt: '6px', fontSize: 14, color: INK }}>
              {formatLong(order.createdAt)}
            </Typography>
          </Box>
          <Box>
            <Typography component="dt" sx={{ fontSize: 13, color: MUTED }}>
              Total amount
            </Typography>
            <Typography component="dd" sx={{ m: 0, mt: '6px', fontSize: 14, color: INK }}>
              {formatPrice(order.total, order.currency, order.conversionRate)}
            </Typography>
          </Box>
        </Stack>

        <Box sx={{ textAlign: { sm: 'right' } }}>
          <Typography sx={{ fontSize: 13, color: MUTED }}>Order #{order.orderNo}</Typography>
          <Stack direction="row" spacing={1} sx={{ mt: '6px', justifyContent: { sm: 'flex-end' } }}>
            <Button href={`/order/${order._id}`} sx={textButton}>
              View order details
            </Button>
            <Button href={`/order/${order._id}`} sx={textButton}>
              Invoice
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* body */}
      <Box sx={{ px: { xs: 2, sm: '22px' }, py: '18px' }}>
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="baseline"
          flexWrap="wrap"
          sx={{ gap: '4px 16px', mb: '16px' }}
        >
          <Typography component="h2" sx={{ fontSize: 14, fontWeight: 500, color: stateColor }}>
            {state.label}
          </Typography>
          {note && <Typography sx={{ fontSize: 13, color: MUTED }}>{note}</Typography>}
        </Stack>

        <Stack spacing={2.5}>
          {items.map((item) => (
            <OrderItemRow key={item._id} item={item} />
          ))}
        </Stack>

        {/* actions */}
        <Box
          sx={{
            mt: '20px',
            display: 'grid',
            gridTemplateColumns: compact
  ? 'repeat(2, minmax(0, 1fr))'
  : { xs: '1fr', sm: 'repeat(auto-fit, minmax(160px, 1fr))' },
            gap: '10px'
          }}
        >
          {state.key === 'active' &&
            (trackingItem?.trackingLink ? (
              <Button
                component="a"
                href={trackingItem.trackingLink}
                target="_blank"
                rel="noopener noreferrer"
                sx={filledButton}
              >
                Track package
              </Button>
            ) : (
              <Button href={`/order/${order._id}`} sx={filledButton}>
                Track package
              </Button>
            ))}

          {state.key === 'delivered' && (
            <Button href="/support" sx={outlinedButton}>
              Return or replace items
            </Button>
          )}

          <Button href="/support" sx={outlinedButton}>
            Get product support
          </Button>

          <Button href="/profile/qouterequest" sx={outlinedButton}>
            Message seller
          </Button>
        </Box>

        {state.key === 'delivered' && (
          <Box sx={{ mt: '18px' }}>
            <Typography sx={{ fontSize: 13, color: MUTED, mb: '10px' }}>How was your purchase?</Typography>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                gap: '10px'
              }}
            >
              <Button href={`/order/${order._id}`} sx={outlinedButton}>
                Write a product review
              </Button>
              <Button href={`/order/${order._id}`} sx={outlinedButton}>
                Leave seller feedback
              </Button>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

/* ---------- page ---------- */

export default function InvoiceHistory({ compact = false }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const pageParam = compact ? '1' : searchParams.get('page') || '1';
  const [activeFilter, setActiveFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');

  const {
    data: invoiceResponse,
    isPending: invoicesLoading,
    isError
  } = useQuery({
    queryKey: ['user-invoice', pageParam],
    queryFn: () => api.getUserInvoice(`?page=${pageParam}`),
    retry: false
  });

  const invoiceOrders = Array.isArray(invoiceResponse?.data) ? invoiceResponse.data : [];

  const { data: orders = [], isPending: detailsLoading } = useQuery({
    queryKey: ['user-invoice-details', pageParam, invoiceOrders.map((o) => o._id)],
    enabled: !invoicesLoading && !isError && invoiceOrders.length > 0,
    queryFn: async () =>
      Promise.all(
        invoiceOrders.map(async (order) => {
          try {
            const response = await api.getUserOrderById(order._id);
            const details = response?.data || {};
            return { ...order, ...details, items: details.items || order.items || [] };
          } catch (error) {
            console.error(`Unable to load details for order ${order.orderNo}`, error);
            return { ...order, items: order.items || [] };
          }
        })
      ),
    retry: false
  });

  const loading = invoicesLoading || (invoiceOrders.length > 0 && detailsLoading);

    // In the header drawer (compact) keep it light: three tabs, no search box
  const shownFilters = compact ? FILTERS.slice(0, 3) : FILTERS;

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.value, orders.filter(f.test).length])),
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const test = FILTERS.find((f) => f.value === activeFilter)?.test || (() => true);
    const q = submittedQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (!test(order)) return false;
      if (!q) return true;
      return (
        String(order.orderNo || '').toLowerCase().includes(q) ||
        (order.items || []).some((i) => (i.productName || '').toLowerCase().includes(q))
      );
    });
  }, [orders, activeFilter, submittedQuery]);

  const handlePageChange = (_, page) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', String(page));
    router.push(`?${params.toString()}`);
  };

  if (isError) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">Unable to load your orders. Please try again.</Typography>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        height: compact ? '100%' : 'auto',
        overflowY: compact ? 'auto' : 'visible'
      }}
    >
      {/* Status tabs + search */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px 24px',
          mb: '16px',
          borderBottom: `1px solid ${LINE}`
        }}
      >
        <Box
          role="group"
          aria-label="Filter orders by status"
          sx={{ display: 'flex', gap: { xs: '16px', sm: '22px' }, overflowX: 'auto', maxWidth: '100%' }}
        >
                    {shownFilters.map((filter) => {
            const selected = activeFilter === filter.value;
            return (
              <Box
                key={filter.value}
                component="button"
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveFilter(filter.value)}
                sx={{
                  position: 'relative',
                  border: 0,
                  bgcolor: 'transparent',
                  cursor: 'pointer',
                  fontFamily: 'inherit',
                  fontSize: 14,
                  whiteSpace: 'nowrap',
                  minHeight: 44,
                  pb: '10px',
                  px: 0,
                  color: selected ? INK : MUTED,
                  fontWeight: selected ? 500 : 400,
                  '&::after': selected
                    ? {
                        content: '""',
                        position: 'absolute',
                        left: 0,
                        right: 0,
                        bottom: -1,
                        height: 2,
                        borderRadius: '2px',
                        bgcolor: BRAND
                      }
                    : undefined
                }}
              >
                {filter.label}
                <Box component="span" sx={{ ml: '6px', fontSize: 12, color: MUTED }}>
                  {loading ? '' : counts[filter.value]}
                </Box>
              </Box>
            );
          })}
        </Box>
      {!compact && (
        <Box
          component="form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmittedQuery(query);
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            width: { xs: '100%', sm: 330 },
            mb: '10px',
            height: 44,
            border: `1px solid ${LINE}`,
            borderRadius: '6px',
            bgcolor: '#fff',
            overflow: 'hidden',
            '&:focus-within': { borderColor: BRAND }
          }}
        >
          <Box sx={{ pl: '14px', display: 'grid', color: '#8A9199' }}>
            <FiSearch size={16} />
          </Box>
          <Box
            component="input"
            type="search"
            aria-label="Find an order"
            placeholder="Find an order"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!e.target.value) setSubmittedQuery('');
            }}
            sx={{
              flex: 1,
              minWidth: 0,
              height: '100%',
              px: '10px',
              border: 0,
              outline: 0,
              bgcolor: 'transparent',
              fontFamily: 'inherit',
              fontSize: 14,
              color: INK
            }}
          />
          <Box
            component="button"
            type="submit"
            sx={{
              height: '100%',
              px: '16px',
              border: 0,
              borderLeft: `1px solid ${LINE}`,
              bgcolor: '#fff',
              cursor: 'pointer',
              fontFamily: 'inherit',
              fontSize: 14,
              color: INK,
              '&:hover': { bgcolor: NEUTRAL }
            }}
          >
            Search
          </Box>
        </Box>
       )} 
      </Box>

      {/* Orders */}
      <Stack spacing="20px">
        {loading ? (
          [1, 2].map((n) => (
            <Skeleton key={n} variant="rounded" height={300} sx={{ borderRadius: '12px' }} />
          ))
        ) : filteredOrders.length === 0 ? (
          <Box sx={{ py: 8, textAlign: 'center', bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '12px' }}>
            <Inventory2Outlined sx={{ fontSize: 40, color: '#9CA3AF', mb: 1 }} />
            <Typography fontWeight={500} color={INK}>
              No orders found
            </Typography>
            <Typography fontSize={14} color={MUTED}>
              {submittedQuery ? 'No order matches that search.' : 'There are no orders in this category yet.'}
            </Typography>
          </Box>
        ) : (
          filteredOrders.map((order) => <OrderCard key={order._id} order={order} compact={compact} />)
        )}
      </Stack>

      {!compact && !loading && Number(invoiceResponse?.count || 0) > 1 && (
        <Stack alignItems="center" sx={{ pt: 4 }}>
          <Pagination
            count={Number(invoiceResponse.count)}
            page={Number(pageParam)}
            onChange={handlePageChange}
          />
        </Stack>
      )}
    </Box>
  );
}