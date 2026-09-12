"use client";

import Link from "next/link";

export const dynamic = "force-static";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-4xl font-black text-foreground mb-2">404</h1>
      <p className="text-muted-foreground text-sm mb-6">Page not found.</p>
      <Link 
        href="/"
        className="px-6 py-3 bg-accent text-accent-foreground font-bold rounded-2xl shadow-md"
      >
        Go to Home
      </Link>
    </div>
  );
}
