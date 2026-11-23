import React from 'react';

// components
import SupportInbox from 'src/components/_main/support';

import SupportMessages from 'src/components/_main/support/messages-view';

export const metadata = {
  title: 'Support | wreeo',
  description: 'Raise a query with our team and track its status.',
  applicationName: 'wreeo',
  authors: 'wreeo',
  keywords: 'support, help, contact, wreeo'
};

export default function page() {
  return (
      <SupportMessages />
  );
}