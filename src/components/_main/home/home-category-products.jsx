
'use client';

import React from 'react';
import Link from 'next/link';
import {
  Box,
  Stack,
  Typography,
  Paper,
  IconButton
} from '@mui/material';

import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
import DirectionsBoatOutlinedIcon from '@mui/icons-material/DirectionsBoatOutlined';
import AnchorOutlinedIcon from '@mui/icons-material/AnchorOutlined';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

import ProductList from '@/components/_main/home/products';

const categoryIcons = [
  StorefrontOutlinedIcon,
  FactoryOutlinedIcon,
  DirectionsBoatOutlinedIcon,
  AnchorOutlinedIcon
];

export default function HomeCategoryProducts({
  categories = [],
  products = []
}) {
  const categoryList = categories.slice(0, 4);

  return (
    <Box
      sx={{
        maxWidth: '1320px',
        width: '100%',
        mx: 'auto',
        px: { xs: 2, md: 3 },
        py: { xs: 3, md: 4 }
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '270px minmax(0, 1fr)'
          },
          gap: { xs: 3, md: 4 },
          alignItems: 'start'
        }}
      >
        {/* LEFT: SHOP BY CATEGORY */}
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontSize: { xs: 21, md: 24 },
              mb: 2
            }}
          >
            Shop by category
          </Typography>

          <Stack spacing={0.8}>
            {categoryList.map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];

              const name = category.name || category.title || 'Category';
              const slug = category.slug || category._id;

              return (
                <Paper
                  key={category._id || slug || index}
                  component={Link}
                   href={`/products?category=${encodeURIComponent(slug)}`}
                  elevation={0}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 1.5,
                    py: 1.5,
                    minHeight: 65,
                    borderRadius: 2,
                    backgroundColor: '#f6f5f3',
                    textDecoration: 'none',
                    color: '#222',
                    transition: 'all 0.2s ease',

                    '&:hover': {
                      backgroundColor: '#f0e9e5',
                      transform: 'translateX(3px)'
                    }
                  }}
                >
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      minWidth: 38,
                      borderRadius: 1.5,
                      backgroundColor: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Icon sx={{ fontSize: 22, color: '#555' }} />
                  </Box>

                  <Typography
                    sx={{
                      fontSize: 15,
                      fontWeight: 600,
                      flex: 1
                    }}
                  >
                    {name}
                  </Typography>

                  <ArrowForwardIosIcon
                    sx={{
                      fontSize: 13,
                      color: '#555'
                    }}
                  />
                </Paper>
              );
            })}
          </Stack>

          {categories.length > 4 && (
            <Typography
              component={Link}
              href="/products"
              sx={{
                display: 'inline-block',
                mt: 1.5,
                color: '#c74735',
                fontSize: 14,
                fontWeight: 600,
                textDecoration: 'none'
              }}
            >
              View all categories →
            </Typography>
          )}
        </Box>

        {/* RIGHT: EXISTING PRODUCT COMPONENT */}
        <Box
          sx={{
            minWidth: 0,
            '& > *': {
              mt: '0 !important'
            }
          }}
        >
          <ProductList
            title="Recently viewed items"
            path="?featured=true"
            data={products}
          />
        </Box>
      </Box>
    </Box>
  );
}
