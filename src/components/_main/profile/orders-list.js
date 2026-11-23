'use client';
import React, { useState } from 'react';
import NextLink from 'next/link';
import { Box, Stack, Typography, Button, Chip } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';

const INK = '#29333c';
const MUTED = '#65727d';
const LINE = '#e6ebef';
const ACTION = '#b64e39';

// TEMP sample data - replaced with real orders in the next step
const SAMPLE = [
  { id: 'WR-10482', date: '26 Oct 2026', status: 'In transit', kind: 'active', name: 'Cordless drill driver', qty: 1, seller: 'Harbor Tools', info: 'Expected 27 October', total: '₹4,200' },
  { id: 'WR-10437', date: '21 Oct 2026', status: 'Delivered', kind: 'delivered', name: 'Deep-groove ball bearing', qty: 4, seller: 'Motion Parts Co.', info: 'Delivered 23 October', total: '₹1,800' },
  { id: 'WR-10421', date: '24 Oct 2026', status: 'Processing', kind: 'active', name: 'Cordless drill driver', qty: 1, seller: 'Harbor Tools', info: 'Seller is preparing your item', total: '₹4,200' }
];

const TABS = [
  { value: 'all', label: 'All orders' },
  { value: 'active', label: 'In progress' },
  { value: 'delivered', label: 'Delivered' }
];

const pillBtn = {
  textTransform: 'none',
  borderRadius: '22px',
  minHeight: 40,
  px: 2,
  fontSize: 12,
  fontWeight: 500,
  boxShadow: 'none'
};

export default function OrdersList({ orders = SAMPLE }) {
  const [filter, setFilter] = useState('all');
  const shown = orders.filter((o) => filter === 'all' || o.kind === filter);

  return (
    <Box>
      {/* Tabs */}
      <Stack direction="row" spacing={0.5} sx={{ mb: 2.2, flexWrap: 'wrap' }}>
        {TABS.map((t) => (
          <Button
            key={t.value}
            onClick={() => setFilter(t.value)}
            sx={{
              textTransform: 'none',
              borderRadius: '20px',
              minHeight: 34,
              px: 1.5,
              fontSize: 12,
              color: filter === t.value ? ACTION : MUTED,
              bgcolor: filter === t.value ? '#fff2ec' : 'transparent',
              '&:hover': { bgcolor: filter === t.value ? '#fff2ec' : '#f4f6f8' }
            }}
          >
            {t.label}
          </Button>
        ))}
      </Stack>

      {/* Order cards */}
      <Stack spacing={1.75}>
        {shown.map((o) => {
          const pending = ['Processing', 'Awaiting dispatch'].includes(o.status);
          return (
            <Box key={o.id} sx={{ bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '18px', p: { xs: 2, sm: 2.6 } }}>
              {/* Top row */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{ borderBottom: `1px solid ${LINE}`, pb: 1.75, mb: 2.1 }}
              >
                <Typography sx={{ fontSize: 12, color: MUTED }}>
                  <b style={{ color: INK }}>{o.id}</b> &nbsp;·&nbsp; {o.date}
                </Typography>
                <Chip
                  label={o.status}
                  size="small"
                  sx={{
                    fontSize: 11,
                    height: 24,
                    color: pending ? '#906337' : '#376f54',
                    bgcolor: pending ? '#fbf2e4' : '#edf5ee'
                  }}
                />
              </Stack>

              {/* Item + price */}
              <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      width: { xs: 60, sm: 76 },
                      height: { xs: 60, sm: 76 },
                      flex: 'none',
                      bgcolor: '#f0f3f6',
                      color: '#82939f',
                      borderRadius: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Inventory2OutlinedIcon sx={{ fontSize: 30 }} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontSize: 15, fontWeight: 600, color: INK }}>{o.name}</Typography>
                    <Typography sx={{ fontSize: 12, color: MUTED, mt: 0.6 }}>
                      Qty {o.qty} · Seller: {o.seller}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: MUTED, mt: 0.4 }}>{o.info}</Typography>
                  </Box>
                </Stack>
                <Typography sx={{ fontSize: 15, fontWeight: 600, color: INK, whiteSpace: 'nowrap' }}>{o.total}</Typography>
              </Stack>

              {/* Actions */}
              <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 2.1, flexWrap: 'wrap', rowGap: 1 }}>
                {o.status === 'In transit' ? (
                  <Button
                    component={NextLink}
                    href={`/profile/orders/${o.id}`}
                    variant="contained"
                    endIcon={<ArrowForwardIcon sx={{ fontSize: 16 }} />}
                    sx={{ ...pillBtn, bgcolor: ACTION, '&:hover': { bgcolor: '#a44331' } }}
                  >
                    Track order
                  </Button>
                ) : (
                  <Button
                    component={NextLink}
                    href={`/profile/orders/${o.id}`}
                    variant="outlined"
                    sx={{ ...pillBtn, color: INK, borderColor: LINE }}
                  >
                    View order
                  </Button>
                )}
                <Button
                  component={NextLink}
                  href="/support"
                  variant="outlined"
                  sx={{ ...pillBtn, color: INK, borderColor: LINE }}
                >
                  Contact seller
                </Button>
                <Button
                  component={NextLink}
                  href={`/profile/orders/${o.id}`}
                  sx={{ ...pillBtn, color: INK, ml: 'auto !important', px: 0 }}
                >
                  Order details
                </Button>
              </Stack>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}