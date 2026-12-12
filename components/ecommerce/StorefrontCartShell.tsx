'use client';

import React from 'react';
import { StoreCartProvider, type StoreConfigOptions } from './StoreCartContext';
import StoreCartDrawer from './StoreCartDrawer';
import StorefrontChatWidget from './StorefrontChatWidget';

export default function StorefrontCartShell({
  siteId,
  currency = 'EUR',
  isEditor = false,
  storeConfig,
  children
}: {
  siteId: string;
  currency?: string;
  isEditor?: boolean;
  storeConfig?: StoreConfigOptions;
  children: React.ReactNode;
}) {
  return (
    <StoreCartProvider siteId={siteId} currency={currency} storeConfig={storeConfig}>
      {children}
      <StoreCartDrawer siteId={siteId} isEditor={isEditor} />
      {storeConfig?.chatEnabled !== false && (
        <StorefrontChatWidget
          siteId={siteId}
          agentName={storeConfig?.chatAgentName || `Conseiller ${storeConfig?.brandName || 'Boutique'}`}
          welcomeMessage={storeConfig?.chatWelcomeMessage}
          isEditor={isEditor}
        />
      )}
    </StoreCartProvider>
  );
}
