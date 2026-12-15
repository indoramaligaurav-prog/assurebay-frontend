
'use client';

import React from 'react';
import { usePathname } from 'next/navigation';

import Footer from 'src/layout/_main/footer';

const AUTH_ROUTES = [
  '/auth/sign-in',
  '/auth/sign-up',
  '/auth/forget-password',
  '/auth/reset-password',
  '/auth/verify-otp'
];

export default function ConditionalFooter({ branding }) {
  const pathname = usePathname();

  const isBuyerDashboard =
    pathname === '/profile' ||
    pathname.startsWith('/profile/') ||
    pathname === '/support' ||
    pathname.startsWith('/support/') ||
    pathname === '/qouterequest' ||
    pathname.startsWith('/qouterequest/');

    const isAuthRoute = AUTH_ROUTES.some(
    (route) => pathname === route || pathname?.startsWith(`${route}/`)
  );

  if (isBuyerDashboard || isAuthRoute) return null;

  return <Footer branding={branding} />;

}
