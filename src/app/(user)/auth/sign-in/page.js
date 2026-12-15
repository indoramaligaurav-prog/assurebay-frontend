import React from 'react';
// guard
import GuestGuard from '@/guards/guest';
// components
import SignInMain from '@/components/_main/auth/sign-in';

// Meta information
export const metadata = {
  title: 'Sign in to assurebay | Your Gateway to Seamless Shopping and Secure Transactions',
  description:
    'Log in to assurebay for secure access to your account. Enjoy seamless shopping, personalized experiences, and hassle-free transactions. Your trusted portal to a world of convenience awaits. Login now!',
  applicationName: 'assurebay',
  authors: 'assurebay',
  keywords: 'ecommerce, assurebay, Commerce, Login assurebay, LoginFrom assurebay'
};

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default async function SignIn() {
  let branding = null;

  try {
    if (baseUrl) {
      const res = await fetch(`${baseUrl}/api/settings/branding`, {
        next: { revalidate: 60 }
      });
      if (res.ok) {
        const json = await res.json();
        branding = json?.data ?? null;
      }
    }
  } catch {
    branding = null;
  }

  return (
    <GuestGuard>
      <SignInMain branding={branding} />
    </GuestGuard>
  );
}