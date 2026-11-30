import React from 'react';
import Link from 'next/link';
import { Home, LayoutDashboard, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-extrabold text-3xl">
          404
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-100">Page introuvable</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            La page que vous recherchez n'existe pas ou a été déplacée.
          </p>
        </div>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md"
          >
            <Home className="w-4 h-4" />
            <span>Accueil</span>
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all border border-white/10"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Espace client</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
