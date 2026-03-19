import type { ConditionalRule, QuestionnaireQuestion } from '@/types/questionnaire';

export type ResponseMap = Record<string, string | string[] | number | Record<string, string | number>>;

export function shouldShowQuestion(
  question: QuestionnaireQuestion,
  responses: ResponseMap
): boolean {
  const rule = question.showWhen;
  if (!rule) return true;

  const sourceValue = responses[rule.questionId];
  if (sourceValue === undefined || sourceValue === null) return false;

  const operator = rule.operator ?? 'equals';

  if (rule.value !== undefined) {
    const current = Array.isArray(sourceValue) ? sourceValue[0] : sourceValue;
    const strCurrent = String(current).trim();
    const strMatch = String(rule.value).trim();
    switch (operator) {
      case 'equals':
        return strCurrent === strMatch;
      case 'notEquals':
        return strCurrent !== strMatch;
      default:
        return strCurrent === strMatch;
    }
  }

  if (rule.values !== undefined && Array.isArray(sourceValue)) {
    const selected = sourceValue.map((v) => String(v).trim());
    const matchSet = new Set(rule.values.map((v) => String(v).trim()));
    if (operator === 'contains') {
      return selected.some((s) => matchSet.has(s));
    }
    return selected.some((s) => matchSet.has(s));
  }

  return false;
}
