import React from 'react';
import GuestGuard from '@/guards/guest';
import SignUpMain from '@/components/_main/auth/sign-up';

export const metadata = {
  title: 'Create Account'
};

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default async function SignUp() {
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
      <SignUpMain branding={branding} />
    </GuestGuard>
  );
}