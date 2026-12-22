import Groq from "groq-sdk";

// Groq retired llama-3.3-70b-versatile on August 16, 2026.
// Keep text model selection in one place so all extraction paths stay aligned.
// GROQ_TEXT_MODEL lets a deployment try a cheaper model (for example
// openai/gpt-oss-20b) without a code change, after checking extraction quality.
export const DEFAULT_GROQ_TEXT_MODEL = "openai/gpt-oss-120b";
export const GROQ_TEXT_MODEL = process.env.GROQ_TEXT_MODEL?.trim() || DEFAULT_GROQ_TEXT_MODEL;

// Groq retired Llama 4 Scout on July 17, 2026. Qwen 3.6 remains vision-capable.
export const GROQ_VISION_MODEL = "qwen/qwen3.6-27b";

let _client: Groq | null = null;

export function getGroqClient(): Groq {
  if (!_client) {
    _client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return _client;
}

export function extractJsonFromAiResponse(text: string): unknown {
  if (!text || text.trim().length === 0) return null;

  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch {
    // Continue to fence stripping
  }

  // Strip markdown code fences
  const fencePatterns = [/```json\s*([\s\S]*?)```/i, /```\s*([\s\S]*?)```/];

  for (const pattern of fencePatterns) {
    const match = text.match(pattern);
    if (match?.[1]) {
      try {
        return JSON.parse(match[1].trim());
      } catch {
        continue;
      }
    }
  }

  // Try to find JSON object in text
  const jsonStart = text.indexOf("{");
  const jsonEnd = text.lastIndexOf("}");
  if (jsonStart !== -1 && jsonEnd > jsonStart) {
    try {
      return JSON.parse(text.slice(jsonStart, jsonEnd + 1));
    } catch {
      // Fall through
    }
  }

  return null;
}
