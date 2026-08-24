# InterviewIQ — AI Integration (Part 3)

This package highlights the Gemini AI integration layer. These same files are
also included in full within `InterviewIQ-Part1-Backend.zip` — this is a
focused reference copy for reviewing the AI logic in isolation.

- `geminiService.js` — all Gemini prompting: per-answer evaluation (6 scored
  dimensions + strengths/improvements/follow-ups), full-interview narrative
  summary generation, and resume ATS analysis. Uses `responseMimeType: 'json'`
  with a markdown-fence-stripping fallback for robustness.
- `resumeParserService.js` — PDF text extraction (pdf-parse) feeding into the
  Gemini resume analysis prompt.
- `interviewService.js` — question selection (MongoDB $sample) and the
  XP/streak/level gamification math that runs alongside AI evaluation.
- `badgeService.js` — the rule engine that evaluates 6 badge-unlock criteria
  types after every AI-scored interview or resume upload.

See `docs/API_DOCUMENTATION.md` (Part 4) for the exact request/response
shapes these functions power.
