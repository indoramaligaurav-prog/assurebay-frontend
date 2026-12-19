import React from 'react';
import PropTypes from 'prop-types';
import { usePathname } from 'next/navigation';
import { useRouter } from '@bprogress/next';
import { useQuery } from '@tanstack/react-query';

// mui
import { Box, Drawer, IconButton, Typography, useMediaQuery, useTheme } from '@mui/material';

// icons (same set as before, plus the pages that already exist as routes)
import { LuLayoutDashboard } from 'react-icons/lu';
import { BsShop, BsCart3, BsChatSquareQuote } from 'react-icons/bs';
import { HiOutlineShoppingBag } from 'react-icons/hi2';
import { IoSettingsOutline, IoCloseOutline } from 'react-icons/io5';
import { BiSupport } from 'react-icons/bi';
import { LuWallet, LuMegaphone } from 'react-icons/lu';

// api
import * as api from 'src/services';

import { V, VENDOR_LAYOUT } from '../tokens';

/**
 * Vendor navigation. Routes are unchanged: every item goes to /vendor/<slug>
 * and is active when pathname === '/vendor/' + slug.
 * `group` only controls which labelled block the item sits in.
 */
export const navlinks = [
  { id: 1, title: 'Overview', slug: 'dashboard', icon: <LuLayoutDashboard />, group: 'main' },
  { id: 2, title: 'Products', slug: 'products', icon: <BsShop />, isSearch: true, group: 'main' },
  { id: 3, title: 'Orders', slug: 'orders', icon: <BsCart3 />, isSearch: true, group: 'main' },
  { id: 4, title: 'Quote Request', slug: 'qouterequest', icon: <BsChatSquareQuote />, isSearch: true, group: 'main' },
  { id: 5, title: 'Payments', slug: 'payments', icon: <LuWallet />, group: 'main' },
  { id: 6, title: 'My shop', slug: 'shop', icon: <HiOutlineShoppingBag />, group: 'shop' },
  { id: 7, title: 'Advertisements', slug: 'advertisements', icon: <LuMegaphone />, group: 'shop' },
  { id: 8, title: 'Help & support', slug: 'support', icon: <BiSupport />, group: 'support' },
  { id: 9, title: 'Settings', slug: 'settings', icon: <IoSettingsOutline />, group: 'support' }
];

const GROUPS = [
  { key: 'main', label: null },
  { key: 'shop', label: 'Manage your shop' },
  { key: 'support', label: 'Support' }
];

