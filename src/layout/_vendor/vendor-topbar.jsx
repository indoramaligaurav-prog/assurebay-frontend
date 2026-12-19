'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/navigation';

// mui

import { Box, IconButton, InputBase, Stack, Typography } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';

// components (shared with the storefront header, so a vendor keeps every buyer action)
import Logo from '@/components/logo';
import UserSelect from '@/components/select/user-select';
import WishlistWidget from '@/components/widgets/wishlist';
import CartWidget from '@/components/widgets/cart';
import MessagesWidget from '@/components/widgets/messages';
import OrdersDrawer from '@/components/_main/profile/orders-drawer';
import ShippingCurrencyDialog from '@/components/dialog/Shippingcurrencydialog';
import NotificationsPopover from '@/components/popover/notification';

// currency
import { useDispatch } from '@/redux';
import { setCurrency } from '@/redux/slices/currency';
import { useGeoPrefs } from '@/hooks/useGeoPrefs';
import countries from '@/data/countries.json';

import { V } from './tokens';

const BODY = '#5C5C5C';
const HOVER = '#212121';

const Ico = ({ size = 20, children }) => (
  <svg
    viewBox="0 0 24 24"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flex: 'none' }}
  >
    {children}
  </svg>
);

// Marketplace-style header from the seller dashboard prototype.
// Separate from src/layout/_main/navbar, which stays untouched.
export default function VendorTopbar({ branding, onMenuClick }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const { checkout } = useSelector(({ product }) => product);
  const [query, setQuery] = React.useState('');

  // currency / destination (same behaviour as the storefront header)
  const { prefs, loading: detecting, savePrefs } = useGeoPrefs(countries);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const handleDialogClose = (result) => {
    setDialogOpen(false);
    if (result) {
      savePrefs({ currency: result.currency });
      dispatch(setCurrency(result.currency));
    }
  };
  const currencyLabel = prefs?.currency ?? '···';

  const handleSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <Box
        component="header"
        sx={{
          position: 'relative',
          zIndex: 30,
          bgcolor: '#fff',
          color: '#212121',
          // soft divider that starts where the sidebar ends, as in the prototype
          '&::after': {
            content: '""',
            position: 'absolute',
            pointerEvents: 'none',
            left: { xs: 0, md: 200 },
            right: 0,
            bottom: 0,
            height: '1px',
            background: V.hairline,
            boxShadow: 'rgba(29,29,31,.07) 0 3px 8px, rgba(29,29,31,.035) 0 8px 22px'
          }
        }}
      >
        <Box
          sx={{
            width: { xs: 'calc(100% - 32px)', md: 'calc(100% - 48px)', lg: 'calc(100% - 80px)' },
            maxWidth: 1680,
            mx: 'auto',
            minHeight: { xs: 64, md: 84 },
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0,1fr) auto',
              md: '150px minmax(200px, 560px) minmax(max-content, 1fr)',
              lg: '190px minmax(200px, 560px) minmax(max-content, 1fr)'
            },
            columnGap: { xs: '8px', md: '20px' },
            rowGap: '9px',
            alignItems: 'center',
            py: { xs: '11px', md: 0 }
          }}
        >
          {/* logo (+ menu button below md) */}
          <Stack direction="row" alignItems="center" spacing={1} sx={{ gridArea: { xs: '1 / 1', md: 'auto' }, minWidth: 0 }}>
            <IconButton
              aria-label="Open seller menu"
              onClick={onMenuClick}
              size="small"
              sx={{ display: { xs: 'inline-flex', md: 'none' }, border: '1px solid #e5e7eb', borderRadius: '8px' }}
            >
              <MenuIcon fontSize="small" />
            </IconButton>
            <Box
              sx={{
                width: { xs: 104, md: 116 },
                minHeight: 44,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '& a': { display: 'flex', alignItems: 'center', width: '100%' },
                '& img, & svg': { display: 'block', width: '100%', height: 'auto', objectFit: 'contain' }
              }}
            >
              <Logo branding={branding} />
            </Box>
          </Stack>

          {/* search */}
          <Box
            component="form"
            role="search"
            aria-label="Find products"
            onSubmit={handleSearch}
            sx={{
              gridArea: { xs: '2 / 1 / auto / -1', md: 'auto' },
              display: 'flex',
              alignItems: 'center',
              gap: '9px',
              width: '100%',
              minWidth: 0,
              height: 40,
              py: '3px',
              pl: { xs: '13px', md: '18px' },
              pr: '5px',
              bgcolor: '#F3F3F3',
              border: '1px solid #DEDEDE',
              borderRadius: '25px',
              '&:focus-within': { borderColor: '#B4BCCB', boxShadow: '0 0 0 2px rgba(49,95,214,.1)' }
            }}
          >
            <InputBase
              fullWidth
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find products"
              inputProps={{ 'aria-label': 'Find products', autoComplete: 'off' }}
              sx={{ fontSize: 14, '& input::placeholder': { color: '#5C5C5C', opacity: 1 } }}
            />
            <IconButton
              type="submit"
              aria-label="Search products"
              sx={{
                width: 31,
                height: 31,
                flex: 'none',
                bgcolor: '#F58451',
                color: '#242424',
                '&:hover': { bgcolor: '#EF7541' }
              }}
            >
              <Ico size={18}>
                <circle cx="10.8" cy="10.8" r="6.9" />
                <path d="m16 16 5 5" />
              </Ico>
            </IconButton>
          </Box>

          {/* tools: same widgets as the storefront header */}
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="flex-end"
            sx={{
              gridArea: { xs: '1 / 2', md: 'auto' },
              justifySelf: 'end',
              gap: { xs: '8px', md: '14px' },
              color: BODY
            }}
          >

              <Box
              component="button"
              type="button"
              onClick={() => setDialogOpen(true)}
              aria-label="Delivery destination and currency"
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '4px',
                minWidth: { sm: 64, lg: 88 },
                minHeight: 44,
                p: 0,
                border: 0,
                bgcolor: 'transparent',
                font: 'inherit',
                fontSize: 12,
                lineHeight: 1.1,
                color: BODY,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                '&:hover': { color: HOVER }
              }}
            >
              <Ico size={25}>
                <circle cx="12" cy="12" r="9" />
                <ellipse cx="12" cy="12" rx="4" ry="9" />
                <path d="M3 12h18" />
              </Ico>
              <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {detecting ? '···' : currencyLabel}
                <Ico size={9}>
                  <path d="m6 9 6 6 6-6" />
                </Ico>
              </Box>
            </Box>

            <Box
              sx={{
                display: { xs: 'none', sm: 'flex' },
                alignItems: 'center',
                gap: { sm: '4px', lg: '8px' },
                '& svg': { width: '25px !important', height: '25px !important' },
                '& button, & a': {
                  minWidth: { sm: 64, lg: 88 },
                  minHeight: 44,
                  p: '0 !important', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: '4px',
                  color: BODY,
                  '&:hover': { color: HOVER, bgcolor: 'transparent' }
                },
                '& .MuiTypography-root': { fontSize: '12px', lineHeight: 1.1 }
              }}
            >
            <WishlistWidget />
<CartWidget checkout={checkout} />
<MessagesWidget />
<Box
  sx={{
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '4px',
    minWidth: { sm: 64, lg: 88 },
    minHeight: 44,
    '& button': { width: 'auto !important', height: 'auto !important', minHeight: '0 !important' }
  }}
>
  <NotificationsPopover />
  <Typography>Notifications</Typography>
</Box>
            </Box>

          

            <UserSelect />
          </Stack>
        </Box>
      </Box>

      <ShippingCurrencyDialog open={dialogOpen} onClose={handleDialogClose} initialPrefs={prefs} detecting={detecting} />
    </>
  );
}

VendorTopbar.propTypes = {
  onMenuClick: PropTypes.func.isRequired
};
