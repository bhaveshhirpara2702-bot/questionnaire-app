import { ConsultForm } from '@/components/ConsultForm';

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <header className="border-b border-slate-200 bg-white/80 py-6 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto max-w-2xl px-4">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Intake Consult
          </h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Please complete your details and the questionnaire below.
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-8">
        <ConsultForm />
      </main>
    </div>
  );
}
