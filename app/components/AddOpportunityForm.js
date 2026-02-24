'use client';

import { useState } from 'react';

const STATUS_OPTIONS = [
  'Active',
  'Pending',
  'First Round',
  'Final Round',
  'Offer',
  'Stalled',
  'Closed',
];

const initialValues = {
  companyName: '',
  role: '',
  status: 'Pending',
  compensation: '',
  nextStep: '',
  notes: '',
};

export default function AddOpportunityForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState(initialValues);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      companyName: formData.companyName.trim(),
      role: formData.role.trim(),
      status: formData.status,
      compensation: formData.compensation === '' ? '' : String(formData.compensation),
      nextStep: formData.nextStep.trim(),
      notes: formData.notes.trim(),
    };
    onSubmit(payload);
    setFormData(initialValues);
  };

  const handleCancel = () => {
    setFormData(initialValues);
    onCancel?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-md"
    >
      <div className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="companyName"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Company Name
          </label>
          <input
            id="companyName"
            name="companyName"
            type="text"
            value={formData.companyName}
            onChange={handleChange}
            placeholder="e.g. Acme Inc"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label
            htmlFor="role"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Role Title
          </label>
          <input
            id="role"
            name="role"
            type="text"
            value={formData.role}
            onChange={handleChange}
            placeholder="e.g. Senior Software Engineer"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label
            htmlFor="status"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="compensation"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Compensation
          </label>
          <input
            id="compensation"
            name="compensation"
            type="number"
            value={formData.compensation}
            onChange={handleChange}
            placeholder="e.g. 150000"
            min="0"
            step="1"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label
            htmlFor="nextStep"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Next Step
          </label>
          <input
            id="nextStep"
            name="nextStep"
            type="text"
            value={formData.nextStep}
            onChange={handleChange}
            placeholder="e.g. Technical interview next week"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div>
          <label
            htmlFor="notes"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Notes <span className="font-normal text-slate-500">(optional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="e.g. Recruiter contact, interview prep notes…"
            rows={3}
            className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-200"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={handleCancel}
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Submit
          </button>
        </div>
      </div>
    </form>
  );
}
