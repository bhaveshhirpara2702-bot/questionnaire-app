import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectDb } from '@/lib/db';
import { Consult } from '@/models/Consult';
import type { ConsultSubmission } from '@/types/questionnaire';

const UserDetailsSchema = z.object({
  fullName: z.string().min(1, 'Full name is required').trim(),
  email: z.string().email('Invalid email'),
  phone: z.string().min(1, 'Phone is required').trim(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
});

const ResponseItemSchema = z.object({
  questionId: z.string(),
  questionType: z.enum(['radio', 'select', 'multi-select', 'compound']),
  answer: z.union([z.string(), z.number(), z.array(z.string())]),
});

const ConsultSubmissionSchema = z.object({
  userDetails: UserDetailsSchema,
  responses: z.array(ResponseItemSchema),
  metadata: z
    .object({
      timezone: z.string().optional(),
      submittedAtUtc: z.string().optional(),
    })
    .optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    const parsed = ConsultSubmissionSchema.safeParse(body);

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      return NextResponse.json(
        { success: false, error: 'Validation failed', details: errors },
        { status: 400 }
      );
    }

    const data: ConsultSubmission = parsed.data;
    const submittedAtUtc = new Date().toISOString();

    const doc = {
      userDetails: data.userDetails,
      responses: data.responses,
      metadata: {
        timezone: data.metadata?.timezone ?? null,
        submittedAtUtc: data.metadata?.submittedAtUtc ?? submittedAtUtc,
      },
    };

    await connectDb();
    const consult = await Consult.create(doc);

    return NextResponse.json(
      {
        success: true,
        id: consult._id.toString(),
        message: 'Consult submitted successfully',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Consult submission error:', err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    await connectDb();
    const consults = await Consult.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return NextResponse.json({ success: true, data: consults });
  } catch (err) {
    console.error('Fetch consults error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch consults' },
      { status: 500 }
    );
  }
}
