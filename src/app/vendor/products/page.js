import React from 'react';

// components
import ProductList from '@/components/_admin/products/products';


// Meta information
export const metadata = {
  title: 'Listing - Assuredbay',
  applicationName: 'Assuredbay',
  authors: 'Assuredbay'
};
export default async function AdminProducts() {
  return (
    <div>
      <ProductList isVendor />
    </div>
  );
}
