import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100 px-6 py-12 relative">
      <ThemeToggle className="absolute top-4 right-4 z-50" />
      <div className="max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-10 shadow-xl shadow-black/20 text-center">
        <h1 className="text-4xl font-semibold mb-4">Page not found</h1>
        <p className="text-slate-300 mb-6">
          The page you’re looking for doesn’t exist. Check the URL or go back to the dashboard.
        </p>
        <Link
          href="/"
          className="rounded-full bg-sky-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
