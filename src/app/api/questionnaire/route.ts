import { NextResponse } from 'next/server';
import questionnaireSchema from '@/data/questionnaire-schema.json';
import type { QuestionnaireSchema } from '@/types/questionnaire';

export async function GET() {
  return NextResponse.json(questionnaireSchema as QuestionnaireSchema);
}
