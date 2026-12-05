'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Avatar,
  Box,
  Divider,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography
} from '@mui/material';

import {
  FiGrid,
  FiShoppingBag,
  FiMessageCircle,
  FiRefreshCw,
  FiUser,
  FiGlobe,
  FiHelpCircle,
  FiLogOut
} from 'react-icons/fi';

import { useDispatch, useSelector } from 'react-redux';
import { setLogout } from 'src/redux/slices/user';
import { resetWishlist } from 'src/redux/slices/wishlist';
import { deleteCookie } from '@/hooks/use-cookies';

const primaryItems = [
  { label: 'Overview', path: '/profile', icon: <FiGrid size={18} /> },
  { label: 'My orders', path: '/profile/orders', icon: <FiShoppingBag size={18} /> },
  { label: 'Messages', path: '/support', icon: <FiMessageCircle size={18} /> },
  { label: 'Product enquiries', path: '/qouterequest', icon: <FiRefreshCw size={18} /> },
  { label: 'Account settings', path: '/profile/general', icon: <FiUser size={18} /> }
];

export default function AccountSidebar({ onNavigate }) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);

  const fullName =
    [user?.firstName, user?.lastName].filter(Boolean).join(' ') ||
    user?.name ||
    'My Account';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const navigate = (path) => {
    router.push(path);
    onNavigate?.();
  };

  const logout = () => {
    deleteCookie('token');
    dispatch(setLogout());
    dispatch(resetWishlist());
    router.push('/');
    onNavigate?.();
  };

  const isActive = (item) => {
    if (item.label === 'Order tracking') return false;
    if (item.path === '/profile') return pathname === '/profile';
    if (item.path === '/support') return pathname === '/support' || pathname.startsWith('/support/');
    return pathname === item.path || pathname.startsWith(`${item.path}/`);
  };

  const renderItem = (item) => {
    const active = isActive(item);

    return (
      <ListItemButton
        key={item.label}
        selected={active}
        onClick={() => navigate(item.path)}
        sx={{
          position: 'relative',
          minHeight: 44,
          px: '12px',
          mb: '4px',
          borderRadius: '9px',
          color: active ? '#15171A' : '#676D76',
          '& .MuiListItemIcon-root': { color: active ? '#15171A' : '#676D76' },
          '&.Mui-selected': {
            bgcolor: 'rgba(236,88,0,.10)',
            '&:hover': { bgcolor: 'rgba(236,88,0,.10)' },
            '&::before': {
              content: '""',
              position: 'absolute',
              left: -4,
              top: 8,
              bottom: 8,
              width: 3,
              borderRadius: '3px',
              bgcolor: '#EC5800'
            }
          },
          '&:hover': { bgcolor: '#F7F8FA' }
        }}
      >
        <ListItemIcon sx={{ minWidth: 26 }}>{item.icon}</ListItemIcon>

        <ListItemText
          primary={item.label}
          primaryTypographyProps={{
            fontSize: 14,
            fontWeight: active ? 500 : 400,
            noWrap: true
          }}
        />
      </ListItemButton>
    );
  };

    return (
    <Box sx={{ width: '100%', bgcolor: '#FFFFFF' }}>
      {/* Identity */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '10px', px: '16px', pb: '16px' }}>
        <Avatar
          src={user?.avatar?.url || user?.avatar || undefined}
          variant="rounded"
          sx={{
            width: 28,
            height: 28,
            borderRadius: '9px',
            bgcolor: 'rgba(236,88,0,.10)',
            color: '#15171A',
            fontSize: 10.5,
            fontWeight: 600
          }}
        >
          {initials || 'U'}
        </Avatar>

        <Box sx={{ minWidth: 0 }}>
          <Typography fontSize={14} fontWeight={500} color="#15171A" noWrap>
            {fullName}
          </Typography>
          <Typography fontSize={12} color="#676D76" sx={{ mt: '2px' }}>
            Buyer account
          </Typography>
        </Box>
      </Box>

      <Box sx={{ borderTop: '1px solid #E1E4E8', pt: '14px', mx: '4px' }}>
        <List disablePadding>{primaryItems.map(renderItem)}</List>

        <Divider sx={{ my: '14px', borderColor: '#E1E4E8' }} />

        <List disablePadding>
          {renderItem({
            label: 'Delivery & preferences',
            path: '/profile/general',
            icon: <FiGlobe size={18} />
          })}

          {renderItem({
            label: 'Help & support',
            path: '/support',
            icon: <FiHelpCircle size={18} />
          })}
        </List>

        <Divider sx={{ my: '14px', borderColor: '#E1E4E8' }} />

        <ListItemButton
          onClick={logout}
          sx={{
            minHeight: 44,
            px: '12px',
            borderRadius: '9px',
            color: '#676D76',
            '&:hover': { bgcolor: '#F7F8FA' }
          }}
        >
          <ListItemIcon sx={{ minWidth: 26, color: '#676D76' }}>
            <FiLogOut size={18} />
          </ListItemIcon>
          <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: 14 }} />
        </ListItemButton>
      </Box>
    </Box>
  );
}