'use client';

import React from 'react';
import Link from 'next/link';
import ThemeToggle from '@/components/ThemeToggle';

export default function VerifyPending() {
  return (
    <div className="flex-1 flex flex-col justify-center items-center bg-slate-950 text-slate-100 min-h-screen px-4 relative">
      <ThemeToggle className="absolute top-4 right-4 z-50" />
      <div className="w-full max-w-md bg-slate-900/60 border border-slate-900 p-8 rounded-3xl backdrop-blur-md shadow-2xl text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white">Email Verification Disabled</h2>
        <p className="mt-3 text-slate-400">Email verification has been removed from the signup flow. Please sign in or continue to the dashboard.</p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center justify-center rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
        >
          Go to Sign In
        </Link>
      </div>
    </div>
  );
}
