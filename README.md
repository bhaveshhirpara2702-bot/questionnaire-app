# Intake Consult

Next.js app with an intake form (name, email, phone, DOB) and a questionnaire that loads from a JSON schema. Questions can be radio, select, multi-select, or compound (e.g. height in feet/inches). Conditional visibility is driven by the schema via `showWhen`. Responses are normalized to one answer per question.

Tech: Next.js (App Router), React, TypeScript, Tailwind, MongoDB/Mongoose, Zod for validation.

**Run:** `npm install` then `npm run dev`. Needs MongoDB; set `MONGODB_URI` in `.env.local` or it uses `mongodb://localhost:27017/questionnaire-assessment`. App at http://localhost:3000.

**APIs:** `GET /api/questionnaire` returns the schema. `POST /api/consults` submits a consult (body validated with Zod). `GET /api/consults` lists recent consults. Submissions include timezone and UTC timestamp in metadata.

To add or edit questions, change `src/data/questionnaire-schema.json`. Use `showWhen: { "questionId": "q1", "value": "Yes", "operator": "equals" }` to show a question only when another has a given value. No UI code changes needed.
