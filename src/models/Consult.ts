import mongoose, { Schema, model, models } from 'mongoose';
import type { UserDetails, QuestionnaireResponseItem } from '@/types/questionnaire';

const UserDetailsSchema = new Schema<UserDetails>(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    dateOfBirth: { type: String, required: true },
  },
  { _id: false }
);

const ResponseItemSchema = new Schema<QuestionnaireResponseItem>(
  {
    questionId: { type: String, required: true },
    questionType: { type: String, required: true },
    answer: { type: Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const ConsultSchema = new Schema(
  {
    userDetails: { type: UserDetailsSchema, required: true },
    responses: { type: [ResponseItemSchema], required: true },
    metadata: {
      timezone: { type: String },
      submittedAtUtc: { type: String, required: true },
    },
  },
  { timestamps: true }
);

export const Consult = models.Consult ?? model('Consult', ConsultSchema);
