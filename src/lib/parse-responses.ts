import type {
  QuestionnaireQuestion,
  QuestionnaireResponseItem,
  CompoundQuestion,
} from '@/types/questionnaire';

export type FormValues = Record<string, string | string[] | number | Record<string, string | number>>;

export function parseResponses(
  schema: { questions: QuestionnaireQuestion[] },
  values: FormValues
): QuestionnaireResponseItem[] {
  const out: QuestionnaireResponseItem[] = [];

  for (const q of schema.questions) {
    const raw = values[q.id];
    if (raw === undefined || raw === null) continue;

    switch (q.type) {
      case 'radio':
      case 'select':
        out.push({
          questionId: q.id,
          questionType: q.type,
          answer: String(raw),
        });
        break;
      case 'multi-select': {
        const arr = Array.isArray(raw) ? raw : [raw];
        const cleaned = arr.map((v) => String(v)).filter(Boolean);
        out.push({
          questionId: q.id,
          questionType: 'multi-select',
          answer: cleaned.join(' , '),
        });
        break;
      }
      case 'compound': {
        const compoundQ = q as CompoundQuestion;
        const obj = typeof raw === 'object' && raw !== null && !Array.isArray(raw)
          ? (raw as Record<string, string | number>)
          : {};
        const formatted = formatCompoundAnswer(compoundQ, obj);
        out.push({
          questionId: q.id,
          questionType: 'compound',
          answer: formatted,
        });
        break;
      }
      default: {
        const rest = q as QuestionnaireQuestion;
        out.push({
          questionId: rest.id,
          questionType: rest.type,
          answer: String(raw),
        });
      }
    }
  }

  return out;
}

function formatCompoundAnswer(question: CompoundQuestion, values: Record<string, string | number>): string {
  if (question.formatAnswer) {
    return question.formatAnswer(values);
  }
  const parts = question.subFields
    .map((sf) => {
      const v = values[sf.key];
      if (v === undefined || v === '') return null;
      return sf.unit ? `${v} ${sf.unit}` : String(v);
    })
    .filter(Boolean);
  return parts.join(' ');
}
