const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'
// Groq retired llama-3.3-70b-versatile (Aug 2026); see https://console.groq.com/docs/deprecations
const MODEL = import.meta.env.VITE_GROQ_MODEL || 'openai/gpt-oss-120b'

function normalizeJsonLikeText(text) {
  return text
    .replace(/\u201c|\u201d/g, '"')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/[\u0000-\u001f]+/g, ' ')
}

function stripAssistantNoise(text) {
  let cleaned = normalizeJsonLikeText(text.trim())
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (fenceMatch) cleaned = fenceMatch[1].trim()

  const cutMarkers = [
    /\n\s*\[Message truncated/i,
    /\n\s*Sorry,? I couldn'?t comply/i,
    /\n\s*\[The answer got cut off\]/i,
  ]
  for (const marker of cutMarkers) {
    const m = cleaned.search(marker)
    if (m !== -1) cleaned = cleaned.slice(0, m).trim()
  }

  return cleaned
}

function coerceMovieEntry(entry) {
  if (!entry || typeof entry !== 'object') return null
  const title =
    typeof entry.title === 'string' ? entry.title
    : typeof entry.name === 'string' ? entry.name
    : typeof entry.movie === 'string' ? entry.movie
    : typeof entry.movie_title === 'string' ? entry.movie_title
    : ''
  const trimmedTitle = title.trim()
  if (!trimmedTitle) return null

  const year =
    entry.year != null ? String(entry.year).trim()
    : entry.release_year != null ? String(entry.release_year).trim()
    : ''
  const reason =
    typeof entry.reason === 'string' ? entry.reason.trim()
    : typeof entry.why === 'string' ? entry.why.trim()
    : typeof entry.description === 'string' ? entry.description.trim()
    : ''

  return {
    title: trimmedTitle,
    year,
    reason,
  }
}

function tryParseMovieArray(candidate) {
  const parsed = JSON.parse(candidate)
  const list =
    Array.isArray(parsed) ? parsed
    : Array.isArray(parsed?.movies) ? parsed.movies
    : Array.isArray(parsed?.recommendations) ? parsed.recommendations
    : Array.isArray(parsed?.results) ? parsed.results
    : []

  return list.map(coerceMovieEntry).filter(Boolean)
}

function repairTruncatedJsonArray(text) {
  const start = text.indexOf('[')
  if (start === -1) return []

  let body = text.slice(start).trim()
  if (!body.startsWith('[')) return []

  for (let i = 0; i < 24; i += 1) {
    try {
      return tryParseMovieArray(body)
    } catch {
      const lastBrace = body.lastIndexOf('}')
      if (lastBrace <= 0) return []

      let shortened = `${body.slice(0, lastBrace + 1).trimEnd()}]`
      shortened = shortened.replace(/,\s*\]$/, ']')

      if (shortened === body) {
        const prevObject = body.lastIndexOf('},{')
        if (prevObject > 0) {
          body = `${body.slice(0, prevObject + 1)}]`
        } else {
          return []
        }
      } else {
        body = shortened
      }
    }
  }

  return []
}

function extractJsonArraySlice(text) {
  const cleaned = stripAssistantNoise(text)
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start !== -1 && end > start) {
    try {
      return tryParseMovieArray(cleaned.slice(start, end + 1))
    } catch {
      return repairTruncatedJsonArray(cleaned)
    }
  }
  return repairTruncatedJsonArray(cleaned)
}

function getMessageText(message) {
  if (!message) return ''

  const parts = []
  if (typeof message.content === 'string') parts.push(message.content)
  else if (Array.isArray(message.content)) {
    for (const part of message.content) {
      if (typeof part === 'string') parts.push(part)
      else if (part?.type === 'text' && typeof part.text === 'string') parts.push(part.text)
    }
  }

  if (typeof message.reasoning === 'string') {
    parts.push(message.reasoning)
  }

  return parts.join('\n').trim()
}

/**
 * Parses model output safely. Returns normalized array or [] on failure.
 */
export function parseRecommendations(text) {
  if (!text || typeof text !== 'string') return []
  try {
    const entries = extractJsonArraySlice(text)
    const seen = new Set()
    const out = []

    for (const entry of entries) {
      const key = `${entry.title.toLowerCase()}|${entry.year}`
      if (seen.has(key)) continue
      seen.add(key)
      out.push(entry)
    }

    return out
  } catch {
    return []
  }
}

const SYSTEM_PROMPT = `You are a movie recommendation API.
The user may ask for a mood, genre, actor, franchise, or specific type of film.

Rules:
- Output ONLY a JSON array. No markdown, no code fences, no commentary before or after.
- Each item MUST be: {"title":"<official English movie title>","year":"<4-digit year>","reason":"<max 14 words>"}
- Recommend 6 movies (8 max only if the user asks for a full franchise/series list).
- Use exact theatrical titles (e.g. "Spider-Man: No Way Home", not shorthand).
- Keep reasons short so the full JSON array fits in one response.`

async function callGroq(apiKey, userPrompt, { maxTokens = 2200, temperature = 0.35 } = {}) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: userPrompt.trim().slice(0, 1500),
        },
      ],
      temperature,
      max_tokens: maxTokens,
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

  return data
}

export async function fetchGroqMovieRecommendations(userPrompt) {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY
  if (!apiKey) {
    throw new Error(
      'Set VITE_GROQ_API_KEY in your .env file with your Groq API key.',
    )
  }

  const attempts = [
    { maxTokens: 2200, temperature: 0.35 },
    { maxTokens: 1800, temperature: 0.2 },
  ]

  let lastRaw = ''

  for (const attempt of attempts) {
    const data = await callGroq(apiKey, userPrompt, attempt)
    const message = data.choices?.[0]?.message
    lastRaw = getMessageText(message)

    const items = parseRecommendations(lastRaw)
    if (items.length > 0) return items
  }

  if (!lastRaw) {
    throw new Error('No content from Groq.')
  }

  throw new Error('Could not parse movie list from AI. Try again.')
}