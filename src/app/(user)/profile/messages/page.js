import React from 'react';
import MessagesPage from 'src/components/_main/messages/messages-page';

export const metadata = {
  title: 'Messages | Wreeo',
  description: 'Your product enquiries and support queries.',
  applicationName: 'Wreeo'
};

export default function Page() {
  return <MessagesPage />;
}
