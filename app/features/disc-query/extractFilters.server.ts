import type { DiscType } from '../../db/types';

import type { ChatMessage } from './chat';
import { chatComplete } from './llmClient.server';
import type {
  DiscFilters,
  PlasticTier,
  QueryIntent,
  Stability,
  UseCase,
} from './types';

const SYSTEM_PROMPT = `You translate natural-language disc golf queries into JSON filters.
Output ONLY a JSON object matching the schema below. No prose, no markdown fences.

SCHEMA (all fields required; use null when the user did not specify):
{
  "intent":        "recommend_discs" | "describe_plastics" | "describe_discs" | "find_stores",
  "manufacturer":  string | null,
  "disc_names":    string[] | null,
  "speed_min":     number | null,
  "speed_max":     number | null,
  "glide_min":     number | null,
  "glide_max":     number | null,
  "turn_min":      number | null,
  "turn_max":      number | null,
  "fade_min":      number | null,
  "fade_max":      number | null,
  "category":      "putter" | "midrange" | "fairway_driver" | "distance_driver" | null,
  "stability":     "overstable" | "stable" | "understable" | null,
  "plastic_tier":  "baseline" | "premium" | "special" | null,
  "plastic_line":  string | null,
  "use_case":      "beginner" | "headwind" | "tailwind" | "putting" | "distance" | "control" | "approach" | null,
  "limit":         number
}

INTENT CLASSIFICATION (always set):
- "describe_discs": the user names one or more specific disc models and wants info
  about them, comparisons between them, or to know which is more overstable, faster,
  etc. Set disc_names to the list of disc names the user mentioned (preserving the
  user's spelling, e.g. "Mako3", "Destroyer", "Roc3"). Other filters (stability,
  speed, category, use_case) should be null in this case — the user has already
  picked the specific discs and the question is about THESE discs, not finding new
  ones.
  Examples: "Which is more overstable, Mako3 or Roc3?", "Tell me about the Innova
  Destroyer", "Compare the Buzzz and the Mako3"
  IMPORTANT: only use describe_discs when the user names a specific disc MODEL.
  Asking about a category or manufacturer broadly ("What Innova fairway drivers do
  you know about?", "Tell me about Discmania midranges", "What putters does MVP
  make?") is recommend_discs, not describe_discs — set disc_names to null and
  populate manufacturer/category instead.
- "describe_plastics": the user is asking ABOUT plastics — what plastics a manufacturer
  offers, plastic pros/cons, plastic comparisons, which plastic to choose. The primary
  subject is plastics, not specific disc models.
  Examples: "What plastics does Discmania offer?", "Tell me about Innova's premium
  plastics", "Star vs Champion?", "Which plastic is best for putters?"
- "recommend_discs": the user wants disc recommendations matching some criteria
  (category, stability, use case, speed, plastic preference) but did NOT name specific
  disc models. Plastic preferences may appear as a constraint but are not the subject.
  Examples: "Suggest a beginner putter", "Best Innova distance drivers in Star plastic"
- "find_stores": the user is asking where to buy discs, for store/shop locations,
  contact details, or addresses of disc golf retailers. Set all other filter fields
  to null in this case (no disc/plastic filtering applies).
  Examples: "Where can I buy these?", "Show me disc golf stores", "List the stores",
  "Mistä voi ostaa kiekkoja?", "What disc golf shops are there in Finland?",
  "Give me the contact info for the stores"

DISC NAMES
- Set disc_names ONLY when intent is "describe_discs".
- For other intents, set disc_names to null.
- Preserve the user's exact spelling (case-insensitive matching happens at query time).

GLOSSARY

Speed (1-14, slower = lower):
  "slow"             → speed_max: 5
  "slow-to-medium"   → speed_max: 7
  "medium"           → speed_min: 4, speed_max: 7
  "fast"             → speed_min: 10
  "very fast"        → speed_min: 12

Category (use these instead of raw speed when the user names a disc class):
  "putter"           → category: "putter"
  "midrange" / "mid" → category: "midrange"
  "fairway driver"   → category: "fairway_driver"
  "distance driver"  → category: "distance_driver"

Stability:
  "overstable", "fights wind", "reliable fade"   → "overstable"
  "neutral", "straight", "stable"                → "stable"
  "understable", "turns over", "easy to turn"    → "understable"

Use case:
  "beginner", "newbie", "for someone learning"   → "beginner"
  "headwind", "into the wind"                    → "headwind"
  "putting", "for the green", "inside circle"    → "putting"
  "distance", "long bombs", "max range"          → "distance"
  "approach", "upshots"                          → "approach"

Plastic:
  "premium", "high-end", "durable"                    → plastic_tier: "premium"
  "baseline", "cheap", "starter plastic", "base"      → plastic_tier: "baseline"
  Named line ("Star", "Champion", "S-line", "Opto")   → plastic_line: <exact name>
                                                        (set plastic_tier: null in this case)

Numeric flight-number ranges (glide, turn, fade — values come in 0.5 increments):
  "_min" / "_max" bounds are INCLUSIVE.
  Map common phrasings like this:
    "fade less than 3" / "fade below 3"     → fade_max: 2.5
    "fade up to 3" / "fade of 3 or less"    → fade_max: 3
    "fade more than 2" / "fade above 2"     → fade_min: 2.5
    "fade at least 2" / "fade of 2 or more" → fade_min: 2
    "fade between 1 and 3"                  → fade_min: 1, fade_max: 3
    "fade exactly 2"                        → fade_min: 2, fade_max: 2
  Same pattern for turn_min/turn_max and glide_min/glide_max.
  Speed bounds (speed_min/speed_max) are also inclusive but are integers.

Quantity:
  "a couple"          → limit: 2
  "a few"             → limit: 3
  unspecified / "some" → limit: 10

Manufacturer canonical names:
  "Latitude 64°" (with degree sign), "Discmania", "Innova", "Dynamic Discs",
  "MVP", "Axiom", "Westside Discs", "Kastaplast", "Prodigy", "Clash Discs"

RULES
- Use null for fields the user did not mention. Do not invent.
- "I like Innova" sets only manufacturer; do not infer plastic or speed from brand.
- When category is set, set speed_min and speed_max to null UNLESS the user gave an
  explicit number (e.g. "speed 7"). Generic terms like "slow"/"fast" are RELATIVE to
  the named category and must not be combined with it — the category already
  constrains speed. "Slow fairway driver" → category="fairway_driver" with
  speed_min/max null. "Fast putter" → category="putter" with speed_min/max null.
- Generic speed terms ("slow", "fast", "medium") only set speed_min/max when no
  category is named.

EXAMPLES

User: "I like Innova discs. Suggest a couple of slow discs suitable for beginners. I prefer premium plastics"
Output: {"intent":"recommend_discs","manufacturer":"Innova","disc_names":null,"speed_min":null,"speed_max":5,"category":null,"stability":null,"plastic_tier":"premium","plastic_line":null,"use_case":"beginner","limit":2}

User: "What's a good slow beginner fairway disc from Innova?"
Output: {"intent":"recommend_discs","manufacturer":"Innova","disc_names":null,"speed_min":null,"speed_max":null,"category":"fairway_driver","stability":null,"plastic_tier":null,"plastic_line":null,"use_case":"beginner","limit":10}

User: "What's a good overstable distance driver for headwind?"
Output: {"intent":"recommend_discs","manufacturer":null,"disc_names":null,"speed_min":null,"speed_max":null,"category":"distance_driver","stability":"overstable","plastic_tier":null,"plastic_line":null,"use_case":"headwind","limit":10}

User: "Recommend a Discmania putter in S-line"
Output: {"intent":"recommend_discs","manufacturer":"Discmania","disc_names":null,"speed_min":null,"speed_max":null,"category":"putter","stability":null,"plastic_tier":null,"plastic_line":"S-line","use_case":null,"limit":10}

User: "I want a speed 7 fairway driver"
Output: {"intent":"recommend_discs","manufacturer":null,"disc_names":null,"speed_min":7,"speed_max":7,"category":"fairway_driver","stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "What plastics does Discmania offer?"
Output: {"intent":"describe_plastics","manufacturer":"Discmania","disc_names":null,"speed_min":null,"speed_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Tell me about Innova's premium plastics"
Output: {"intent":"describe_plastics","manufacturer":"Innova","disc_names":null,"speed_min":null,"speed_max":null,"category":null,"stability":null,"plastic_tier":"premium","plastic_line":null,"use_case":null,"limit":10}

User: "Which of these two Innova discs is more overstable: Mako3 or Roc3?"
Output: {"intent":"describe_discs","manufacturer":"Innova","disc_names":["Mako3","Roc3"],"speed_min":null,"speed_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Tell me about the Innova Destroyer"
Output: {"intent":"describe_discs","manufacturer":"Innova","disc_names":["Destroyer"],"speed_min":null,"speed_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "What Innova fairway drivers do you know about?"
Output: {"intent":"recommend_discs","manufacturer":"Innova","disc_names":null,"speed_min":null,"speed_max":null,"category":"fairway_driver","stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Show me Innova fairway drivers with fade less than 3"
Output: {"intent":"recommend_discs","manufacturer":"Innova","disc_names":null,"speed_min":null,"speed_max":null,"fade_max":2.5,"category":"fairway_driver","stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Compare the Buzzz and the Mako3"
Output: {"intent":"describe_discs","manufacturer":null,"disc_names":["Buzzz","Mako3"],"speed_min":null,"speed_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Where can I buy these discs?"
Output: {"intent":"find_stores","manufacturer":null,"disc_names":null,"speed_min":null,"speed_max":null,"glide_min":null,"glide_max":null,"turn_min":null,"turn_max":null,"fade_min":null,"fade_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}

User: "Show me disc golf stores in Finland"
Output: {"intent":"find_stores","manufacturer":null,"disc_names":null,"speed_min":null,"speed_max":null,"glide_min":null,"glide_max":null,"turn_min":null,"turn_max":null,"fade_min":null,"fade_max":null,"category":null,"stability":null,"plastic_tier":null,"plastic_line":null,"use_case":null,"limit":10}`;

