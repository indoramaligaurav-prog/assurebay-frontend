'use client';
import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import PropTypes from 'prop-types';
import { toast } from 'react-hot-toast';

// MUI
import { Box, Typography, Stack, Select, MenuItem, FormControl, Skeleton, Button, CircularProgress, Popover, TextField, Menu, Dialog, IconButton } from '@mui/material';

// Icons
import { LuSearch, LuChevronDown, LuSlidersHorizontal, LuDownload, LuX } from 'react-icons/lu';

// App imports
import * as api from 'src/services';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { fDateShort } from '@/utils/format-time';
import { useCurrencyFormat } from '@/hooks/use-currency-format';
import BlurImage from '@/components/blur-image';

/* ── Tokens (seller dashboard prototype) ── */
const INK = '#20242D';
const MUTED = '#667576';
const LINE = 'rgba(29,29,31,.09)';
const ACTION = '#EF7541';

/* ── Helpers ── */
const getStatusDot = (s) =>
  s === 'delivered' ? '#2E9E5B' : ['shipped', 'out_for_delivery', 'on-the-way'].includes(s) ? '#3F7BD8' : ['pending', 'in-review', 'approved', 'processing'].includes(s) ? '#E0A21B' : ['rejected', 'canceled', 'returned'].includes(s) ? '#D64545' : '#9AA3A4';

const getStatusLabel = (s) =>
  ({
    delivered: 'Delivered',
    shipped: 'In transit',
    out_for_delivery: 'Out for delivery',
    processing: 'Processing',
    pending: 'Awaiting approval',
    approved: 'To ship',
    rejected: 'Rejected',
    'in-review': 'In review',
    canceled: 'Canceled',
    returned: 'Returned'
  }[s] || s);

// tabs use the same status values the API already understood
const TABS = [
  { value: 'all', label: 'All orders' },
  { value: 'pending', label: 'Pending approval' },
  { value: 'approved', label: 'To ship' },
  { value: 'shipped', label: 'In transit' },
  { value: 'delivered', label: 'Delivered' }
];
const PERIOD_OPTIONS = [
  { value: '90', label: 'Last 90 days' },
  { value: '60', label: 'Last 60 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '7', label: 'Last 7 days' }
];
const SEARCH_BY = [
  { value: 'buyer', label: 'Buyer username' },
  { value: 'order', label: 'Order number' },
  { value: 'item', label: 'Item title' }
];
const SORTS = [
  { key: 'default', label: 'Default order' },
  { key: 'totalDesc', label: 'Highest total' },
  { key: 'totalAsc', label: 'Lowest total' },
  { key: 'dateDesc', label: 'Newest first' },
  { key: 'dateAsc', label: 'Oldest first' }
];

const pill = (active) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '8px',
  height: 40,
  px: '14px',
  border: `1px solid ${LINE}`,
  borderRadius: '10px',
  bgcolor: '#fff',
  color: INK,
  fontSize: 14.5,
  font: 'inherit',
  cursor: 'pointer',
  '&:hover': { bgcolor: '#FAFAFA' },
  ...(active ? { borderColor: INK } : {})
});

const linkSx = { fontSize: 13.5, color: INK, textDecoration: 'none', cursor: 'pointer', '&:hover': { color: ACTION } };

