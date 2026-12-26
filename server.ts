import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { VERIFIED_SCHOLARSHIPS } from './src/data/scholarships.ts';
import type { FamilyClaimCheckInput, FamilyClaimCheckResult, LanguageCode } from './src/types/scholarship.ts';

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: 'English',
  ta: 'Tamil (தமிழ்)',
  hi: 'Hindi (हिन्दी)',
  te: 'Telugu (తెలుగు)',
  ml: 'Malayalam (മലയാളം)',
  kn: 'Kannada (ಕನ್ನಡ)',
};

const SCHOLARSHIP_KNOWLEDGE_SUMMARY = VERIFIED_SCHOLARSHIPS.map((s) => ({
  name: s.name,
  type: s.providerType,
  amt: s.amountDisplay,
  inc: s.incomeLimitDisplay,
  lvl: s.educationLevels,
  st: s.statesAllowed,
  cat: s.categoriesAllowed,
  gen: s.genderAllowed === 'Female' ? 'F' : 'All',
  pwd: s.disabilityRequired,
  url: s.officialWebsiteUrl,
  fam: s.familyPolicy.maxBeneficiariesPerFamily,
  multi: s.familyPolicy.allowsMultipleSchemesSimultaneously,
}));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'student-scholarship-finder', scholarshipCount: VERIFIED_SCHOLARSHIPS.length });
});

app.get('/api/scholarships', (_req, res) => {
  res.json({
    scholarships: VERIFIED_SCHOLARSHIPS,
    lastUpdated: '2026-12-25',
    sourceNote: 'Curated from official government portals (NSP, AICTE, DST, State Portals) and verified private foundation guidelines.',
  });
});

app.post('/api/family-check', (req, res) => {
  const body = req.body as Partial<FamilyClaimCheckInput>;
  if (!body || body.consentGiven !== true) {
    res.status(400).json({ error: 'Explicit consent is required before processing family scholarship claim information.' });
    return;
  }

  const targetId = typeof body.targetScholarshipId === 'string' ? body.targetScholarshipId.trim() : '';
  const scholarship = VERIFIED_SCHOLARSHIPS.find((s) => s.id === targetId);
  if (!scholarship) {
    res.status(404).json({ error: 'Selected scholarship could not be found in the verified catalog.' });
    return;
  }

  const membersCount = Number.isFinite(Number(body.familyMembersReceivingScholarships))
    ? Math.max(0, Math.min(20, Math.floor(Number(body.familyMembersReceivingScholarships))))
    : 0;
  const previousName = typeof body.previouslyClaimedScholarshipName === 'string'
    ? body.previouslyClaimedScholarshipName.trim().slice(0, 200)
    : '';
  const academicYear = typeof body.academicYear === 'string'
    ? body.academicYear.trim().slice(0, 30)
    : '';

  const explanation: string[] = [];
  let duplicateRisk: FamilyClaimCheckResult['duplicateRisk'] = 'None Reported';

  const maxAllowed = scholarship.familyPolicy.maxBeneficiariesPerFamily;

  if (previousName && previousName.toLowerCase().includes(scholarship.name.split(' ')[0].toLowerCase())) {
    duplicateRisk = 'Possible Review Needed';
    explanation.push(
      `A previously claimed scholarship ("${previousName}"${academicYear ? `, ${academicYear}` : ''}) appears similar to ${scholarship.name}. Official authorities typically review duplicate or overlapping claims within the same academic year.`
    );
  } else if (previousName && !scholarship.familyPolicy.allowsMultipleSchemesSimultaneously) {
    duplicateRisk = 'Possible Review Needed';
    explanation.push(
      `You reported a prior/active scholarship ("${previousName}"). Under standard guidelines for ${scholarship.name}, a single student usually cannot hold two government scholarships simultaneously.`
    );
  }

  if (maxAllowed !== null) {
    if (membersCount >= maxAllowed) {
      duplicateRisk = 'Check Sibling Limit Rule';
      explanation.push(
        `Official policy guideline notes a maximum of ${maxAllowed} ${maxAllowed === 1 ? 'beneficiary' : 'beneficiaries'} per family for ${scholarship.name}. Because you reported ${membersCount} family member(s) receiving scholarships, confirm directly with ${scholarship.familyPolicy.authorityName} before assuming eligibility.`
      );
    } else {
      explanation.push(
        `Official policy guideline notes a cap of ${maxAllowed} ${maxAllowed === 1 ? 'beneficiary' : 'beneficiaries'} per family. Your self-reported count (${membersCount}) does not indicate an automatic breach of this cap.`
      );
    }
  } else {
    explanation.push(
      `${scholarship.name} does not publish a fixed automated sibling counter API. Eligibility depends on the latest academic-year notification issued by ${scholarship.familyPolicy.authorityName}.`
    );
  }

  explanation.push(
    'This portal never automatically rejects a student because another family member receives a scholarship. No government login credentials, Aadhaar OTPs, or private records are requested or queried.'
  );

  const result: FamilyClaimCheckResult = {
    id: `chk_${Date.now()}`,
    targetScholarshipName: scholarship.name,
    officialVerificationStatus: 'Unable to Verify Automatically',
    statusMessage: 'Unable to verify family claim – Please check with the official scholarship authority.',
    duplicateRisk,
    policySummary: scholarship.familyPolicy.summary,
    explanation,
    authorityName: scholarship.familyPolicy.authorityName,
    officialWebsiteUrl: scholarship.officialWebsiteUrl,
    checkedAt: new Date().toISOString(),
  };

  res.json(result);
});

