'use client';
import React, { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import { Box, Menu, MenuItem, Skeleton, Typography } from '@mui/material';
import { LuSearch, LuArrowUpDown, LuSlidersHorizontal, LuChevronDown, LuChevronRight, LuImage, LuPlus } from 'react-icons/lu';

import * as api from 'src/services';
import { getAssetUrl } from '@/utils/getAssetUrl';
import { currencyConfig } from '@/utils/currency';
import CreateListingModal from '@/components/forms/product/create-listing-modal';

const INK = '#20242D';
const MUTED = '#667576';
const LINE = 'rgba(29,29,31,.09)';
const ACTION = '#EF7541';

// same tabs and status mapping as before
const TABS = [
  { label: 'Active', status: 'published' },
  { label: 'Inactive', status: 'pending' },
  { label: 'Drafts', status: 'draft' },
  { label: 'Scheduled', status: 'scheduled' },
  { label: 'Rejected', status: 'reject' }
];

const STATUS_VIEW = {
  published: { label: 'Active', dot: '#2E9E5B' },
  pending: { label: 'Pending approval', dot: '#E0A21B' },
  draft: { label: 'Draft', dot: '#9AA3A4' },
  scheduled: { label: 'Scheduled', dot: '#3F7BD8' },
  reject: { label: 'Rejected', dot: '#D64545' }
};

const SORTS = [
  { key: 'default', label: 'Default order' },
  { key: 'title', label: 'Title A–Z' },
  { key: 'priceAsc', label: 'Price: low to high' },
  { key: 'priceDesc', label: 'Price: high to low' },
  { key: 'stockAsc', label: 'Stock: low to high' }
];

const STOCK_FILTERS = [
  { key: 'all', label: 'All stock levels' },
  { key: 'in', label: 'In stock' },
  { key: 'low', label: 'Low stock (under 10)' },
  { key: 'out', label: 'Out of stock' }
];

const stockOf = (row) => (row?.hasVariations ? row?.variations?.reduce((sum, v) => sum + (v.stock || 0), 0) : row?.stock) ?? 0;
const sellingPriceOf = (row) => {
  const mrp = Number(row?.mrp) || 0;
  const disc = Number(row?.discountPrice) || 0;
  return disc > 0 && (!mrp || disc < mrp) ? disc : mrp;
};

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

function ProductRow({ row, symbol, onOpen }) {
  const img = row?.image || row?.images?.[0]?.url;
  const stock = stockOf(row);
  const mrp = Number(row?.mrp) || 0;
  const selling = sellingPriceOf(row);
  const off = mrp && selling && selling < mrp ? Math.round(((mrp - selling) / mrp) * 100) : 0;
  const sku = row?.sku || row?.variations?.[0]?.sku;
  const status = STATUS_VIEW[row?.status] || { label: row?.status || '—', dot: '#9AA3A4' };
  const locked = row?.status === 'pending'; // editing stays disabled while pending approval, as before
  const fmt = (n) => `${symbol}${Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  const views = Number(row?.views) > 0 ? row.views : '—';

  const cell = { py: '16px', px: '12px', fontSize: 15, color: INK, verticalAlign: 'middle' };

  return (
    <Box component="tr" sx={{ '& td': { borderTop: `1px solid ${LINE}` }, '&:hover': { bgcolor: '#FBFBFB' } }}>
      <Box component="td" sx={{ ...cell, pl: '24px', minWidth: 280 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Box sx={{ width: 52, height: 52, flex: 'none', borderRadius: '10px', bgcolor: '#F3F4F6', overflow: 'hidden', display: 'grid', placeItems: 'center', color: '#9AA3A4' }}>
            {img ? <img src={getAssetUrl(img)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <LuImage size={22} />}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontSize: 16, fontWeight: 500, color: INK, lineHeight: 1.3, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {row?.title}
            </Typography>
            <Typography sx={{ fontSize: 13.5, color: MUTED, mt: '2px' }}>{sku || `ID ${row?._id?.slice(-8)?.toUpperCase()}`}</Typography>
          </Box>
        </Box>
      </Box>

      <Box component="td" sx={{ ...cell, textAlign: 'right', whiteSpace: 'nowrap' }}>
        <Typography sx={{ fontSize: 17, fontWeight: 600, color: INK }}>{selling ? fmt(selling) : '—'}</Typography>
        {off > 0 && (
          <Typography sx={{ fontSize: 13, color: MUTED }}>
            MRP {fmt(mrp)} <span style={{ margin: '0 6px', color: '#D5D8DC' }}>|</span> {off}% off
          </Typography>
        )}
      </Box>

      <Box component="td" sx={{ ...cell, textAlign: 'right', fontSize: 17, color: stock < 1 ? '#C62828' : INK }}>
        {stock}
      </Box>

      <Box component="td" sx={{ ...cell, textAlign: 'right', color: MUTED }}>
        {views}
      </Box>

      <Box component="td" sx={{ ...cell, whiteSpace: 'nowrap' }}>
        <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: 14.5 }}>
          <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: status.dot }} />
          {status.label}
        </Box>
      </Box>

      <Box component="td" sx={{ ...cell, pr: '24px', textAlign: 'right', whiteSpace: 'nowrap' }}>
        <Box
          component="button"
          type="button"
          disabled={locked}
          title={locked ? 'Pending approval — editing disabled' : 'View / edit'}
          onClick={() => onOpen(row)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            border: 0,
            bgcolor: 'transparent',
            font: 'inherit',
            fontSize: 15,
            color: INK,
            cursor: locked ? 'not-allowed' : 'pointer',
            opacity: locked ? 0.4 : 1,
            '&:hover': locked ? {} : { color: ACTION }
          }}
        >
          View <LuChevronRight size={15} />
        </Box>
      </Box>
    </Box>
  );
}
ProductRow.propTypes = { row: PropTypes.object.isRequired, symbol: PropTypes.string.isRequired, onOpen: PropTypes.func.isRequired };

export default function VendorProducts({ isVendor = false }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useSelector((state) => state.user.user);
  const symbol = currencyConfig[user?.zone?.country || 'US']?.symbol || '$';

  const [activeTab, setActiveTab] = useState('Active');
  const [searchTerm, setSearchTerm] = useState('');
  const [sort, setSort] = useState('default');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortAnchor, setSortAnchor] = useState(null);
  const [filterAnchor, setFilterAnchor] = useState(null);
  const [openCreate, setOpenCreate] = useState(false);

  // unchanged query
  const { data, isPending: isLoading } = useQuery({
    queryKey: ['admin-products', false, searchParams.toString(), isVendor],
    queryFn: () => api[isVendor ? 'getProductsByVendor' : 'getProductsByAdmin'](searchParams.toString())
  });
  const rows = data?.products || data?.data || data || [];

  const tab = TABS.find((t) => t.label === activeTab);
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    let list = (Array.isArray(rows) ? rows : [])
      .filter((r) => (tab?.status ? r.status === tab.status : true))
      .filter((r) => (q ? r.title?.toLowerCase().includes(q) || r._id?.toLowerCase().includes(q) || r.sku?.toLowerCase().includes(q) : true))
      .filter((r) => {
        const s = stockOf(r);
        return stockFilter === 'in' ? s > 0 : stockFilter === 'low' ? s > 0 && s < 10 : stockFilter === 'out' ? s < 1 : true;
      });
    if (sort === 'title') list = [...list].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    if (sort === 'priceAsc') list = [...list].sort((a, b) => sellingPriceOf(a) - sellingPriceOf(b));
    if (sort === 'priceDesc') list = [...list].sort((a, b) => sellingPriceOf(b) - sellingPriceOf(a));
    if (sort === 'stockAsc') list = [...list].sort((a, b) => stockOf(a) - stockOf(b));
    return list;
  }, [rows, tab, searchTerm, sort, stockFilter]);

  const th = { py: '14px', px: '12px', fontSize: 14.5, fontWeight: 500, color: INK, textAlign: 'left', whiteSpace: 'nowrap' };
  const tabLabel = activeTab.toLowerCase();

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      {/* heading */}
      <Box sx={{ display: 'flex', alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between', gap: 2, flexWrap: 'wrap', mb: '28px' }}>
        <Box>
          <Typography component="h1" sx={{ fontSize: { xs: 30, md: 38 }, fontWeight: 600, letterSpacing: '-.045em', lineHeight: 1.1, color: INK }}>
            Your products
          </Typography>
          <Typography sx={{ fontSize: 16, color: '#505D5E', mt: '8px' }}>Manage your listings, prices and stock.</Typography>
        </Box>
        <Box
          component="button"
          type="button"
          onClick={() => setOpenCreate(true)}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            height: 48,
            px: '22px',
            border: 0,
            borderRadius: '12px',
            bgcolor: INK,
            color: '#fff',
            font: 'inherit',
            fontSize: 16,
            fontWeight: 600,
            cursor: 'pointer',
            '&:hover': { bgcolor: '#000' }
          }}
        >
          <LuPlus size={18} /> Create listing
        </Box>
      </Box>

      {/* card */}
      <Box sx={{ bgcolor: '#fff', border: `1px solid ${LINE}`, borderRadius: '16px', boxShadow: 'rgba(29,29,31,.04) 0 2px 8px', overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', px: '24px', pt: '8px' }}>
          <Box role="tablist" sx={{ display: 'flex', gap: { xs: '20px', md: '30px' }, overflowX: 'auto', maxWidth: '100%' }}>
            {TABS.map((t) => {
              const active = t.label === activeTab;
              return (
                <Box
                  key={t.label}
                  component="button"
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(t.label)}
                  sx={{
                    py: '16px',
                    border: 0,
                    borderBottom: `2px solid ${active ? ACTION : 'transparent'}`,
                    bgcolor: 'transparent',
                    font: 'inherit',
                    fontSize: 16,
                    fontWeight: active ? 600 : 400,
                    color: active ? INK : '#505D5E',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    '&:hover': { color: INK }
                  }}
                >
                  {t.label}
                </Box>
              );
            })}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', py: '10px', flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', height: 40, width: { xs: '100%', sm: 270 }, px: '14px', bgcolor: '#F4F5F6', borderRadius: '10px', color: '#667576' }}>
              <LuSearch size={17} />
              <Box
                component="input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by item or SKU"
                aria-label="Search products"
                sx={{ flex: 1, minWidth: 0, border: 0, outline: 0, bgcolor: 'transparent', font: 'inherit', fontSize: 15, color: INK, '&::placeholder': { color: '#667576' } }}
              />
            </Box>
            <Box component="button" type="button" onClick={(e) => setSortAnchor(e.currentTarget)} sx={pill(sort !== 'default')}>
              <LuArrowUpDown size={16} /> Sort by <LuChevronDown size={14} />
            </Box>
            <Box component="button" type="button" onClick={(e) => setFilterAnchor(e.currentTarget)} sx={pill(stockFilter !== 'all')}>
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
        <Menu anchorEl={filterAnchor} open={Boolean(filterAnchor)} onClose={() => setFilterAnchor(null)}>
          {STOCK_FILTERS.map((s) => (
            <MenuItem key={s.key} selected={stockFilter === s.key} onClick={() => { setStockFilter(s.key); setFilterAnchor(null); }}>
              {s.label}
            </MenuItem>
          ))}
        </Menu>

        <Box sx={{ overflowX: 'auto' }}>
          <Box component="table" sx={{ width: '100%', minWidth: 820, borderCollapse: 'collapse' }}>
            <Box component="thead">
              <tr>
                <Box component="th" sx={{ ...th, pl: '24px' }}>Product</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Selling price</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Available</Box>
                <Box component="th" sx={{ ...th, textAlign: 'right' }}>Views (30 days)</Box>
                <Box component="th" sx={th}>Status</Box>
                <Box component="th" sx={{ ...th, pr: '24px', textAlign: 'right' }}>Actions</Box>
              </tr>
            </Box>
            <tbody>
              {isLoading ? (
                [...Array(4)].map((_, i) => (
                  <Box component="tr" key={i} sx={{ '& td': { borderTop: `1px solid ${LINE}`, p: '18px 12px' } }}>
                    {[...Array(6)].map((__, j) => (
                      <td key={j}><Skeleton /></td>
                    ))}
                  </Box>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <Box component="td" colSpan={6} sx={{ borderTop: `1px solid ${LINE}`, textAlign: 'center', py: '56px', color: MUTED, fontSize: 15 }}>
                    Looks like you don&apos;t have any {tabLabel} listings.
                  </Box>
                </tr>
              ) : (
                filtered.map((row) => (
                  <ProductRow key={row._id} row={row} symbol={symbol} onOpen={(r) => router.push(`/vendor/products/${r.slug || r._id}`)} />
                ))
              )}
            </tbody>
          </Box>
        </Box>
      </Box>

      <CreateListingModal open={openCreate} onClose={() => setOpenCreate(false)} isVendor={isVendor} />
    </Box>
  );
}

VendorProducts.propTypes = { isVendor: PropTypes.bool };