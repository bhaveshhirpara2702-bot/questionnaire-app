'use client';

import type { QuestionnaireQuestion } from '@/types/questionnaire';
import type { FormValues } from '@/lib/parse-responses';
import { CompoundInput } from './CompoundInput';

interface DynamicQuestionProps {
  question: QuestionnaireQuestion;
  value: FormValues[string];
  onChange: (value: FormValues[string]) => void;
  error?: string;
}

export function DynamicQuestion({ question, value, onChange, error }: DynamicQuestionProps) {
  const label = (
    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
      {question.label}
      {question.required && <span className="text-red-500">*</span>}
    </label>
  );

  switch (question.type) {
    case 'radio':
      return (
        <fieldset className="space-y-2">
          {label}
          <div className="flex flex-col gap-2">
            {question.options.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  name={question.id}
                  value={opt.value}
                  checked={String(value) === opt.value}
                  onChange={() => onChange(opt.value)}
                  className="h-4 w-4 border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-slate-700 dark:text-slate-300">{opt.label}</span>
              </label>
            ))}
          </div>
          {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </fieldset>
      );

    case 'select':
      return (
        <div className="space-y-2">
          {label}
          <select
            id={question.id}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            {question.placeholder && (
              <option value="">{question.placeholder}</option>
            )}
            {question.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        </div>
      );

    case 'multi-select':
      const selected = Array.isArray(value) ? value : value ? [String(value)] : [];
      const toggle = (optValue: string) => {
        const set = new Set(selected.map(String));
        if (set.has(optValue)) set.delete(optValue);
        else set.add(optValue);
        onChange(Array.from(set));
      };
      return (
        <fieldset className="space-y-2">
          {label}
          <div className="flex flex-col gap-2">
            {question.options.map((opt) => (
              <label key={opt.value} className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  value={opt.value}
                  checked={selected.includes(opt.value)}
                  onChange={() => toggle(opt.value)}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-slate-700 dark:text-slate-300">{opt.label}</span>
              </label>
            ))}
          </div>
          {error && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>}
        </fieldset>
      );

    case 'compound':
      const compoundValue =
        typeof value === 'object' && value !== null && !Array.isArray(value)
          ? (value as Record<string, string | number>)
          : {};
      return (
        <div className="space-y-2">
          {label}
          <CompoundInput
            question={question}
            value={compoundValue}
            onChange={(v) => onChange(v)}
            error={error}
          />
        </div>
      );

    default:
      return null;
  }
}
