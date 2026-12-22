import React from 'react';

import OrdersEbayStyle from '@/components/_admin/orders/orders-ebay-style';

export const metadata = { title: 'Orders - Assuredbay', applicationName: 'Assuredbay' };

export default function page() {
  return (
    <div>
      <OrdersEbayStyle isVendor />
    </div>
);
}