/* ── OrderRow ── */
// Each order (row) has row.items[] — each item is one OrderItem document
// Shipment actions operate per item, not per order
function OrderRow({ row, onOpenDetail, onCreateShipment, onDownloadLabel, shippingItemId, onApprove, onOpenReject, decidingItemId, onOpenPickup, schedulingItemId }) {
  const fCurrency = useCurrencyFormat('custom', row?.currency);

  const firstItem = row.items?.[0];
  const paid = row.paymentMethod === 'COD' ? 'Cash on delivery' : row.paymentMethod || 'Paid';

  // Show buyer city+country only — NO email, phone, full address
  const buyerLocation = row.user ? `${row.user.city || ''}${row.user.city && row.user.country ? ', ' : ''}${row.user.country || ''}` : 'Unknown location';

  const cell = { py: '16px', px: '12px', fontSize: 15, color: INK, verticalAlign: 'top' };

  return (
    <>
      {(row.items ?? [firstItem]).map((item, idx) => {
        const isCreating = shippingItemId === item?._id;
        const hasShipment = !!item?.trackingNumber;
        const status = item?.vendorStatus || row.status;

        return (
          <Box component="tr" key={item?._id || idx} sx={{ '& td': { borderTop: `1px solid ${LINE}` }, '&:hover': { bgcolor: '#FBFBFB' } }}>
            {/* Order / item */}
            <Box component="td" sx={{ ...cell, pl: '24px', minWidth: 300 }}>
              <Box sx={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                <Box sx={{ width: 52, height: 52, flex: 'none', position: 'relative', overflow: 'hidden', borderRadius: '10px', border: `1px solid ${LINE}`, bgcolor: '#F3F4F6' }}>
                  {item?.imageUrl && <BlurImage priority fill alt={item?.productName} src={item?.imageUrl} objectFit="cover" />}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  {idx === 0 && (
                    <Typography sx={{ fontSize: 15.5, lineHeight: 1.3 }}>
                      <Box component="b" role="button" tabIndex={0} onClick={() => onOpenDetail(row)} onKeyDown={(e) => e.key === 'Enter' && onOpenDetail(row)} sx={{ fontWeight: 600, cursor: 'pointer', '&:hover': { color: ACTION, textDecoration: 'underline' } }}>
  #{row.orderNo ?? row._id?.slice(-8)?.toUpperCase()}
</Box>
                      <Box component="span" sx={{ color: MUTED, ml: '8px', fontSize: 14 }}>
                        Ships to {buyerLocation}
                      </Box>
                    </Typography>
                  )}
                  <Typography sx={{ fontSize: 14.5, color: '#505D5E', mt: idx === 0 ? '2px' : 0, maxWidth: 360 }} noWrap>
                    {item?.productName || 'Order item'}
                  </Typography>
                  {item?.variant && <Typography sx={{ fontSize: 13, color: MUTED }}>{item.variant}</Typography>}
                </Box>
              </Box>
            </Box>

            <Box component="td" sx={{ ...cell, textAlign: 'right' }}>{item?.quantity ?? 1}</Box>
            <Box component="td" sx={{ ...cell, textAlign: 'right', whiteSpace: 'nowrap' }}>{fCurrency(item?.subtotal ?? 0)}</Box>
            <Box component="td" sx={{ ...cell, textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 600 }}>{idx === 0 ? fCurrency(row.total) : null}</Box>
            <Box component="td" sx={{ ...cell, whiteSpace: 'nowrap' }}>{idx === 0 ? fDateShort(row.createdAt) : null}</Box>

            {/* Status per item */}
            <Box component="td" sx={{ ...cell, whiteSpace: 'nowrap' }}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 14.5 }}>
                <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: getStatusDot(status) }} />
                {getStatusLabel(status)}
              </Box>
              {idx === 0 && <Typography sx={{ fontSize: 12.5, color: MUTED, mt: '2px', ml: '16px' }}>{paid}</Typography>}
            </Box>

            {/* Actions */}
            <Box component="td" sx={{ ...cell, pr: '24px', minWidth: 170 }}>
              <Stack spacing={0.5} alignItems="flex-start">
                {(item?.vendorStatus || 'pending') === 'pending' ? (
                  decidingItemId === item?._id ? (
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <CircularProgress size={12} />
                      <Typography sx={{ fontSize: 12.5, color: MUTED }}>Saving...</Typography>
                    </Stack>
                  ) : (
                    <Stack direction="row" spacing={1.5}>
                      <Box component="a" href="#" onClick={(e) => { e.preventDefault(); onApprove(item._id); }} sx={{ ...linkSx, color: '#2E7D32', fontWeight: 600 }}>
                        Approve
                      </Box>
                      <Box component="a" href="#" onClick={(e) => { e.preventDefault(); onOpenReject(e.currentTarget, item._id); }} sx={{ ...linkSx, color: '#C62828', fontWeight: 600 }}>
                        Reject
                      </Box>
                    </Stack>
                  )
                ) : hasShipment ? (
                  <>
                    <Typography sx={{ fontSize: 12.5, color: '#2E7D32', fontWeight: 600 }}>✓ {item.trackingNumber}</Typography>
                    <Box component="a" href="#" onClick={(e) => { e.preventDefault(); onDownloadLabel(item._id); }} sx={linkSx}>
                      Download label
                    </Box>
                    {item.trackingLink && (
                      <Box component="a" href={item.trackingLink} target="_blank" rel="noreferrer" sx={linkSx}>
                        Track package
                      </Box>
                    )}
                    {item.pickupConfirmationNumber ? (
                      <Typography sx={{ fontSize: 12.5, color: '#3F7BD8', fontWeight: 600 }}>Pickup scheduled: {item.pickupConfirmationNumber}</Typography>
                    ) : schedulingItemId === item?._id ? (
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <CircularProgress size={10} />
                        <Typography sx={{ fontSize: 12.5, color: MUTED }}>Scheduling...</Typography>
                      </Stack>
                    ) : (
                      <Box component="a" href="#" onClick={(e) => { e.preventDefault(); onOpenPickup(e.currentTarget, item._id); }} sx={linkSx}>
                        Schedule pickup
                      </Box>
                    )}
                  </>
                ) : (
                  <Box component="a" href="#" onClick={(e) => { e.preventDefault(); onCreateShipment(item._id); }} sx={{ ...linkSx, display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 500 }}>
                    {isCreating ? (
                      <>
                        <CircularProgress size={10} /> Creating...
                      </>
                    ) : (
                      'Create shipment'
                    )}
                  </Box>
                )}
              </Stack>
            </Box>
          </Box>
        );
      })}
    </>
  );
}

