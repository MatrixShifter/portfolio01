import React from 'react';
import { AlertCircle, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import type { ContentStatus } from '../../types/cms';

export const inputClassName =
  'w-full rounded-lg border border-zinc-800 bg-zinc-900/90 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 transition-colors focus:border-zinc-500 focus:outline-none';

export const labelClassName =
  'mb-1.5 block text-xs font-medium tracking-wide text-zinc-400';

export const AdminCard: React.FC<{
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, description, actions, children }) => (
  <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6">
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800/80 pb-4">
      <div>
        <h2 className="text-base font-semibold tracking-tight text-white">
          {title}
        </h2>
        {description && (
          <p className="mt-1 text-xs text-zinc-400">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
    {children}
  </section>
);

export const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, hint, children }) => (
  <div>
    <label className={labelClassName}>{label}</label>
    {children}
    {hint && <p className="mt-1 text-[11px] text-zinc-500">{hint}</p>}
  </div>
);

export const StatusSelect: React.FC<{
  value: ContentStatus;
  onChange: (value: ContentStatus) => void;
}> = ({ value, onChange }) => (
  <select
    value={value}
    onChange={(e) => onChange(e.target.value as ContentStatus)}
    className={inputClassName}
  >
    <option value="published">Published (Visible on Site)</option>
    <option value="draft">Draft (Hidden from Public)</option>
    <option value="archived">Archived</option>
  </select>
);

export const StatusBadge: React.FC<{ status: ContentStatus }> = ({ status }) => {
  const styles: Record<ContentStatus, string> = {
    published: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    draft: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    archived: 'border-zinc-700 bg-zinc-800 text-zinc-400',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
};

export const FeedbackBanner: React.FC<{
  error?: string | null;
  success?: string | null;
}> = ({ error, success }) => {
  if (!error && !success) return null;
  return (
    <div
      role={error ? 'alert' : 'status'}
      className={`flex items-center gap-2.5 rounded-lg border px-4 py-3 text-xs font-medium ${
        error
          ? 'border-red-500/30 bg-red-500/10 text-red-200'
          : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
      }`}
    >
      {error ? (
        <AlertCircle size={15} className="shrink-0 text-red-400" />
      ) : (
        <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
      )}
      <span>{error || success}</span>
    </div>
  );
};

export const SaveButton: React.FC<{
  saving: boolean;
  label?: string;
}> = ({ saving, label = 'Save Changes' }) => (
  <button
    type="submit"
    disabled={saving}
    className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-zinc-200 disabled:opacity-60"
  >
    {saving && <Loader2 size={14} className="animate-spin" />}
    <span>{saving ? 'Saving...' : label}</span>
  </button>
);

export const MediaUrlField: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  onOpenPicker: () => void;
  placeholder?: string;
}> = ({
  label,
  value,
  onChange,
  onOpenPicker,
  placeholder = 'https://... or /assets/...',
}) => (
  <Field label={label}>
    <div className="flex gap-2">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputClassName}
      />
      <button
        type="button"
        onClick={onOpenPicker}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
      >
        <ImageIcon size={14} />
        <span>Media</span>
      </button>
    </div>
  </Field>
);
