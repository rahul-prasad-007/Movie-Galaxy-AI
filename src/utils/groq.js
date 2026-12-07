const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Groq retired llama-3.3-70b-versatile (Aug 2026); see https://console.groq.com/docs/deprecations
const MODEL = import.meta.env.VITE_GROQ_MODEL || 'openai/gpt-oss-120b'

function extractJson(text) {
  let cleaned = text.trim()
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) cleaned = fenceMatch[1].trim()
  const arrayStart = cleaned.indexOf('[')
  const arrayEnd = cleaned.lastIndexOf(']')
  if (arrayStart !== -1 && arrayEnd > arrayStart) {
    cleaned = cleaned.slice(arrayStart, arrayEnd + 1)
  }
  const parsed = JSON.parse(cleaned)
  return parsed
}

/**
 * Parses model output safely. Returns normalized array or [] on failure.
 */
export function parseRecommendations(text) {
  if (!text || typeof text !== 'string') return []
  try {
    const parsed = extractJson(text)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((entry) => entry && typeof entry.title === 'string')
      .map((entry) => ({
        title: String(entry.title).trim(),
        year: entry.year != null ? String(entry.year).trim() : '',
        reason: typeof entry.reason === 'string' ? entry.reason.trim() : '',
      }))
      .filter((entry) => entry.title.length > 0)
  } catch {
    return []
  }
}

export async function fetchGroqMovieRecommendations(userPrompt) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) {
    throw new Error(
      'Set VITE_GROQ_API_KEY in your .env file with your Groq API key.',
    )
  }

  const systemPrompt = `You are a movie recommendation assistant.
The user describes their mood or what they want to watch.
Respond with ONLY valid JSON — no markdown, no explanation, no code fences — exactly this shape:

[
{"title":"<exact English movie title>","year":"<release year>","reason":"<short one-line why it fits>"}
]

Recommend 6 to 8 diverse movies when possible.
Each object must include title (string), year (string digits), reason (string).`

  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: userPrompt.trim().slice(0, 1500),
        },
      ],
      temperature: 0.5,
      max_tokens: 1200,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    const msg =
      data?.error?.message ||
      data?.error ||
      response.statusText ||
      'Groq API request failed'
    throw new Error(msg)
  }

  const raw = data.choices?.[0]?.message?.content
  if (!raw || typeof raw !== 'string') {
    throw new Error('No content from Groq.')
  }

  const items = parseRecommendations(raw)
  if (items.length === 0) {
    throw new Error('Could not parse movie list from AI. Try again.')
  }

  return items
}
