'use client';

import { useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';

function formatNotesUpdatedAt(isoString) {
  if (!isoString) return null;
  try {
    const d = new Date(isoString);
    return d.toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return null;
  }
}

export default function OpportunityNotes({
  opportunityId,
  initialNotes = '',
  initialNotesUpdatedAt = null,
}) {
  const [notes, setNotes] = useState(initialNotes ?? '');
  const [notesUpdatedAt, setNotesUpdatedAt] = useState(initialNotesUpdatedAt);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const textareaRef = useRef(null);

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    const updatedAt = new Date().toISOString();
    const { error: updateError } = await supabase
      .from('opportunities')
      .update({ notes: notes.trim(), notes_updated_at: updatedAt })
      .eq('id', opportunityId);
    setSaving(false);
    if (updateError) {
      setError(updateError.message ?? 'Failed to save notes');
      return;
    }
    setNotesUpdatedAt(updatedAt);
  };

  const focusTextarea = () => {
    textareaRef.current?.focus();
  };

  const lastUpdated = formatNotesUpdatedAt(notesUpdatedAt);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">
          Notes
        </h2>
        <button
          type="button"
          onClick={focusTextarea}
          className="text-sm font-medium text-slate-600 underline hover:text-slate-900"
        >
          Add or edit notes below
        </button>
      </div>
      <textarea
        ref={textareaRef}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Add notes about this opportunity…"
        rows={5}
        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
        aria-label="Notes"
      />
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
          <p className="mt-2 text-xs opacity-90">
            If the table is missing notes columns, run this in Supabase → SQL Editor: ALTER TABLE opportunities ADD COLUMN IF NOT EXISTS notes text, ADD COLUMN IF NOT EXISTS notes_updated_at timestamptz;
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
        >
          {saving ? 'Saving…' : 'Save Notes'}
        </button>
        {lastUpdated && (
          <span className="text-sm text-slate-500">
            Last updated: {lastUpdated}
          </span>
        )}
      </div>
    </div>
  );
}
