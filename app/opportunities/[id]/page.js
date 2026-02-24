import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import OpportunityNotes from './OpportunityNotes';

/*
 * Next.js dynamic routes: a folder named [id] creates a dynamic segment.
 * The [id] part is a "param" — it matches any value in that position in the URL.
 * Examples: /opportunities/abc-123  →  params.id = "abc-123"
 *           /opportunities/456      →  params.id = "456"
 * The page component receives params so you can fetch data for that id.
 * In Next.js 15+, params is a Promise, so we await it.
 */
function mapRowToOpportunity(row) {
  return {
    id: row.id,
    companyName: row.company_name ?? '',
    role: row.role_title ?? '',
    status: row.status ?? '',
    compensation: row.compensation ?? '',
    nextStep: row.next_step ?? '',
  };
}

const statusColors = {
  Active: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  'First Round': 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300',
  'Final Round': 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Offer: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Stalled: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300',
  Closed: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
};

export default async function OpportunityDetailPage({ params }) {
  const { id } = await params;

  // Fetch base fields first so the page loads even if notes columns don't exist yet.
  const { data: row, error } = await supabase
    .from('opportunities')
    .select('id, company_name, role_title, status, compensation, next_step')
    .eq('id', id)
    .single();

  if (error || !row) {
    notFound();
  }

  // Optionally fetch notes (if columns exist) so we can show existing notes.
  let notes = '';
  let notesUpdatedAt = null;
  try {
    const { data: notesRow } = await supabase
      .from('opportunities')
      .select('notes, notes_updated_at')
      .eq('id', id)
      .single();
    if (notesRow) {
      notes = notesRow.notes ?? '';
      notesUpdatedAt = notesRow.notes_updated_at ?? null;
    }
  } catch {
    // notes columns may not exist yet; page still works
  }

  const opportunity = mapRowToOpportunity(row);
  const statusStyle = statusColors[opportunity.status] ?? 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300';

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            ← Back
          </Link>
          <a
            href="#notes"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            Edit notes ↓
          </a>
        </div>

        <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">
                  {opportunity.companyName}
                </h1>
                <p className="mt-1 text-lg text-slate-600">
                  {opportunity.role}
                </p>
              </div>
              <span
                className={`inline-flex shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${statusStyle}`}
              >
                {opportunity.status}
              </span>
            </div>

            <dl className="grid gap-4 border-t border-slate-200 pt-6">
              <div>
                <dt className="text-sm font-medium text-slate-500">
                  Company
                </dt>
                <dd className="mt-0.5 text-slate-900">
                  {opportunity.companyName}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">
                  Role
                </dt>
                <dd className="mt-0.5 text-slate-900">
                  {opportunity.role}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">
                  Status
                </dt>
                <dd className="mt-0.5">
                  <span className={`inline-flex rounded-full px-2.5 py-0.5 text-sm font-medium ${statusStyle}`}>
                    {opportunity.status}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">
                  Compensation
                </dt>
                <dd className="mt-0.5 text-slate-900">
                  {opportunity.compensation || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">
                  Next step
                </dt>
                <dd className="mt-0.5 text-slate-900">
                  {opportunity.nextStep || '—'}
                </dd>
              </div>
            </dl>
          </div>
        </article>

        <section className="mt-6" id="notes">
          <OpportunityNotes
            opportunityId={opportunity.id}
            initialNotes={notes}
            initialNotesUpdatedAt={notesUpdatedAt}
          />
        </section>
      </main>
    </div>
  );
}
