import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-slate-900 shadow-md">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white"
            aria-hidden
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6" />
              <path d="M21 3H3v10h18" />
              <path d="M7 17v-4" />
              <path d="M12 17v-4" />
              <path d="M17 17v-4" />
            </svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">
            Job Tracker
          </span>
        </Link>
      </div>
    </header>
  );
}
