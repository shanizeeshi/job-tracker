'use client';

import { useState, useEffect } from 'react';
import OpportunityCard from './components/OpportunityCard';
import OpportunityCardSkeleton from './components/OpportunityCardSkeleton';
import AddOpportunityForm from './components/AddOpportunityForm';
import { supabase } from '@/lib/supabase';

// Map a row from Supabase (snake_case) to our app shape (camelCase).
function mapRowToOpportunity(row) {
  return {
    id: row.id,
    companyName: row.company_name ?? '',
    role: row.role_title ?? '',
    status: row.status ?? '',
    compensation: row.compensation ?? '',
    nextStep: row.next_step ?? '',
    updatedAt: row.updated_at ?? null,
  };
}

async function fetchOpportunities() {
  const { data, error } = await supabase
    .from('opportunities')
    .select('id, company_name, role_title, status, compensation, next_step, updated_at')
    .order('id', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(mapRowToOpportunity);
}

const STATUS_FILTER_OPTIONS = [
  'All',
  'Active',
  'First Round',
  'Final Round',
  'Offer',
  'Stalled',
];

const ACTIVE_STAGES = ['Active', 'First Round', 'Final Round'];

// Parse compensation string to a number for comparison (e.g. "180k" -> 180000, "150000" -> 150000).
function parseCompensationValue(str) {
  if (!str || typeof str !== 'string') return 0;
  const trimmed = str.replace(/,/g, '').trim();
  const match = trimmed.match(/(\d+(?:\.\d+)?)/);
  if (!match) return 0;
  const num = parseFloat(match[1]);
  const hasK = /k/i.test(trimmed);
  return hasK && num < 100000 ? num * 1000 : num;
}

export default function Home() {
  const [opportunities, setOpportunities] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedId, setSavedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showSummary, setShowSummary] = useState(false);
  const [summaryText, setSummaryText] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredOpportunities = opportunities.filter((o) => {
    const matchesSearch =
      searchQuery.trim() === '' ||
      o.companyName.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
      o.role.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchesStatus =
      statusFilter === 'All' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCount = opportunities.length;
  const activeCount = opportunities.filter((o) =>
    ACTIVE_STAGES.includes(o.status)
  ).length;
  const offersCount = opportunities.filter((o) => o.status === 'Offer').length;
  const highestCompOpportunity = opportunities.length
    ? opportunities.reduce((best, o) =>
        parseCompensationValue(o.compensation) >
        parseCompensationValue(best.compensation)
          ? o
          : best
      )
    : null;

  useEffect(() => {
    fetchOpportunities()
      .then(setOpportunities)
      .catch((err) => setError(err.message ?? 'Failed to load opportunities'))
      .finally(() => setLoading(false));
  }, []);

  const handleRetry = () => {
    setError(null);
    setLoading(true);
    fetchOpportunities()
      .then(setOpportunities)
      .catch((err) => setError(err.message ?? 'Failed to load opportunities'))
      .finally(() => setLoading(false));
  };

  const handleAddOpportunity = async (data) => {
    console.log('[DEBUG] handleAddOpportunity called', data);
    setError(null);
    const row = {
      company_name: data.companyName.trim(),
      role_title: data.role.trim(),
      status: data.status,
      compensation: data.compensation.trim(),
      next_step: data.nextStep.trim(),
      notes: (data.notes ?? '').trim(),
      notes_updated_at: (data.notes ?? '').trim() ? new Date().toISOString() : null,
    };
    const insertResult = await supabase.from('opportunities').insert(row).select();
    console.log('[Insert] Full Supabase response:', insertResult);
    console.log('[Insert] Response data:', insertResult.data);
    console.log('[Insert] Response error:', insertResult.error);
    if (insertResult.error) {
      setError(insertResult.error.message ?? 'Failed to add opportunity');
      return;
    }
    try {
      const list = await fetchOpportunities();
      setOpportunities(list);
      setShowForm(false);
    } catch (err) {
      setError(err.message ?? 'Failed to refresh list');
    }
  };

  const handleDeleteOpportunity = async (id) => {
    if (!confirm('Are you sure?')) return;
    setError(null);
    const { error: deleteError } = await supabase
      .from('opportunities')
      .delete()
      .eq('id', id);
    if (deleteError) {
      setError(deleteError.message ?? 'Failed to delete opportunity');
      return;
    }
    setOpportunities((prev) => prev.filter((o) => o.id !== id));
  };

  const handleStatusChange = async (id, newStatus) => {
    setError(null);
    const { error: updateError } = await supabase
      .from('opportunities')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (updateError) {
      setError(updateError.message ?? 'Failed to update status');
      return;
    }
    try {
      const list = await fetchOpportunities();
      setOpportunities(list);
      setSavedId(id);
      setTimeout(() => setSavedId(null), 2000);
    } catch (err) {
      setError(err.message ?? 'Failed to refresh list');
    }
  };

  const generateSummary = () => {
    if (opportunities.length === 0) {
      setSummaryText('No opportunities tracked yet.');
      setShowSummary(true);
      return;
    }

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const canonicalOrder = ['Active', 'Pending', 'First Round', 'Final Round', 'Offer', 'Stalled', 'Closed'];

    // Group by status
    const grouped = {};
    for (const stage of canonicalOrder) {
      grouped[stage] = [];
    }
    for (const o of opportunities) {
      const key = canonicalOrder.includes(o.status) ? o.status : o.status;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(o);
    }

    // Section 1: Snapshot
    const activeStageCount = opportunities.filter((o) => ACTIVE_STAGES.includes(o.status)).length;
    const offerCount = opportunities.filter((o) => o.status === 'Offer').length;
    let text = `WEEKLY JOB SEARCH SUMMARY — ${now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}\n`;
    text += '='.repeat(60) + '\n\n';
    text += `SNAPSHOT\n`;
    text += '-'.repeat(40) + '\n';
    text += `Total opportunities tracked: ${opportunities.length}\n`;
    text += `In active stages: ${activeStageCount}\n`;
    text += `Offers: ${offerCount}\n\n`;

    // Section 2: By Stage
    text += `BY STAGE\n`;
    text += '-'.repeat(40) + '\n';
    for (const stage of canonicalOrder) {
      const items = grouped[stage];
      if (!items || items.length === 0) continue;
      text += `${stage} (${items.length}):\n`;
      for (const o of items) {
        text += `  • ${o.companyName}${o.role ? ` — ${o.role}` : ''}${o.compensation ? ` [${o.compensation}]` : ''}\n`;
      }
    }
    text += '\n';

    // Section 3: Recent Activity
    text += `RECENT ACTIVITY (last 7 days)\n`;
    text += '-'.repeat(40) + '\n';
    const recentOps = opportunities.filter(
      (o) => o.updatedAt && new Date(o.updatedAt) >= sevenDaysAgo
    );
    if (recentOps.length === 0) {
      text += 'No status changes in the last 7 days.\n';
    } else {
      for (const o of recentOps) {
        const dateStr = new Date(o.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        text += `  • ${o.companyName}${o.role ? ` — ${o.role}` : ''} → ${o.status} (${dateStr})\n`;
      }
    }
    text += '\n';

    // Section 4: Key Next Steps
    text += `KEY NEXT STEPS\n`;
    text += '-'.repeat(40) + '\n';
    const withNextSteps = opportunities.filter((o) => o.nextStep && o.nextStep.trim() !== '');
    if (withNextSteps.length === 0) {
      text += 'No next steps recorded.\n';
    } else {
      for (const o of withNextSteps) {
        text += `  • ${o.companyName}: ${o.nextStep.trim()}\n`;
      }
    }

    setSummaryText(text);
    setShowSummary(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl flex flex-col items-center gap-8 px-4 py-8 sm:px-6">
        <div className="flex w-full max-w-2xl flex-col items-center gap-4 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Track your opportunities
          </h1>
          <p className="text-slate-600">
            Add, filter, and manage your job applications in one place.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-slate-800 active:scale-[0.98]"
          >
            Add Opportunity
          </button>
        </div>

        {!loading && !error && (
          <>
            <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total tracked
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {totalCount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Active stages
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {activeCount}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Highest compensation
                </p>
                <p className="mt-1 text-lg font-semibold text-slate-900">
                  {highestCompOpportunity
                    ? highestCompOpportunity.compensation || '—'
                    : '—'}
                </p>
                {highestCompOpportunity?.companyName && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {highestCompOpportunity.companyName}
                  </p>
                )}
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Offers
                </p>
                <p className="mt-1 text-2xl font-semibold text-slate-900">
                  {offersCount}
                </p>
              </div>
            </div>

            <div className="flex w-full items-center gap-3">
              <button
                type="button"
                onClick={generateSummary}
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-slate-800 active:scale-[0.98]"
              >
                Generate Weekly Summary
              </button>
              {showSummary && (
                <button
                  type="button"
                  onClick={() => setShowSummary(false)}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-100 active:scale-[0.98]"
                >
                  Hide
                </button>
              )}
            </div>

            {showSummary && (
              <div className="w-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">Weekly Summary</h2>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(summaryText).then(() => {
                        setCopied(true);
                        setTimeout(() => setCopied(false), 2000);
                      }).catch(() => {});
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 active:scale-[0.98]"
                  >
                    {copied ? 'Copied!' : 'Copy to Clipboard'}
                  </button>
                </div>
                <textarea
                  readOnly
                  rows={20}
                  value={summaryText}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:outline-none"
                />
              </div>
            )}
          </>
        )}

        {error && (
          <div
            role="alert"
            className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-red-200 bg-red-50 p-8 text-center shadow-sm"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-red-600"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </svg>
            </div>
            <div>
              <h2 className="font-semibold text-red-900">Something went wrong</h2>
              <p className="mt-1 text-sm text-red-800">{error}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        )}

        {showForm && (
          <div className="w-full max-w-2xl">
            <AddOpportunityForm
              onSubmit={handleAddOpportunity}
              onCancel={() => setShowForm(false)}
            />
          </div>
        )}

        {loading ? (
          <div className="flex w-full flex-col gap-6">
            <div className="h-12 w-full max-w-xl rounded-2xl bg-slate-200 animate-pulse" />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <OpportunityCardSkeleton key={i} />
              ))}
            </div>
          </div>
        ) : error ? null : opportunities.length === 0 ? (
          <div className="flex w-full flex-col items-center gap-6 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8 text-slate-400"
              >
                <path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6" />
                <path d="M21 3H3v10h18" />
                <path d="M7 17v-4" />
                <path d="M12 17v-4" />
                <path d="M17 17v-4" />
              </svg>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                No opportunities yet
              </h2>
              <p className="mt-2 max-w-sm text-slate-600">
                Add your first job or application to start tracking your progress.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-md transition-colors hover:bg-slate-800 active:scale-[0.98]"
            >
              Add your first opportunity
            </button>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-center">
              <input
                type="search"
                placeholder="Search company or role…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
                aria-label="Search by company name or role title"
              />
              <div className="flex flex-wrap gap-2">
                {STATUS_FILTER_OPTIONS.map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                      statusFilter === status
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
            {filteredOpportunities.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center shadow-sm">
                <p className="text-slate-600">
                  No opportunities match your filters. Try a different search or status.
                </p>
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredOpportunities.map((opportunity) => (
              <OpportunityCard
                key={opportunity.id}
                id={opportunity.id}
                companyName={opportunity.companyName}
                role={opportunity.role}
                status={opportunity.status}
                compensation={opportunity.compensation}
                nextStep={opportunity.nextStep}
                onDelete={handleDeleteOpportunity}
                onStatusChange={handleStatusChange}
                showSaved={savedId === opportunity.id}
              />
            ))}
            </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
