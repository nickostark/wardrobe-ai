import OpenAI from 'openai';

const openAIApiKey = import.meta.env.VITE_OPENAI_API_KEY;

const openai = openAIApiKey
  ? new OpenAI({
      apiKey: openAIApiKey,
      dangerouslyAllowBrowser: true,
    })
  : null;

export const COLOR_FAMILIES = [
  'white', 'black', 'gray', 'navy', 'blue', 'teal',
  'green', 'olive', 'yellow', 'orange', 'brown', 'tan',
  'red', 'burgundy', 'pink', 'purple'
] as const;

export type ColorFamily = typeof COLOR_FAMILIES[number];

export async function normalizeColors(colorsCsv: string): Promise<ColorFamily[]> {
  if (!colorsCsv || colorsCsv.trim() === '') {
    return [];
  }

  const prompt = `You are a color-mapping assistant. Normalize the following comma-separated color list to at most three color families from this list: [white, black, gray, navy, blue, teal, green, olive, yellow, orange, brown, tan, red, burgundy, pink, purple].

Treat close shades as one family (e.g., sky blue → blue, beige → tan, cream → white).

Return ONLY a JSON array of family names, nothing else.

Input: "${colorsCsv}"`;

  if (!openai) {
    const basicMap = (color: string): ColorFamily | undefined => {
      const normalized = color.trim().toLowerCase();
      if (!normalized) return undefined;

      const matches: Array<[ColorFamily, RegExp]> = [
        ['white', /(white|ivory|cream)/],
        ['black', /(black|charcoal|ebony)/],
        ['gray', /(gray|grey|silver|slate)/],
        ['navy', /(navy)/],
        ['blue', /(blue|azure|cobalt|denim|sky)/],
        ['teal', /(teal|turquoise|aqua)/],
        ['green', /(green|emerald|lime|mint|sage)/],
        ['olive', /(olive)/],
        ['yellow', /(yellow|gold|mustard)/],
        ['orange', /(orange|coral|apricot)/],
        ['brown', /(brown|chocolate|umber|espresso)/],
        ['tan', /(tan|beige|khaki|camel|sand)/],
        ['red', /(red|scarlet|crimson)/],
        ['burgundy', /(burgundy|maroon|wine)/],
        ['pink', /(pink|rose|blush|fuchsia)/],
        ['purple', /(purple|violet|lavender|plum)/],
      ];

      for (const [family, pattern] of matches) {
        if (pattern.test(normalized)) return family;
      }
      return undefined;
    };

    const inferred = colorsCsv
      .split(',')
      .map(basicMap)
      .filter((color): color is ColorFamily => Boolean(color));

    return Array.from(new Set(inferred)).slice(0, 3);
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 100,
    });

    const content = response.choices[0]?.message?.content || '[]';
    const parsed = JSON.parse(content);

    if (Array.isArray(parsed)) {
      return parsed
        .filter((c: string) => COLOR_FAMILIES.includes(c as ColorFamily))
        .slice(0, 3) as ColorFamily[];
    }

    return [];
  } catch (error) {
    console.error('Color normalization error:', error);
    return [];
  }
}

export type WeatherBand = 'cold' | 'cool' | 'mild' | 'warm' | 'hot';

export interface ExplanationInput {
  occasion: string;
  weather: {
    band: WeatherBand;
    precip: boolean;
    tempC: number;
  };
  colors: string[];
  notes?: string;
  warmth?: number;
  waterproof?: boolean;
}

export async function generateExplanation(input: ExplanationInput): Promise<string> {
  const prompt = `You are an assistant that writes short, helpful outfit explanations.
Given this data, describe why the outfit is suitable in 2 sentences maximum.
Be factual, avoid gender or body-type assumptions.

Data: ${JSON.stringify(input, null, 2)}

Write your explanation:`;

  if (!openai) {
    const { occasion, weather, colors, warmth, waterproof } = input;
    const parts = [
      `This outfit fits your ${occasion} plans`,
      colors.length ? `and keeps the palette cohesive with ${colors.join(', ')}` : null,
      warmth ? `while providing warmth level ${warmth}` : null,
      waterproof ? 'and offers protection from wet weather.' : 'for the current conditions.',
    ].filter(Boolean);

    return parts.join(' ') || 'This outfit suits your occasion and weather conditions.';
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 150,
    });

    return response.choices[0]?.message?.content?.trim() || 'This outfit suits your occasion and weather conditions.';
  } catch (error) {
    console.error('Explanation generation error:', error);
    return 'This outfit suits your occasion and weather conditions.';
  }
}
