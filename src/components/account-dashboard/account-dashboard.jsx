'use client';

import React, { useState } from 'react';
import {
  Box,
  Drawer,
  IconButton,
  Typography
} from '@mui/material';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { MdMenu } from 'react-icons/md';
import { FiChevronRight, FiShoppingBag } from 'react-icons/fi';

import AccountSidebar from './account-sidebar';

// Same width and side gutter as the site header
const PAGE_WIDTH = 1264;
const EDGE = 'clamp(16px, 4vw, 44px)';
const RAIL = 190;
const GAP = 'clamp(12px, 1.4vw, 20px)';

const INK = '#15171A';
const MUTED = '#676D76';
const LINE = '#E1E4E8';
const BRAND = '#EC5800';

const pageDetails = {
  '/profile': {
    title: 'Overview',
    description: 'Your orders, messages and buying activity, in one place.'
  },
  '/profile/orders': {
    title: 'My orders',
    description: 'Track deliveries and find the details behind each purchase.'
  },
  '/profile/wishlist': {
    title: 'Your wishlist',
    description: 'Keep the things you want to come back to.'
  },
  '/profile/general': {
    title: 'Account settings',
    description: 'Manage your personal information.'
  },
  '/profile/change-password': {
    title: 'Change password',
    description: 'Keep your account secure.'
  },
  '/cart': {
    title: 'Your cart',
    description: 'Review your items before checkout.'
  },
  '/profile/messages': {
  title: 'Messages',
  description: 'Your conversations, with the product and order close by.'
},
};

export default function AccountDashboard({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const page = pageDetails[pathname] || pageDetails['/profile'];

  return (
    <Box sx={{ bgcolor: '#FFFFFF', minHeight: 'calc(100vh - 150px)' }}>
      <Box
        sx={{
          width: `calc(100% - 2 * ${EDGE})`,
          maxWidth: PAGE_WIDTH,
          mx: 'auto',
          pt: { xs: '10px', md: '22px' },
          pb: '32px',
          display: { xs: 'block', md: 'grid' },
          gridTemplateColumns: `${RAIL}px minmax(0, 1fr)`,
          columnGap: GAP,
          alignItems: 'start'
        }}
      >
        {/* Desktop sidebar */}
        <Box
          component="aside"
          sx={{
            display: { xs: 'none', md: 'block' },
            minWidth: 0,
            position: 'sticky',
            top: 16
          }}
        >
          <AccountSidebar />
        </Box>

        {/* Main content */}
        <Box component="main" sx={{ minWidth: 0 }}>
          {/* Mobile heading and menu */}
          <Box
            sx={{
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              gap: 1.5,
              mb: 2.5
            }}
          >
            <IconButton
              aria-label="Open account menu"
              onClick={() => setMobileOpen(true)}
              sx={{ bgcolor: '#FFFFFF', border: `1px solid ${LINE}` }}
            >
              <MdMenu />
            </IconButton>

            <Box>
              <Typography fontWeight={500} color={INK}>
                {page.title}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                My account
              </Typography>
            </Box>
          </Box>

          {/* Desktop breadcrumb */}
          {/* <Box
            component="nav"
            aria-label="Breadcrumb"
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              gap: '8px',
              color: MUTED,
              fontSize: 14,
              lineHeight: '20px'
            }}
          >
            <Link href="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>
              My account
            </Link>
            <FiChevronRight size={11} />
            <span aria-current="page">{page.title}</span>
          </Box> */}

          {/* Desktop page heading */}
          {/* <Box
            sx={{
              display: { xs: 'none', md: 'flex' },
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '18px',
              mt: '16px',
              mb: '23px'
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography
                component="h1"
                sx={{
                  fontSize: 28,
                  lineHeight: 1.3,
                  fontWeight: 500,
                  letterSpacing: '-0.8px',
                  color: INK
                }}
              >
                {page.title}
              </Typography>

              <Typography sx={{ mt: '6px', color: MUTED, fontSize: 13 }}>
                {page.description}
              </Typography>
            </Box>

            <Box
              component="button"
              type="button"
              onClick={() => router.push('/products')}
              sx={{
                display: 'inline-flex',
                flexShrink: 0,
                alignItems: 'center',
                gap: '10px',
                minHeight: 44,
                pl: '6px',
                pr: '14px',
                border: '1px solid rgba(236,88,0,.16)',
                borderRadius: '6px',
                bgcolor: 'rgba(236,88,0,.06)',
                color: INK,
                fontFamily: 'inherit',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
                '&:hover': { bgcolor: 'rgba(236,88,0,.10)' }
              }}
            >
              <Box
                component="span"
                sx={{
                  display: 'grid',
                  placeItems: 'center',
                  width: 30,
                  height: 30,
                  borderRadius: '5px',
                  bgcolor: 'rgba(236,88,0,.10)',
                  color: BRAND
                }}
              >
                <FiShoppingBag size={16} />
              </Box>
              Continue shopping
            </Box>
          </Box> */}

          {children}
        </Box>
      </Box>

      {/* Mobile navigation */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        PaperProps={{
          sx: { width: 260, bgcolor: '#FFFFFF', p: 1.5 }
        }}
      >
        <AccountSidebar onNavigate={() => setMobileOpen(false)} />
      </Drawer>
    </Box>
  );
}