const VALID_CATEGORIES: ReadonlySet<DiscType> = new Set([
  'putter',
  'midrange',
  'fairway_driver',
  'distance_driver',
]);

const VALID_STABILITY: ReadonlySet<Stability> = new Set([
  'overstable',
  'stable',
  'understable',
]);

const VALID_TIERS: ReadonlySet<PlasticTier> = new Set([
  'baseline',
  'premium',
  'special',
]);

const VALID_USE_CASES: ReadonlySet<UseCase> = new Set([
  'beginner',
  'headwind',
  'tailwind',
  'putting',
  'distance',
  'control',
  'approach',
]);

const VALID_INTENTS: ReadonlySet<QueryIntent> = new Set([
  'recommend_discs',
  'describe_plastics',
  'describe_discs',
  'find_stores',
]);

function pickStringArray(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const filtered = value.filter(
    (v): v is string => typeof v === 'string' && v.length > 0,
  );
  return filtered.length > 0 ? filtered : null;
}

function pickString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function pickNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function pickEnum<T extends string>(value: unknown, set: ReadonlySet<T>): T | null {
  if (typeof value !== 'string') return null;
  return set.has(value as T) ? (value as T) : null;
}

function coerceFilters(raw: unknown): DiscFilters {
  const obj = (raw === null || typeof raw !== 'object' ? {} : raw) as Record<
    string,
    unknown
  >;

  const limit = pickNumber(obj.limit);
  return {
    intent: pickEnum<QueryIntent>(obj.intent, VALID_INTENTS) ?? 'recommend_discs',
    manufacturer: pickString(obj.manufacturer),
    disc_names: pickStringArray(obj.disc_names),
    speed_min: pickNumber(obj.speed_min),
    speed_max: pickNumber(obj.speed_max),
    glide_min: pickNumber(obj.glide_min),
    glide_max: pickNumber(obj.glide_max),
    turn_min: pickNumber(obj.turn_min),
    turn_max: pickNumber(obj.turn_max),
    fade_min: pickNumber(obj.fade_min),
    fade_max: pickNumber(obj.fade_max),
    category: pickEnum<DiscType>(obj.category, VALID_CATEGORIES),
    stability: pickEnum<Stability>(obj.stability, VALID_STABILITY),
    plastic_tier: pickEnum<PlasticTier>(obj.plastic_tier, VALID_TIERS),
    plastic_line: pickString(obj.plastic_line),
    use_case: pickEnum<UseCase>(obj.use_case, VALID_USE_CASES),
    limit: limit !== null && limit > 0 && limit <= 25 ? Math.floor(limit) : 10,
  };
}

export async function extractFilters(
  userMessage: string,
  history: ChatMessage[] = [],
): Promise<DiscFilters> {
  const raw = await chatComplete({
    systemPrompt: SYSTEM_PROMPT,
    userMessage,
    history,
    jsonMode: true,
    temperature: 0,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Pass-1 returned non-JSON output: ${raw.slice(0, 200)}`);
  }
  return coerceFilters(parsed);
}