function NavContent({ onNavigate }) {
  const pathname = usePathname();

  // Same query key the shop settings page uses, so this shares its cache.
  const { data } = useQuery({
    queryKey: ['get-vendor-shop'],
    queryFn: api.getVendorShop,
    retry: false
  });
  const shopName = data?.data?.name || 'Your store';

  return (
    <Box component="nav" aria-label="Seller navigation" sx={{ display: 'flex', flexDirection: 'column', pt: '25px', pb: '18px' }}>
      <Box
        component="button"
        type="button"
        onClick={() => onNavigate('/vendor/shop')}
        title={shopName}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: '3px',
          alignItems: 'flex-start',
          minWidth: 0,
          width: '100%',
          px: '24px',
          pb: '24px',
          border: 0,
          bgcolor: 'transparent',
          textAlign: 'left',
          cursor: 'pointer',
          font: 'inherit',
          '&:hover .shop-name': { color: V.action },
          '&:focus-visible': { outline: `2px solid ${V.action}`, outlineOffset: '-2px' }
        }}
      >
        <Typography
          className="shop-name"
          component="strong"
          sx={{
            display: 'block',
            maxWidth: '100%',
            fontSize: 16,
            fontWeight: 500,
            lineHeight: 1.35,
            letterSpacing: '-.2px',
            color: V.shopName,
            overflow: 'hidden',
            whiteSpace: 'nowrap',
            textOverflow: 'ellipsis'
          }}
        >
          {shopName}
        </Typography>
        <Typography component="span" sx={{ fontSize: 12, lineHeight: 1.4, color: V.shopSub }}>
          Seller account
        </Typography>
      </Box>

      {GROUPS.map((group) => (
        <Box key={group.key} sx={{ display: 'flex', flexDirection: 'column', gap: '3px', mb: '25px', '&:last-of-type': { mb: 0 } }}>
          {group.label && (
            <Typography sx={{ px: '24px', mt: '5px', mb: '8px', fontSize: 12, color: V.label }}>{group.label}</Typography>
          )}
          {navlinks
            .filter((item) => item.group === group.key)
            .map((item) => {
              const active = pathname === '/vendor/' + item.slug;
              return (
                <Box
                  key={item.id}
                  component="a"
                  href={'/vendor/' + item.slug}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    // keep the existing client-side navigation
                    e.preventDefault();
                    onNavigate('/vendor/' + item.slug);
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '13px',
                    minHeight: 49,
                    mx: '8px',
                    px: '15px',
                    py: '13px',
                    borderRadius: '12px',
                    fontSize: 15,
                    lineHeight: 1.4,
                    fontWeight: active ? 500 : 400,
                    textDecoration: 'none',
                    color: active ? '#fff' : V.nav,
                    bgcolor: active ? V.action : 'transparent',
                    boxShadow: active
                      ? 'rgba(29,29,31,.2) 0 3px 8px -4px, rgba(29,29,31,.035) 0 0 0 1px inset'
                      : 'none',
                    '& svg': { width: 22, height: 22, flex: 'none' },
                    '&:hover': active ? {} : { bgcolor: V.navHoverBg, color: V.navHoverText },
                    '&:focus-visible': { outline: '2px solid #004F58', outlineOffset: '-3px' }
                  }}
                >
                  {item.icon}
                  <span>{item.title}</span>
                </Box>
              );
            })}
        </Box>
      ))}
    </Box>
  );
}
NavContent.propTypes = { onNavigate: PropTypes.func.isRequired };

export default function Sidebar({ handleDrawerToggle, open }) {
  const theme = useTheme();
  const router = useRouter();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const go = (href) => {
    router.push(href);
    // on mobile the sidebar is a drawer, so close it after navigating
    if (isMobile && open) handleDrawerToggle();
  };

  return (
    <>
      {/* Desktop: fixed-width rail that follows the page height (stays in view while the page scrolls) */}
      <Box
        component="aside"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: VENDOR_LAYOUT.rail,
          flex: `0 0 ${VENDOR_LAYOUT.rail}px`,
          bgcolor: '#fff',
          position: 'relative',
          zIndex: 1,
          boxShadow: `${V.hairline} -1px 0 0 0 inset, rgba(29,29,31,.15) 7px 0 22px -14px`
        }}
      >
        <Box sx={{ position: 'sticky', top: 0, maxHeight: '100vh', overflowY: 'auto', scrollbarWidth: 'thin' }}>
          <NavContent onNavigate={go} />
        </Box>
      </Box>

      {/* Mobile / tablet: the same menu in a drawer, opened from the topbar hamburger */}
      <Drawer
        open={isMobile && open}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        PaperProps={{ sx: { width: 260, maxWidth: '85vw', bgcolor: '#fff' } }}
        sx={{ display: { xs: 'block', md: 'none' }, zIndex: (t) => t.zIndex.drawer + 2 }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pt: 1 }}>
          <IconButton aria-label="Close menu" onClick={handleDrawerToggle} size="small">
            <IoCloseOutline size={22} />
          </IconButton>
        </Box>
        <Box sx={{ mt: '-16px' }}>
          <NavContent onNavigate={go} />
        </Box>
      </Drawer>
    </>
  );
}

Sidebar.propTypes = {
  handleDrawerToggle: PropTypes.func.isRequired,
  open: PropTypes.bool.isRequired
};
