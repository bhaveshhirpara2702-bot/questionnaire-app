export type QuestionType = 'radio' | 'select' | 'multi-select' | 'compound';

export interface OptionItem {
  value: string;
  label: string;
}

export interface ConditionalRule {
  questionId: string;
  value?: string;
  values?: string[];
  operator?: 'equals' | 'contains' | 'notEquals';
}

export interface CompoundSubField {
  key: string;
  label: string;
  unit?: string;
  min?: number;
  max?: number;
  placeholder?: string;
}

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  label: string;
  required?: boolean;
  showWhen?: ConditionalRule;
}

export interface RadioQuestion extends BaseQuestion {
  type: 'radio';
  options: OptionItem[];
}

export interface SelectQuestion extends BaseQuestion {
  type: 'select';
  options: OptionItem[];
  placeholder?: string;
}

export interface MultiSelectQuestion extends BaseQuestion {
  type: 'multi-select';
  options: OptionItem[];
}

export interface CompoundQuestion extends BaseQuestion {
  type: 'compound';
  subFields: CompoundSubField[];
  formatAnswer?: (values: Record<string, string | number>) => string;
}

export type QuestionnaireQuestion =
  | RadioQuestion
  | SelectQuestion
  | MultiSelectQuestion
  | CompoundQuestion;

export interface QuestionnaireSchema {
  version: string;
  questions: QuestionnaireQuestion[];
}

export interface QuestionnaireResponseItem {
  questionId: string;
  questionType: QuestionType;
  answer: string | number | string[];
}

export interface UserDetails {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
}

export interface ConsultSubmission {
  userDetails: UserDetails;
  responses: QuestionnaireResponseItem[];
  metadata?: {
    timezone?: string;
    submittedAtUtc?: string;
  };
}
