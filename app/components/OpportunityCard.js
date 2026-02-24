'use client';

import Link from 'next/link';

const STATUS_OPTIONS = [
  'Active',
  'Pending',
  'First Round',
  'Final Round',
  'Offer',
  'Stalled',
  'Closed',
];

const statusColors = {
  Active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  'First Round': 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  'Final Round': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Offer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Stalled: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Closed: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

export default function OpportunityCard({
  id,
  companyName,
  role,
  status,
  compensation,
  nextStep,
  onDelete,
  onStatusChange,
  showSaved,
}) {
  const statusStyle = statusColors[status] ?? 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">
              {companyName}
            </h3>
            <p className="text-sm text-slate-600">{role}</p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {onStatusChange ? (
              <select
                value={status}
                onChange={(e) => onStatusChange(id, e.target.value)}
                className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium focus:ring-2 focus:ring-slate-300 ${statusStyle}`}
              >
                {STATUS_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle}`}>
                {status}
              </span>
            )}
            {showSaved && (
              <span className="text-xs font-medium text-emerald-600">Saved</span>
            )}
          </div>
        </div>
        {compensation != null && compensation !== '' && (
          <p className="text-sm text-slate-700">
            <span className="font-medium text-slate-500">Compensation:</span>{' '}
            {compensation}
          </p>
        )}
        {nextStep != null && nextStep !== '' && (
          <p className="text-sm text-slate-700">
            <span className="font-medium text-slate-500">Next step:</span>{' '}
            {nextStep}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/opportunities/${id}`}
            className="text-sm font-medium text-slate-600 underline hover:text-slate-900"
          >
            View details →
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                onDelete(id);
              }}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-sm font-medium text-red-700 transition-colors hover:bg-red-100"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
