import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

let genAI;
let model;

const getModel = () => {
  if (!env.GEMINI_API_KEY) {
    throw ApiError.internal('Gemini AI is not configured on the server. Set GEMINI_API_KEY.');
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
    model = genAI.getGenerativeModel({
      model: env.GEMINI_MODEL || 'gemini-flash-latest', 
    });
  }
  return model;
};

/**
 * Strips markdown code fences from a model response, in case
 * responseMimeType JSON mode isn't respected by a given model version.
 */
const extractJson = (text) => {
  const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
  return JSON.parse(cleaned);
};

const callWithRetry = async (geminiModel, prompt, retries = 3, delayMs = 2000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await geminiModel.generateContent(prompt);
    } catch (error) {
      const is503 = error.status === 503 || error.message?.includes('503') || error.message?.includes('high demand');
      if (is503 && attempt < retries) {
        console.warn(`[Gemini 503] Temporary server load. Retrying (${attempt}/${retries})...`);
        await new Promise((res) => setTimeout(res, delayMs * attempt));
        continue;
      }
      throw error;
    }
  }
};

const clampScore = (value) => {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(10, num));
};

/**
 * Evaluates a single interview answer against the question asked.
 */
export const evaluateResponse = async ({ questionText, category, topic, transcript, expectedDurationSeconds, actualDurationSeconds }) => {
  if (!transcript || transcript.trim().length < 3) {
    return {
      communicationScore: 0,
      technicalScore: 0,
      grammarScore: 0,
      confidenceScore: 0,
      professionalismScore: 0,
      starMethodScore: 0,
      overallRating: 0,
      strengths: [],
      improvements: ['No answer was recorded for this question.'],
      aiSuggestions: 'Try to provide a spoken answer next time so we can give you meaningful feedback.',
      followUpQuestions: [],
    };
  }

  const prompt = `You are an expert technical and behavioral interview coach evaluating a candidate's spoken interview answer, transcribed to text.

Question Category: ${category}
Topic: ${topic}
Question: "${questionText}"
Expected answer duration: ${expectedDurationSeconds} seconds. Candidate took: ${actualDurationSeconds} seconds.

Candidate's transcribed answer:
"""
${transcript}
"""

Evaluate this answer and respond with ONLY a valid JSON object (no markdown, no extra text) in exactly this shape:
{
  "communicationScore": <0-10 integer, clarity and structure of speech>,
  "technicalScore": <0-10 integer, technical correctness and depth; if category is HR/Behavioral, score relevance and substance instead>,
  "grammarScore": <0-10 integer, grammatical correctness of the transcribed answer>,
  "confidenceScore": <0-10 integer, inferred from word choice, hedging, filler words, assertiveness>,
  "professionalismScore": <0-10 integer, tone and professionalism>,
  "starMethodScore": <0-10 integer, how well the answer follows Situation-Task-Action-Result structure where applicable; if not a behavioral question, score based on logical structure instead>,
  "overallRating": <0-10 integer, weighted overall quality>,
  "strengths": [<2-4 short strength bullet points as strings>],
  "improvements": [<2-4 short specific improvement bullet points as strings>],
  "aiSuggestions": "<2-3 sentence actionable coaching suggestion>",
  "followUpQuestions": [<1-3 realistic follow-up interview questions an interviewer might ask next, as strings>]
}`;

  try {
    const geminiModel = getModel();
    const result = await callWithRetry(geminiModel, prompt);
    const text = result.response.text();
    const parsed = extractJson(text);

    return {
      communicationScore: clampScore(parsed.communicationScore),
      technicalScore: clampScore(parsed.technicalScore),
      grammarScore: clampScore(parsed.grammarScore),
      confidenceScore: clampScore(parsed.confidenceScore),
      professionalismScore: clampScore(parsed.professionalismScore),
      starMethodScore: clampScore(parsed.starMethodScore),
      overallRating: clampScore(parsed.overallRating),
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 6) : [],
      improvements: Array.isArray(parsed.improvements) ? parsed.improvements.slice(0, 6) : [],
      aiSuggestions: typeof parsed.aiSuggestions === 'string' ? parsed.aiSuggestions : '',
      followUpQuestions: Array.isArray(parsed.followUpQuestions) ? parsed.followUpQuestions.slice(0, 5) : [],
    };
  } catch (error) {
    console.log("=== GEMINI API RAW ERROR START ===");
    console.error(error);
    console.log("=== GEMINI API RAW ERROR END ===");
    logger.error(`Gemini evaluateResponse failed: ${error.message}`);
    throw ApiError.internal(`AI evaluation failed: ${error.message}`);
  }
};