app.post('/api/chat', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'The AI assistant service is not configured yet. Please check your GEMINI_API_KEY secret in Settings > Secrets.',
      });
      return;
    }

    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!rawMessage || rawMessage.length > 2000) {
      res.status(400).json({ error: 'Please enter a valid question (1–2000 characters).' });
      return;
    }

    const langInput = typeof req.body?.language === 'string' ? req.body.language : 'en';
    const language: LanguageCode = (['en', 'ta', 'hi', 'te', 'ml', 'kn'].includes(langInput) ? langInput : 'en') as LanguageCode;
    const languageLabel = LANGUAGE_LABELS[language];

    const history = Array.isArray(req.body?.history)
      ? req.body.history.slice(-8).filter(
          (item: unknown): item is { role: 'user' | 'assistant'; content: string } =>
            Boolean(
              item &&
                typeof item === 'object' &&
                ('role' in item && (item.role === 'user' || item.role === 'assistant')) &&
                ('content' in item && typeof item.content === 'string')
            )
        )
      : [];

    const studentContext = req.body?.studentContext && typeof req.body.studentContext === 'object'
      ? {
          state: typeof req.body.studentContext.state === 'string' ? req.body.studentContext.state.slice(0, 80) : undefined,
          educationLevel: typeof req.body.studentContext.educationLevel === 'string' ? req.body.studentContext.educationLevel.slice(0, 60) : undefined,
          courseName: typeof req.body.studentContext.courseName === 'string' ? req.body.studentContext.courseName.slice(0, 100) : undefined,
          familyAnnualIncome: typeof req.body.studentContext.familyAnnualIncome === 'string' ? req.body.studentContext.familyAnnualIncome.slice(0, 30) : undefined,
          communityCategory: typeof req.body.studentContext.communityCategory === 'string' ? req.body.studentContext.communityCategory.slice(0, 40) : undefined,
          gender: typeof req.body.studentContext.gender === 'string' ? req.body.studentContext.gender.slice(0, 30) : undefined,
          disabilityStatus: typeof req.body.studentContext.disabilityStatus === 'string' ? req.body.studentContext.disabilityStatus.slice(0, 40) : undefined,
          selectedScholarship: typeof req.body.studentContext.selectedScholarship === 'string' ? req.body.studentContext.selectedScholarship.slice(0, 160) : undefined,
        }
      : {};

    const systemInstruction = `You are "Scholarship AI Assistant", a careful, helpful advisor for Indian students using Student Scholarship Finder.

CRITICAL ACCURACY RULES:
1. Respond in ${languageLabel}. Always write naturally and clearly in ${languageLabel} (keep official portal URLs and official English scheme names readable alongside the explanation).
2. Rely ONLY on the verified scholarship catalog provided below and well-established official Indian scholarship documentation rules. NEVER invent scholarship names, fake amounts, exact future closing dates, or fake URLs.
3. If exact current-year closing dates or official family claim verification status are unavailable, explicitly tell the student to verify on the official portal URL and say: "Unable to verify automatically — please check with the official scholarship authority."
4. Never ask for Aadhaar OTPs, bank PINs, government login passwords, or sensitive credentials.
5. Keep answers concise, structured with short bullets when listing documents or steps, and practical. Always include relevant official portal links from the catalog.

VERIFIED SCHOLARSHIP KNOWLEDGE SOURCE:
${JSON.stringify(SCHOLARSHIP_KNOWLEDGE_SUMMARY)}

CURRENT STUDENT CONTEXT (non-sensitive summary; may be partially filled):
${JSON.stringify(studentContext)}`;

    const conversationTranscript = history
      .map((m: { role: 'user' | 'assistant'; content: string }) => `${m.role === 'user' ? 'Student' : 'Assistant'}: ${m.content.slice(0, 1200)}`)
      .join('\n\n');

    const promptInput = conversationTranscript
      ? `Previous conversation:\n${conversationTranscript}\n\nStudent's new question:\n${rawMessage}`
      : rawMessage;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptInput,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({ error: 'The assistant returned an empty response. Please try rephrasing your question.' });
      return;
    }

    // Match cited official URLs present in the reply
    const sources = VERIFIED_SCHOLARSHIPS
      .filter((s) => reply.includes(s.officialWebsiteUrl) || reply.toLowerCase().includes(s.name.split(' ')[0].toLowerCase()))
      .slice(0, 3)
      .map((s) => ({ title: s.name, url: s.officialWebsiteUrl }));

    res.json({ reply, sources });
  } catch (err: unknown) {
    console.error('Gemini chat error:', err);
    const status = (err as { status?: number })?.status;
    if (status === 403 || status === 401 || status === 400) {
      res.status(502).json({
        error: 'Unable to reach the AI assistant right now. Please check your GEMINI_API_KEY configuration in Settings > Secrets.',
      });
      return;
    }
    if (status === 429) {
      res.status(429).json({
        error: 'The AI assistant is temporarily busy (rate limit reached). Please wait a moment and try again.',
      });
      return;
    }
    res.status(500).json({
      error: 'Unable to generate a response right now. Please try again shortly.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Student Scholarship Finder server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
