'use client';
import React, { use } from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
import { Box, Typography, Skeleton } from '@mui/material';
import { LuArrowLeft } from 'react-icons/lu';

import * as api from 'src/services';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from '@/redux';
import { useCurrencyFormat } from '@/hooks/use-currency-format';

const INK = '#20242D';
const MUTED = '#667576';
const LINE = 'rgba(29,29,31,.09)';
const ACTION = '#EF7541';

const card = { bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px', boxShadow: 'rgba(29,29,31,.04) 0 2px 8px', overflow: 'hidden' };
const cardTitle = { fontSize: 18, fontWeight: 600, letterSpacing: '-.02em', color: INK, px: '24px', py: '18px', borderBottom: `1px solid ${LINE}` };
const th = { py: '14px', px: '12px', fontSize: 14.5, fontWeight: 500, color: INK, textAlign: 'left', whiteSpace: 'nowrap' };
const td = { py: '16px', px: '12px', fontSize: 15, color: INK, borderTop: `1px solid ${LINE}` };

const statusDot = (s) =>
  s === 'delivered' ? '#2E9E5B' : ['shipped', 'out_for_delivery'].includes(s) ? '#3F7BD8' : ['pending', 'approved', 'processing', 'in-review'].includes(s) ? '#E0A21B' : ['rejected', 'canceled', 'returned'].includes(s) ? '#D64545' : '#9AA3A4';
const statusLabel = (s) =>
  ({ delivered: 'Delivered', shipped: 'In transit', out_for_delivery: 'Out for delivery', processing: 'Processing', pending: 'Awaiting approval', approved: 'To ship', rejected: 'Rejected', 'in-review': 'In review', canceled: 'Canceled', returned: 'Returned' }[s] || s);

function Row({ label, children }) {
  return (
    <Box sx={{ display: 'flex', gap: '16px', py: '8px', fontSize: 15 }}>
      <Box sx={{ width: 130, flex: 'none', color: MUTED }}>{label}</Box>
      <Box sx={{ color: INK, minWidth: 0 }}>{children}</Box>
    </Box>
  );
}

Page.propTypes = {
  params: PropTypes.shape({ oid: PropTypes.string.isRequired }).isRequired
};

export default function Page(props) {
  const { user } = useSelector((state) => state.user);
  const params = use(props.params);

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['order-by-vendor', params.oid],
    queryFn: () => api.getOrderByVendor(params.oid)
  });

  const order = data?.data;
  const fCurrency = useCurrencyFormat('custom', order?.currency);

  // Filter vendor items
  const vendorItems = order?.items?.filter((item) => item.vendorid === user?._id) || [];

  // Recalculate totals
  const subTotal = vendorItems.reduce((sum, item) => sum + (item.subtotal || 0), 0);
  const shipping = vendorItems.reduce((sum, item) => sum + (item.shipping || 0), 0);
  const total = subTotal + shipping;

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      {/* heading */}
      <Box sx={{ mb: '28px' }}>
        <Box component={Link} href="/vendor/orders" sx={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: 14.5, color: MUTED, textDecoration: 'none', mb: '14px', '&:hover': { color: ACTION } }}>
          <LuArrowLeft size={16} /> Orders
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <Typography component="h1" sx={{ fontSize: { xs: 30, md: 38 }, fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1.1, color: INK }}>
            {isLoading ? 'Order' : `Order #${order?.orderNo ?? ''}`}
          </Typography>
          {!isLoading && order?.status && (
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: 32, px: '12px', border: `1px solid ${LINE}`, borderRadius: '999px', fontSize: 14, bgcolor: '#fff' }}>
              <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: statusDot(order.status) }} />
              {statusLabel(order.status)}
            </Box>
          )}
        </Box>
        <Typography sx={{ fontSize: 16, color: '#505D5E', mt: '8px' }}>Items, shipping details and totals for this order.</Typography>
      </Box>

      {/* info cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: '20px', mb: '20px' }}>
        <Box sx={card}>
          <Typography sx={cardTitle}>Order info</Typography>
          <Box sx={{ px: '24px', py: '14px' }}>
            {isLoading ? (
              <Skeleton height={90} />
            ) : (
              <>
                <Row label="Order No">{order?.orderNo}</Row>
                <Row label="Status">{statusLabel(order?.status)}</Row>
                <Row label="Customer">
                  {order?.user?.firstName} {order?.user?.lastName}
                </Row>
              </>
            )}
          </Box>
        </Box>

        <Box sx={card}>
          <Typography sx={cardTitle}>Shipping &amp; courier</Typography>
          <Box sx={{ px: '24px', py: '14px' }}>
            {isLoading ? (
              <Skeleton height={90} />
            ) : (
              <>
                <Row label="Ships to">
                  {order?.user?.address}, {order?.user?.city}
                  <br />
                  {order?.user?.state}, {order?.user?.country} - {order?.user?.zip}
                </Row>
                <Row label="Courier">{order?.courierName || 'Not Assigned'}</Row>
                {order?.trackingLink && (
                  <Row label="Tracking">
                    <a href={order.trackingLink} target="_blank" rel="noreferrer" style={{ color: INK, textDecoration: 'underline' }}>
                      Track package
                    </a>
                  </Row>
                )}
              </>
            )}
          </Box>
        </Box>
      </Box>

      {/* items */}
      <Box sx={card}>
        <Typography sx={cardTitle}>Items ({vendorItems.length})</Typography>
        {isLoading ? (
          <Box sx={{ p: '24px' }}>
            <Skeleton height={40} />
            <Skeleton height={40} />
          </Box>
        ) : (
          <>
            <Box sx={{ overflowX: 'auto' }}>
              <Box component="table" sx={{ width: '100%', minWidth: 640, borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <Box component="th" sx={{ ...th, pl: '24px' }}>Product</Box>
                    <Box component="th" sx={{ ...th, textAlign: 'center' }}>Qty</Box>
                    <Box component="th" sx={{ ...th, textAlign: 'right' }}>Price</Box>
                    <Box component="th" sx={{ ...th, textAlign: 'right' }}>Shipping</Box>
                    <Box component="th" sx={{ ...th, textAlign: 'right', pr: '24px' }}>Subtotal</Box>
                  </tr>
                </thead>
                <tbody>
                  {vendorItems.map((item, index) => (
                    <tr key={index}>
                      <Box component="td" sx={{ ...td, pl: '24px' }}>{item.name}</Box>
                      <Box component="td" sx={{ ...td, textAlign: 'center' }}>{item.quantity}</Box>
                      <Box component="td" sx={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>{fCurrency(item.price ?? 0)}</Box>
                      <Box component="td" sx={{ ...td, textAlign: 'right', whiteSpace: 'nowrap' }}>{fCurrency(item.shipping ?? 0)}</Box>
                      <Box component="td" sx={{ ...td, textAlign: 'right', whiteSpace: 'nowrap', pr: '24px' }}>{fCurrency(item.subtotal ?? 0)}</Box>
                    </tr>
                  ))}
                  {vendorItems.length === 0 && (
                    <tr>
                      <Box component="td" colSpan={5} sx={{ ...td, textAlign: 'center', py: '40px', color: MUTED }}>
                        No items for this order.
                      </Box>
                    </tr>
                  )}
                </tbody>
              </Box>
            </Box>

            {/* totals */}
            <Box sx={{ borderTop: `1px solid ${LINE}`, px: '24px', py: '18px' }}>
              <Box sx={{ maxWidth: 360, ml: 'auto' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: '6px', fontSize: 15, color: '#505D5E' }}>
                  <span>Subtotal</span>
                  <span>{fCurrency(subTotal)}</span>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', py: '6px', fontSize: 15, color: '#505D5E' }}>
                  <span>Shipping</span>
                  <span>{fCurrency(shipping)}</span>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: '12px', mt: '6px', borderTop: `1px solid ${LINE}`, fontSize: 17, fontWeight: 600, color: INK }}>
                  <span>Total</span>
                  <span>{fCurrency(total)}</span>
                </Box>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}