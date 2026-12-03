
'use client';

import React from 'react';
import NextLink from 'next/link';

import {
  Box,
  Container,
  Stack,
  Typography,
  Button,
  Select,
  MenuItem,
  IconButton
} from '@mui/material';

import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { formatPrice } from '@/utils/formatPrice';

const TABS = ['All listings', 'New', 'Used', 'Refurbished'];

const priceOf = (p) => p.priceSale || p.price || 0;

export default function Marketplace({ categories = [], products = [] }) {
  const [tab, setTab] = React.useState('All listings');
  const [sort, setSort] = React.useState('recommended');
  const [showAll, setShowAll] = React.useState(false);
  const [wishlist, setWishlist] = React.useState([]);

  const list = React.useMemo(() => {
    let result =
      tab === 'All listings'
        ? [...products]
        : products.filter(
            (p) =>
              p.condition?.toLowerCase() === tab.toLowerCase()
          );

    if (sort === 'low') {
      result.sort((a, b) => priceOf(a) - priceOf(b));
    }

    if (sort === 'high') {
      result.sort((a, b) => priceOf(b) - priceOf(a));
    }

    return result;
  }, [products, tab, sort]);

  const visibleProducts = showAll ? list.slice(0, 8) : list.slice(0, 6);

  const toggleWishlist = (e, id) => {
    e.preventDefault();
    e.stopPropagation();

    setWishlist((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  return (
    <Box
  sx={{
    width: '100%',
    maxWidth: '1320px',
    mx: 'auto',
    px: { xs: 2, md: 3 },
    py: { xs: 4, md: 5 },
    boxSizing: 'border-box'
  }}
>
      {/* SECTION HEADING */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{ mb: 2.5 }}
      >
        <Typography
          component="h2"
          sx={{
            fontSize: { xs: 23, md: 28 },
            fontWeight: 700,
            letterSpacing: '-1px',
            color: '#24201f'
          }}
        >
          Explore the marketplace.
        </Typography>

        <Typography
          component={NextLink}
          href="/categories"
          sx={{
            fontSize: 14,
            fontWeight: 600,
            color: '#24201f',
            textDecoration: 'underline',
            textUnderlineOffset: '4px',
            whiteSpace: 'nowrap'
          }}
        >
          All {categories.length} categories
        </Typography>
      </Stack>

      {/* FILTER TABS AND SORT */}
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          borderBottom: '1px solid #dedede',
          mb: 2.5,
          overflowX: 'auto'
        }}
      >
        <Stack
          direction="row"
          gap={{ xs: 2, md: 3 }}
          sx={{ flexShrink: 0 }}
        >
          {TABS.map((t) => (
            <Box
              key={t}
              onClick={() => {
                setTab(t);
                setShowAll(false);
              }}
              sx={{
                py: 1.25,
                fontSize: 14,
                cursor: 'pointer',
                fontWeight: tab === t ? 600 : 400,
                color: tab === t ? '#24201f' : '#716b68',
                borderBottom: '2px solid',
                borderColor: tab === t ? '#c74735' : 'transparent',
                mb: '-1px',
                whiteSpace: 'nowrap'
              }}
            >
              {t}
            </Box>
          ))}
        </Stack>

        <Stack
          direction="row"
          alignItems="center"
          gap={0.5}
          sx={{ flexShrink: 0, ml: 2 }}
        >
          <Select
            variant="standard"
            disableUnderline
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            sx={{
              fontSize: 13,
              color: '#24201f',
              '& .MuiSelect-select': {
                py: 1
              }
            }}
          >
            <MenuItem value="recommended">Recommended</MenuItem>
            <MenuItem value="low">Price: low to high</MenuItem>
            <MenuItem value="high">Price: high to low</MenuItem>
          </Select>
        </Stack>
      </Stack>

      {/* PRODUCT GRID */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0, 1fr))',
            sm: 'repeat(3, minmax(0, 1fr))',
            md: 'repeat(4, minmax(0, 1fr))',
            lg: 'repeat(6, minmax(0, 1fr))'
          },
          gap: { xs: 1.5, md: 2 }
        }}
      >
        {visibleProducts.map((p) => {
          const isWishlisted = wishlist.includes(p._id);

          return (
            <Box
              key={p._id}
              component={NextLink}
              href={`/product/${p.slug}`}
              sx={{
                minWidth: 0,
                textDecoration: 'none',
                color: '#24201f',
                display: 'block'
              }}
            >
              {/* PRODUCT IMAGE */}
              <Box
                sx={{
                  position: 'relative',
                  aspectRatio: '1 / 1.2',
                  bgcolor: '#f3f3f0',
                  borderRadius: '16px 16px 0 0',
                  overflow: 'hidden',
                  borderTop: '9px solid #e0e0e0',
                  borderBottom: '9px solid #e0e0e0',
                  mb: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <Box
                  component="img"
                  src={p.images?.[0]?.url || '/images/placeholder.png'}
                  alt={p.name}
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    transition: 'transform 0.3s ease',
                    '&:hover': {
                      transform: 'scale(1.04)'
                    }
                  }}
                />

                {/* WISHLIST */}
                <IconButton
                  onClick={(e) => toggleWishlist(e, p._id)}
                  sx={{
                    position: 'absolute',
                    top: 7,
                    right: 7,
                    width: 40,
                    height: 40,
                    bgcolor: '#fff',
                    color: isWishlisted ? '#c74735' : '#778087',
                    '&:hover': {
                      bgcolor: '#fff'
                    }
                  }}
                >
                  {isWishlisted ? (
                    <FavoriteIcon />
                  ) : (
                    <FavoriteBorderIcon />
                  )}
                </IconButton>
              </Box>

              {/* PRODUCT DETAILS */}
              <Box sx={{ px: 1.2 }}>
                <Typography
                  sx={{
                    fontSize: 14,
                    fontWeight: 600,
                    lineHeight: 1.6,
                    minHeight: 44,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden'
                  }}
                >
                  {p.name}
                </Typography>

                <Typography
                  sx={{
                    mt: 0.3,
                    fontSize: 16,
                    fontWeight: 700,
                    color: priceOf(p) ? '#24201f' : '#ee9b00'
                  }}
                >
                  {priceOf(p)
                    ? formatPrice(priceOf(p))
                    : 'Price on request'}
                </Typography>
              </Box>
            </Box>
          );
        })}

        {!list.length && (
          <Typography sx={{ color: '#716b68', py: 4 }}>
            No listings found.
          </Typography>
        )}
      </Box>

      {/* BOTTOM LINKS */}
      {list.length > 0 && (
        <Stack
          direction="row"
          flexWrap="wrap"
          gap={3}
          sx={{ mt: 3 }}
        >
          {list.length > 6 && (
            <Typography
              onClick={() => setShowAll(!showAll)}
              sx={{
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
                textUnderlineOffset: '4px',
                color: '#24201f'
              }}
            >
              {showAll ? 'Show fewer items' : `Show all ${Math.min(list.length, 8)} items`}
            </Typography>
          )}

          <Typography
            component={NextLink}
            href="/products"
            sx={{
              fontSize: 14,
              fontWeight: 600,
              textDecoration: 'underline',
              textUnderlineOffset: '4px',
              color: '#24201f'
            }}
          >
            See all listings on Wreeo
          </Typography>
        </Stack>
      )}
    </Box>
  );
}
