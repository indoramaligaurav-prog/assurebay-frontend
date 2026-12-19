'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'src/redux';
import { toggleSidebar } from 'src/redux/slices/settings';

// mui
import Box from '@mui/material/Box';

// components
import Sidebar from './sidebar'; // desktop rail / mobile drawer
import VendorTopbar from './vendor-topbar'; // marketplace header (logo, search, shared widgets, account)
import { V, VENDOR_LAYOUT } from './tokens';

export default function MiniDrawer({ children, branding }) {
  const { openSidebar } = useSelector((state) => state.settings);
  const dispatch = useDispatch();

  const handleDrawerToggle = () => {
    dispatch(toggleSidebar());
  };

  return (
    // Header on top, then rail + content, as in the seller dashboard prototype.
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: V.ground }}>
      <VendorTopbar branding={branding} onMenuClick={handleDrawerToggle} />

      <Box sx={{ display: 'flex', flex: 1, minWidth: 0 }}>
        {/* `open` only matters below md, where the rail becomes a drawer */}
        <Sidebar open={openSidebar} handleDrawerToggle={handleDrawerToggle} />

        <Box
          component="main"
          id="main"
          sx={{
            flexGrow: 1,
            minWidth: 0, // keeps wide tables from pushing the page wider than the viewport
            bgcolor: V.ground,
            p: { xs: '24px 16px', md: '28px 28px 30px 24px', lg: '32px 40px 36px 48px' },
            // keep the rail width in sync if it ever changes
            '--vendor-rail': `${VENDOR_LAYOUT.rail}px`
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}

MiniDrawer.propTypes = {
  children: PropTypes.node.isRequired
};