/**
 * Generates an overall interview summary from an array of responses.
 */
export const generateInterviewSummary = async ({ interviewType, companyName, responses }) => {
  const scoredResponses = responses.filter((r) => !r.wasSkipped);

  if (scoredResponses.length === 0) {
    return {
      overallFeedback:
        'No questions were answered in this session. Try attempting at least a few questions next time to receive meaningful feedback.',
      weakTopics: [],
      strongTopics: [],
    };
  }

  const condensedResponses = scoredResponses.map((r) => ({
    question: r.questionText,
    overallRating: r.evaluation?.overallRating || 0,
    strengths: r.evaluation?.strengths || [],
    improvements: r.evaluation?.improvements || [],
  }));

  const prompt = `You are an expert interview coach. A candidate just completed a ${interviewType} mock interview${
    companyName ? ` for ${companyName}` : ''
  }. Here is a summary of each answered question with its AI-generated score and feedback:

${JSON.stringify(condensedResponses, null, 2)}

Based on this data, respond with ONLY a valid JSON object (no markdown, no extra text) in exactly this shape:
{
  "overallFeedback": "<3-5 sentence encouraging but honest overall performance summary, written directly to the candidate as 'you'>",
  "weakTopics": [<1-5 topic/skill names the candidate should focus on improving, as short strings>],
  "strongTopics": [<1-5 topic/skill names the candidate demonstrated strength in, as short strings>]
}`;

  try {
    const geminiModel = getModel();
    const result = await callWithRetry(geminiModel, prompt);
    const text = result.response.text();
    const parsed = extractJson(text);

    return {
      overallFeedback: typeof parsed.overallFeedback === 'string' ? parsed.overallFeedback : '',
      weakTopics: Array.isArray(parsed.weakTopics) ? parsed.weakTopics.slice(0, 8) : [],
      strongTopics: Array.isArray(parsed.strongTopics) ? parsed.strongTopics.slice(0, 8) : [],
    };
  } catch (error) {
    logger.error(`Gemini generateInterviewSummary failed: ${error.message}`);
    return {
      overallFeedback:
        'Your responses have been scored individually. We were unable to generate an overall narrative summary this time — please review your per-question feedback below.',
      weakTopics: [],
      strongTopics: [],
    };
  }
};

/**
 * Generates AI-written resume suggestions.
 */
export const generateResumeAnalysis = async ({ rawText, targetRole }) => {
  const prompt = `You are an expert technical resume reviewer and ATS (Applicant Tracking System) specialist.

Target role: ${targetRole || 'Software Engineer'}

Resume text (extracted from PDF):
"""
${rawText.slice(0, 12000)}
"""

Analyze this resume and respond with ONLY a valid JSON object (no markdown, no extra text) in exactly this shape:
{
  "atsScore": <0-100 integer, how well this resume would pass an ATS and match the target role>,
  "skills": [<extracted technical/soft skills as strings>],
  "missingSkills": [<3-8 important skills for the target role that are missing from the resume, as strings>],
  "suggestions": [
    { "category": "<e.g. Formatting, Content, Keywords, Impact>", "suggestion": "<specific actionable suggestion>", "priority": "<High|Medium|Low>" }
  ],
  "projects": [{ "title": "<string>", "description": "<one sentence>", "technologies": [<strings>] }],
  "experience": [{ "company": "<string>", "role": "<string>", "duration": "<string>", "description": "<one sentence>" }],
  "education": [{ "institution": "<string>", "degree": "<string>", "duration": "<string>" }],
  "certifications": [<strings>],
  "name": "<candidate name if found, else empty string>",
  "email": "<candidate email if found, else empty string>",
  "phone": "<candidate phone if found, else empty string>"
}`;

  try {
    const geminiModel = getModel();
    const result = await callWithRetry(geminiModel, prompt);
    const text = result.response.text();
    return extractJson(text);
  } catch (error) {
    console.error("GEMINI ERROR:", error);
    console.error("GEMINI ERROR MESSAGE:", error?.message);
    throw ApiError.internal("AI resume analysis failed. Please try again in a moment.");
  }
};

export default {
  evaluateResponse,
  generateInterviewSummary,
  generateResumeAnalysis,
};