/* ── Order detail pop-up ── */
function OrderDetailDialog({ order, onClose }) {
  const fCurrency = useCurrencyFormat('custom', order?.currency);
  const items = order?.items ?? [];
  const subTotal = items.reduce((s, i) => s + (i.subtotal || 0), 0);
  const shipping = items.reduce((s, i) => s + (i.shipping || 0), 0);
  const total = order?.total ?? subTotal + shipping;
  const status = order?.status;
  const where = order?.user ? [order.user.city, order.user.country].filter(Boolean).join(', ') : '';

  const Row = ({ label, children }) => (
    <Box sx={{ display: 'flex', gap: '16px', py: '6px', fontSize: 14.5 }}>
      <Box sx={{ width: 110, flex: 'none', color: MUTED }}>{label}</Box>
      <Box sx={{ color: INK, minWidth: 0 }}>{children}</Box>
    </Box>
  );

  return (
    <Dialog open={Boolean(order)} onClose={onClose} fullWidth maxWidth="md" PaperProps={{ sx: { borderRadius: '16px' } }}>
      {order && (
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, px: '24px', py: '18px', borderBottom: `1px solid ${LINE}` }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Typography sx={{ fontSize: 22, fontWeight: 600, letterSpacing: '-.03em', color: INK }}>Order #{order.orderNo ?? order._id?.slice(-8)?.toUpperCase()}</Typography>
              {status && (
                <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: 30, px: '12px', border: `1px solid ${LINE}`, borderRadius: '999px', fontSize: 13.5 }}>
                  <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: getStatusDot(status) }} />
                  {getStatusLabel(status)}
                </Box>
              )}
            </Box>
            <IconButton onClick={onClose} aria-label="Close"><LuX size={20} /></IconButton>
          </Box>

          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: '8px 32px', px: '24px', py: '16px', borderBottom: `1px solid ${LINE}` }}>
            <Box>
              <Row label="Date sold">{fDateShort(order.createdAt)}</Row>
              <Row label="Payment">{order.paymentMethod === 'COD' ? 'Cash on delivery' : order.paymentMethod || 'Paid'}</Row>
            </Box>
            <Box>
              <Row label="Ships to">{where || 'Unknown location'}</Row>
              <Row label="Courier">{order.courierName || 'Not assigned'}</Row>
              {order.trackingLink && (
                <Row label="Tracking">
                  <a href={order.trackingLink} target="_blank" rel="noreferrer" style={{ color: INK, textDecoration: 'underline' }}>Track package</a>
                </Row>
              )}
            </Box>
          </Box>

          <Box sx={{ overflowX: 'auto' }}>
            <Box component="table" sx={{ width: '100%', minWidth: 560, borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {['Product', 'Qty', 'Price', 'Shipping', 'Subtotal'].map((h, i) => (
                    <Box component="th" key={h} sx={{ py: '12px', px: '12px', fontSize: 14, fontWeight: 500, color: INK, textAlign: i === 0 ? 'left' : i === 1 ? 'center' : 'right', pl: i === 0 ? '24px' : '12px', pr: i === 4 ? '24px' : '12px' }}>{h}</Box>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((it, i) => (
                  <Box component="tr" key={it._id || i} sx={{ '& td': { borderTop: `1px solid ${LINE}`, py: '14px', px: '12px', fontSize: 14.5, color: INK } }}>
                    <td style={{ paddingLeft: 24 }}>{it.productName || it.name}{it.variant ? <Box component="span" sx={{ display: 'block', fontSize: 12.5, color: MUTED }}>{it.variant}</Box> : null}</td>
                    <td style={{ textAlign: 'center' }}>{it.quantity ?? 1}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{fCurrency(it.price ?? 0)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{fCurrency(it.shipping ?? 0)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', paddingRight: 24 }}>{fCurrency(it.subtotal ?? 0)}</td>
                  </Box>
                ))}
              </tbody>
            </Box>
          </Box>

          <Box sx={{ borderTop: `1px solid ${LINE}`, px: '24px', py: '16px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
            <Box component="a" href={`/vendor/orders/${order._id}`} sx={{ fontSize: 14, color: INK, '&:hover': { color: ACTION } }}>Open full details →</Box>
            <Box sx={{ minWidth: 240 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5, color: '#505D5E', py: '3px' }}><span>Subtotal</span><span>{fCurrency(subTotal)}</span></Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 14.5, color: '#505D5E', py: '3px' }}><span>Shipping</span><span>{fCurrency(shipping)}</span></Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', fontSize: 16.5, fontWeight: 600, color: INK, pt: '8px', mt: '4px', borderTop: `1px solid ${LINE}` }}><span>Total</span><span>{fCurrency(total)}</span></Box>
            </Box>
          </Box>
        </Box>
      )}
    </Dialog>
  );
}

/* ── Main ── */
export default function OrdersEbayStyle({ isVendor, shops }) {
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [apicall] = useState(false);
  const [period, setPeriod] = useState('90');
  const [searchBy, setSearchBy] = useState('buyer');
  const [searchInput, setSearchInput] = useState(''); // raw text as user types
  const [search, setSearch] = useState(''); // committed value, used in the actual query
  const [sidebar, setSidebar] = useState('all');
  const [sort, setSort] = useState('default');
  const [detailOrder, setDetailOrder] = useState(null);
  const [sortAnchor, setSortAnchor] = useState(null);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [shippingItemId, setShippingItemId] = useState(null); // tracks which item is mid-request
  const [decidingItemId, setDecidingItemId] = useState(null);
  const [rejectAnchorEl, setRejectAnchorEl] = useState(null);
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [pickupAnchorEl, setPickupAnchorEl] = useState(null);
  const [pickupTargetId, setPickupTargetId] = useState(null);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupReady, setPickupReady] = useState('11:00');
  const [pickupClose, setPickupClose] = useState('18:00');
  const [schedulingItemId, setSchedulingItemId] = useState(null);

  const queryKey = ['orders', apicall, sidebar, search, searchBy, searchParams.toString()];

  const { data, isPending: isLoading } = useQuery({
    queryKey,
    queryFn: () => api.getOrdersByVendor({ status: sidebar, search, searchBy, period }),
    enabled: ['pending', 'approved', 'shipped', 'delivered', 'all'].includes(sidebar)
  });

  const rawOrders = data?.orders ?? data?.data ?? [];
  const orders = useMemo(() => {
    const list = Array.isArray(rawOrders) ? [...rawOrders] : [];
    if (sort === 'totalDesc') list.sort((a, b) => (b.total || 0) - (a.total || 0));
    if (sort === 'totalAsc') list.sort((a, b) => (a.total || 0) - (b.total || 0));
    if (sort === 'dateDesc') list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    if (sort === 'dateAsc') list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
    return list;
  }, [rawOrders, sort]);
  const total = data?.total ?? orders.length ?? 0;

  // ── Create shipment ──
  const handleCreateShipment = async (orderItemId) => {
    setShippingItemId(orderItemId);
    try {
      const res = await api.createShipment({ orderItemId });
      toast.success(`Shipment created! Tracking: ${res.data.trackingNumber}`);
      queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to create shipment');
    } finally {
      setShippingItemId(null);
    }
  };

  const handleDownloadLabel = (orderItemId) => {
    api.downloadShipmentLabel(orderItemId);
  };

  const handleOpenPickup = (anchorEl, orderItemId) => {
    setPickupAnchorEl(anchorEl);
    setPickupTargetId(orderItemId);
    setPickupDate('');
    setPickupReady('11:00');
    setPickupClose('18:00');
  };

  const handleClosePickup = () => {
    setPickupAnchorEl(null);
    setPickupTargetId(null);
  };

  const handleConfirmPickup = async () => {
    if (!pickupDate) {
      toast.error('Please select a pickup date');
      return;
    }
    const orderItemId = pickupTargetId;
    handleClosePickup();
    setSchedulingItemId(orderItemId);
    try {
      const res = await api.schedulePickup({
        orderItemId,
        pickupDate,
        readyTime: `${pickupReady}:00`,
        closeTime: `${pickupClose}:00`
      });
      toast.success(`Pickup scheduled! Confirmation: ${res.data.pickupConfirmationNumber}`);
      queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to schedule pickup');
    } finally {
      setSchedulingItemId(null);
    }
  };

  const handleApprove = async (orderItemId) => {
    setDecidingItemId(orderItemId);
    try {
      await api.updateOrderItemDecision({ orderItemId, decision: 'approved' });
      toast.success('Item approved');
      queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to approve item');
    } finally {
      setDecidingItemId(null);
    }
  };

  const handleOpenReject = (anchorEl, orderItemId) => {
    setRejectAnchorEl(anchorEl);
    setRejectTargetId(orderItemId);
    setRejectReason('');
  };

  const handleCloseReject = () => {
    setRejectAnchorEl(null);
    setRejectTargetId(null);
    setRejectReason('');
  };

  const handleConfirmReject = async () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    const orderItemId = rejectTargetId;
    handleCloseReject();
    setDecidingItemId(orderItemId);
    try {
      await api.updateOrderItemDecision({ orderItemId, decision: 'rejected', rejectReason });
      toast.success('Item rejected');
      queryClient.invalidateQueries({ queryKey });
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to reject item');
    } finally {
      setDecidingItemId(null);
    }
  };

  // Export the orders currently shown as a CSV file
  const handleExport = () => {
    if (!orders.length) {
      toast.error('No orders to export');
      return;
    }
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = [['Order', 'Date sold', 'Product', 'Quantity', 'Subtotal', 'Total', 'Status'].join(',')];
    orders.forEach((o) => {
      (o.items ?? []).forEach((it, i) => {
        lines.push(
          [
            esc(o.orderNo ?? o._id),
            esc(i === 0 ? o.createdAt : ''),
            esc(it.productName),
            esc(it.quantity ?? 1),
            esc(it.subtotal ?? ''),
            esc(i === 0 ? o.total : ''),
            esc(getStatusLabel(it.vendorStatus || o.status))
          ].join(',')
        );
      });
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orders.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const commitSearch = () => setSearch(searchInput);
  const th = { py: '14px', px: '12px', fontSize: 14.5, fontWeight: 500, color: INK, textAlign: 'left', whiteSpace: 'nowrap' };
  const filtersActive = period !== '90' || searchBy !== 'buyer';

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      {/* heading */}
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: '28px' }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: { xs: 30, md: 38 }, fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1.1, color: INK }}>
            Orders
          </Typography>
          <Typography sx={{ fontSize: 16, color: '#505D5E', mt: '8px' }}>Track sales, buyer payments and shipments.</Typography>
        </Box>
        <Box
          component="button"
          type="button"
          onClick={handleExport}
          sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: 48, px: '22px', border: `1px solid ${LINE}`, borderRadius: '12px', bgcolor: '#fff', color: INK, font: 'inherit', fontSize: 16, fontWeight: 500, cursor: 'pointer', '&:hover': { bgcolor: '#FAFAFA' } }}
        >
          <LuDownload size={17} /> Export orders
        </Box>
      </Box>

      {/* card */}
      <Box sx={{ bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px', boxShadow: 'rgba(29,29,31,.04) 0 2px 8px', overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', px: '24px', pt: '8px' }}>
          <Box role="tablist" sx={{ display: 'flex', gap: { xs: '20px', md: '30px' }, overflowX: 'auto', maxWidth: '100%' }}>
            {TABS.map((t) => {
              const active = t.value === sidebar;
              return (
                <Box
                  key={t.value}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSidebar(t.value)}
                  sx={{ py: '16px', border: 0, borderBottom: `2px solid ${active ? ACTION : 'transparent'}`, bgcolor: 'transparent', font: 'inherit', fontSize: 16, fontWeight: active ? 600 : 400, color: active ? INK : '#505D5E', cursor: 'pointer', whiteSpace: 'nowrap', '&:hover': { color: INK } }}
                >
                  {t.label}
                </Box>
              );
            })}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', py: '10px', flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', height: 40, width: { xs: '100%', sm: 270 }, px: '14px', bgcolor: '#F4F5F6', borderRadius: '10px', color: MUTED }}>
              <Box component="button" type="button" onClick={commitSearch} aria-label="Search" sx={{ display: 'flex', border: 0, bgcolor: 'transparent', p: 0, color: 'inherit', cursor: 'pointer' }}>
                <LuSearch size={17} />
              </Box>
              <Box
                component="input"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && commitSearch()}
                placeholder="Search order, buyer or product"
                aria-label="Search orders"
                sx={{ flex: 1, minWidth: 0, border: 0, outline: 0, bgcolor: 'transparent', font: 'inherit', fontSize: 15, color: INK, '&::placeholder': { color: MUTED } }}
              />
            </Box>
            <Box component="button" type="button" onClick={(e) => setSortAnchor(e.currentTarget)} sx={pill(sort !== 'default')}>
              Sort by {sort !== 'default' && <b style={{ fontWeight: 600 }}>{SORTS.find((s) => s.key === sort)?.label}</b>} <LuChevronDown size={14} />
            </Box>
            <Box component="button" type="button" onClick={(e) => setFilterAnchor(e.currentTarget)} sx={pill(filtersActive)}>
              <LuSlidersHorizontal size={16} /> Filters
            </Box>
          </Box>
        </Box>

        <Menu anchorEl={sortAnchor} open={Boolean(sortAnchor)} onClose={() => setSortAnchor(null)}>
          {SORTS.map((s) => (
            <MenuItem key={s.key} selected={sort === s.key} onClick={() => { setSort(s.key); setSortAnchor(null); }}>
              {s.label}
            </MenuItem>
          ))}
        </Menu>

        {/* Filters popover: period + search-by (same options as before) */}
        <Popover open={Boolean(filterAnchor)} anchorEl={filterAnchor} onClose={() => setFilterAnchor(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}>
          <Box sx={{ p: 2.5, width: 280 }}>
            <Typography sx={{ fontSize: 13, color: MUTED, mb: '6px' }}>Period</Typography>
            <FormControl size="small" fullWidth sx={{ mb: 2 }}>
              <Select value={period} onChange={(e) => setPeriod(e.target.value)} sx={{ fontSize: 14, borderRadius: '10px' }}>
                {PERIOD_OPTIONS.map((o) => (
                  <MenuItem key={o.value} value={o.value} sx={{ fontSize: 14 }}>{o.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Typography sx={{ fontSize: 13, color: MUTED, mb: '6px' }}>Search by</Typography>
            <FormControl size="small" fullWidth sx={{ mb: 2 }}>
              <Select value={searchBy} onChange={(e) => setSearchBy(e.target.value)} sx={{ fontSize: 14, borderRadius: '10px' }}>
                {SEARCH_BY.map((o) => (
                  <MenuItem key={o.value} value={o.value} sx={{ fontSize: 14 }}>{o.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <Stack direction="row" justifyContent="space-between">
              <Button size="small" onClick={() => { setPeriod('90'); setSearchBy('buyer'); setSearchInput(''); setSearch(''); setSort('default'); setSidebar('all'); setFilterAnchor(null); }} sx={{ textTransform: 'none', color: MUTED }}>
                Reset all
              </Button>
              <Button size="small" variant="contained" disableElevation onClick={() => setFilterAnchor(null)} sx={{ textTransform: 'none', bgcolor: INK, '&:hover': { bgcolor: '#000' } }}>
                Done
              </Button>
            </Stack>
          </Box>
        </Popover>

        {/* Table */}
        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ width: '100%', minWidth: 1000, borderCollapse: 'collapse' }}>
            <Box component="thead">
              <tr>
                <Box component="th" sx={{ ...th, pl: '24px' }}>Order</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Quantity</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Subtotal</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Total</Box>
                <Box component="th" sx={th}>Date sold</Box>
                <Box component="th" sx={th}>Status</Box>
                <Box component="th" sx={{ ...th, pr: '24px' }}>Actions</Box>
              </tr>
            </Box>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <Box component="tr" key={i} sx={{ '& td': { borderTop: `1px solid ${LINE}`, p: '18px 12px' } }}>
                    {[...Array(7)].map((__, j) => (
                      <td key={j}><Skeleton /></td>
                    ))}
                  </Box>
                ))
              ) : orders.length === 0 ? (
                <tr>
                  <Box component="td" colSpan={7} sx={{ borderTop: `1px solid ${LINE}`, textAlign: 'center', py: '56px', color: MUTED, fontSize: 15 }}>
                    No orders found. Try different filters.
                  </Box>
                </tr>
              ) : (
                orders.map((row) => (
                  <OrderRow
                    key={row._id}
                    row={row}
                    isVendor={isVendor}
                    onOpenDetail={setDetailOrder}
                    onCreateShipment={handleCreateShipment}
                    onDownloadLabel={handleDownloadLabel}
                    shippingItemId={shippingItemId}
                    onApprove={handleApprove}
                    onOpenReject={handleOpenReject}
                    decidingItemId={decidingItemId}
                    onOpenPickup={handleOpenPickup}
                    schedulingItemId={schedulingItemId}
                  />
                ))
              )}
            </tbody>
          </Box>
        </Box>
        {!isLoading && orders.length > 0 && (
          <Box sx={{ borderTop: `1px solid ${LINE}`, px: '24px', py: '14px', fontSize: 13.5, color: MUTED }}>
            {total} {total === 1 ? 'order' : 'orders'}
          </Box>
        )}
      </Box>

      <OrderDetailDialog order={detailOrder} onClose={() => setDetailOrder(null)} />

      {/* Reject reason popover */}
      <Popover open={Boolean(rejectAnchorEl)} anchorEl={rejectAnchorEl} onClose={handleCloseReject} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Box sx={{ p: 2, width: 280 }}>
          <Typography fontSize={13} fontWeight={600} mb={1}>Reason for rejection</Typography>
          <TextField multiline minRows={3} fullWidth size="small" placeholder="e.g. Out of stock, pricing error..." value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} sx={{ fontSize: 13 }} />
          <Stack direction="row" spacing={1} justifyContent="flex-end" mt={1.5}>
            <Button size="small" onClick={handleCloseReject} sx={{ textTransform: 'none', fontSize: 13 }}>Cancel</Button>
            <Button size="small" variant="contained" color="error" onClick={handleConfirmReject} sx={{ textTransform: 'none', fontSize: 13 }}>Reject item</Button>
          </Stack>
        </Box>
      </Popover>

      {/* Schedule pickup popover */}
      <Popover open={Boolean(pickupAnchorEl)} anchorEl={pickupAnchorEl} onClose={handleClosePickup} anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}>
        <Box sx={{ p: 2, width: 280 }}>
          <Typography fontSize={13} fontWeight={600} mb={1}>Schedule FedEx pickup</Typography>
          <Stack spacing={1.5}>
            <TextField label="Pickup date" type="date" size="small" fullWidth InputLabelProps={{ shrink: true }} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} />
            <TextField label="Ready time" type="time" size="small" fullWidth InputLabelProps={{ shrink: true }} value={pickupReady} onChange={(e) => setPickupReady(e.target.value)} />
            <TextField label="Close time" type="time" size="small" fullWidth InputLabelProps={{ shrink: true }} value={pickupClose} onChange={(e) => setPickupClose(e.target.value)} />
          </Stack>
          <Stack direction="row" spacing={1} justifyContent="flex-end" mt={1.5}>
            <Button size="small" onClick={handleClosePickup} sx={{ textTransform: 'none', fontSize: 13 }}>Cancel</Button>
            <Button size="small" variant="contained" onClick={handleConfirmPickup} sx={{ textTransform: 'none', fontSize: 13 }}>Schedule pickup</Button>
          </Stack>
        </Box>
      </Popover>
    </Box>
  );
}

OrdersEbayStyle.propTypes = { isVendor: PropTypes.bool, shops: PropTypes.array };