'use client';

import React from 'react';
import { StoreCartProvider } from './StoreCartContext';
import StoreCartDrawer from './StoreCartDrawer';

export default function StorefrontCartShell({
  siteId,
  currency = 'EUR',
  isEditor = false,
  children
}: {
  siteId: string;
  currency?: string;
  isEditor?: boolean;
  children: React.ReactNode;
}) {
  return (
    <StoreCartProvider siteId={siteId} currency={currency}>
      {children}
      <StoreCartDrawer siteId={siteId} isEditor={isEditor} />
    </StoreCartProvider>
  );
}
