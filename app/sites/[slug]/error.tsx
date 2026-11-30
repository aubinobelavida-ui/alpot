'use client';

import React from 'react';
import Link from 'next/link';
import { RefreshCw, Home, LayoutDashboard, Globe } from 'lucide-react';

export default function PublicSiteErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <Globe className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-100">Salon de Coiffure & Beauté</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Le site est en cours d'actualisation. Veuillez rafraîchir la page pour accéder aux prestations et réservations.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Actualiser le site</span>
          </button>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all border border-white/10"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Espace Propriétaire</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
