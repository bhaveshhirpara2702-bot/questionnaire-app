'use client';

import type { CompoundQuestion } from '@/types/questionnaire';

interface CompoundInputProps {
  question: CompoundQuestion;
  value: Record<string, string | number>;
  onChange: (value: Record<string, string | number>) => void;
  error?: string;
}

export function CompoundInput({ question, value, onChange, error }: CompoundInputProps) {
  const update = (key: string, val: string) => {
    const num = val === '' ? '' : Number(val);
    onChange({ ...value, [key]: num === '' ? '' : num });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-4">
        {question.subFields.map((sf) => (
          <div key={sf.key} className="flex flex-col">
            <label
              htmlFor={`${question.id}-${sf.key}`}
              className="mb-1 text-sm font-medium text-slate-700 dark:text-slate-300"
            >
              {sf.label}
              {question.required && <span className="text-red-500">*</span>}
            </label>
            <input
              id={`${question.id}-${sf.key}`}
              type="number"
              min={sf.min}
              max={sf.max}
              placeholder={sf.placeholder}
              value={value[sf.key] ?? ''}
              onChange={(e) => update(sf.key, e.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
            {sf.unit && (
              <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sf.unit}</span>
            )}
          </div>
        ))}
      </div>
      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
}
