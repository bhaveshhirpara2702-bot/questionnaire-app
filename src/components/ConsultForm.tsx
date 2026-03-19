'use client';

import { useState, useEffect, useCallback } from 'react';
import type { QuestionnaireSchema, UserDetails, ConsultSubmission, CompoundQuestion } from '@/types/questionnaire';
import type { FormValues } from '@/lib/parse-responses';
import { shouldShowQuestion } from '@/lib/conditional';
import { parseResponses } from '@/lib/parse-responses';
import { IntakeForm } from './IntakeForm';
import { DynamicQuestion } from './questions/DynamicQuestion';

const initialUser: UserDetails = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
};

function getTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone ?? '';
  } catch {
    return '';
  }
}

export function ConsultForm() {
  const [schema, setSchema] = useState<QuestionnaireSchema | null>(null);
  const [userDetails, setUserDetails] = useState<UserDetails>(initialUser);
  const [formValues, setFormValues] = useState<FormValues>({});
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof UserDetails, string>>>({});
  const [questionErrors, setQuestionErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/questionnaire')
      .then((res) => res.json())
      .then((data) => setSchema(data))
      .catch(() => setMessage('Failed to load questionnaire'));
  }, []);

  const updateQuestion = useCallback((questionId: string, value: FormValues[string]) => {
    setFormValues((prev) => ({ ...prev, [questionId]: value }));
    setQuestionErrors((prev) => ({ ...prev, [questionId]: '' }));
  }, []);

  const visibleQuestions = schema
    ? schema.questions.filter((q) => shouldShowQuestion(q, formValues))
    : [];

  const validate = (): boolean => {
    const userErr: Partial<Record<keyof UserDetails, string>> = {};
    if (!userDetails.fullName?.trim()) userErr.fullName = 'Full name is required';
    if (!userDetails.email?.trim()) userErr.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userDetails.email)) userErr.email = 'Invalid email';
    if (!userDetails.phone?.trim()) userErr.phone = 'Phone is required';
    if (!userDetails.dateOfBirth?.trim()) userErr.dateOfBirth = 'Date of birth is required';
    setFieldErrors(userErr);

    const qErr: Record<string, string> = {};
    for (const q of visibleQuestions) {
      if (!q.required) continue;
      const v = formValues[q.id];
      if (v === undefined || v === null || v === '') {
        qErr[q.id] = 'This field is required';
      } else if (q.type === 'compound' && typeof v === 'object' && !Array.isArray(v)) {
        const obj = v as Record<string, string | number>;
        const compoundQ = q as CompoundQuestion;
        const filled = compoundQ.subFields.every((sf) => {
          const val = obj[sf.key];
          return val !== undefined && val !== '';
        });
        if (!filled) qErr[q.id] = 'Please fill all parts';
      }
    }
    setQuestionErrors(qErr);

    return Object.keys(userErr).length === 0 && Object.keys(qErr).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    if (!validate() || !schema) return;

    setStatus('submitting');
    const responses = parseResponses(schema, formValues);
    const payload: ConsultSubmission = {
      userDetails,
      responses,
      metadata: {
        timezone: getTimezone(),
        submittedAtUtc: new Date().toISOString(),
      },
    };

    try {
      const res = await fetch('/api/consults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setStatus('error');
        setMessage(data.error ?? data.details ? JSON.stringify(data.details) : 'Submission failed');
        return;
      }
      setStatus('success');
      setMessage('Consult submitted successfully.');
      setUserDetails(initialUser);
      setFormValues({});
      setFieldErrors({});
      setQuestionErrors({});
    } catch {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  };

  if (!schema) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        {message || 'Loading questionnaire...'}
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-2xl space-y-8 pb-16">
      <IntakeForm
        value={userDetails}
        onChange={setUserDetails}
        errors={fieldErrors}
      />

      <fieldset className="space-y-6 rounded-xl border border-slate-200 bg-slate-50/50 p-6 dark:border-slate-700 dark:bg-slate-800/30">
        <legend className="text-lg font-semibold text-slate-800 dark:text-slate-100">
          Questionnaire
        </legend>
        {visibleQuestions.map((q) => (
          <div
            key={q.id}
            className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-600 dark:bg-slate-800/50"
          >
            <DynamicQuestion
              question={q}
              value={formValues[q.id]}
              onChange={(v) => updateQuestion(q.id, v)}
              error={questionErrors[q.id]}
            />
          </div>
        ))}
      </fieldset>

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-medium text-white shadow-sm transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-60 dark:focus:ring-offset-slate-900"
        >
          {status === 'submitting' ? 'Submitting...' : 'Submit Consult'}
        </button>
        {message && (
          <p
            className={`text-center text-sm ${
              status === 'success' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </form>
  );
}
