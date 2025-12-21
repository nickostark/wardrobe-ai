import { WardrobeItem, OutfitIdea, ColorCombination, DEFAULT_COLOR_COMBINATIONS } from './supabase';
import { WeatherData } from './weather';
import { generateExplanation } from './llm';

export interface OutfitRecommendation {
  items: WardrobeItem[];
  colorsUsed: string[];
  score: number;
  explanation: string;
}

const OCCASION_FORMALITY_MAP: Record<string, string[]> = {
  casual: ['casual'],
  formal: ['formal'],
  'smart-casual': ['business casual', 'casual'],
  date: ['business casual', 'formal', 'casual'],
  work: ['business casual', 'formal'],
  athletic: ['athletic'],
};

function getWeatherRequirements(weather: WeatherData) {
  const { band, precip } = weather;

  const requirements = {
    minWarmth: 1,
    maxWarmth: 5,
    requireOuterwear: false,
    requireWaterproof: precip,
  };

  switch (band) {
    case 'cold':
      requirements.minWarmth = 3;
      requirements.requireOuterwear = true;
      break;
    case 'cool':
      requirements.minWarmth = 2;
      break;
    case 'warm':
      requirements.maxWarmth = 3;
      break;
    case 'hot':
      requirements.maxWarmth = 2;
      break;
  }

  return requirements;
}

function scoreOutfit(
  items: WardrobeItem[],
  occasion: string,
  weather: WeatherData,
  outfitIdeas: OutfitIdea[]
): number {
  let score = 0;

  const formalityLevels = OCCASION_FORMALITY_MAP[occasion] || ['casual'];
  const hasMatchingFormality = items.some(item =>
    formalityLevels.includes(item.formality)
  );
  if (hasMatchingFormality) score += 0.4;

  const weatherReqs = getWeatherRequirements(weather);
  const avgWarmth = items.reduce((sum, item) => sum + item.warmth, 0) / items.length;
  const fitsWeatherBand = avgWarmth >= weatherReqs.minWarmth && avgWarmth <= weatherReqs.maxWarmth;
  if (fitsWeatherBand) score += 0.2;

  const allColors = items.flatMap(item => item.normalized_colors || []);
  const uniqueColors = [...new Set(allColors)];
  if (uniqueColors.length <= 3) {
    score += 0.2;
  }

  const hasWaterproof = items.some(item => item.waterproof);

  if (weatherReqs.requireWaterproof && hasWaterproof) {
    score += 0.1;
  } else if (weatherReqs.requireWaterproof && !hasWaterproof) {
    score -= 0.2;
  }

  const itemIds = items.map(item => item.id);
  const matchingIdea = outfitIdeas.find(idea => {
    const overlap = idea.wardrobe_item_ids.filter(id => itemIds.includes(id));
    return overlap.length >= 2;
  });

  if (matchingIdea) {
    score += 0.1;
  }

  return Math.max(0, Math.min(1, score));
}

function generateOutfitCombinations(items: WardrobeItem[]): WardrobeItem[][] {
  const combinations: WardrobeItem[][] = [];

  const tops = items.filter(i => i.category === 'top');
  const bottoms = items.filter(i => i.category === 'bottom');
  const dresses = items.filter(i => i.category === 'dress');
  const outerwear = items.filter(i => i.category === 'outerwear');
  const shoes = items.filter(i => i.category === 'shoes');

  for (const dress of dresses) {
    for (const shoe of shoes) {
      combinations.push([dress, shoe]);

      for (const outer of outerwear) {
        combinations.push([dress, shoe, outer]);
      }
    }
  }

  for (const top of tops) {
    for (const bottom of bottoms) {
      for (const shoe of shoes) {
        combinations.push([top, bottom, shoe]);

        for (const outer of outerwear) {
          combinations.push([top, bottom, shoe, outer]);
        }
      }
    }
  }

  return combinations;
}

export async function generateRecommendations(
  wardrobeItems: WardrobeItem[],
  outfitIdeas: OutfitIdea[],
  occasion: string,
  weather: WeatherData,
  colorCombinations: ColorCombination[] = DEFAULT_COLOR_COMBINATIONS
): Promise<OutfitRecommendation[]> {
  const weatherReqs = getWeatherRequirements(weather);
  const allowedCombos = colorCombinations.map(combo =>
    (combo.colors || []).map(color => color.toLowerCase().trim()).filter(Boolean)
  );

  const validItems = wardrobeItems.filter(item => {
    const occasionFits = item.occasions?.includes(occasion) || item.occasions?.includes('casual');
    const warmthFits = item.warmth >= weatherReqs.minWarmth && item.warmth <= weatherReqs.maxWarmth;

    return occasionFits && warmthFits;
  });

  const combinations = generateOutfitCombinations(validItems);

  const scoredOutfits = combinations.map(items => {
    const allColors = items.flatMap(item => item.normalized_colors || []);
    const uniqueColors = [...new Set(allColors)];

    if (uniqueColors.length > 3) {
      return null;
    }

    const normalizedUnique = uniqueColors.map(color => color.toLowerCase());
    const matchesAllowedCombo =
      allowedCombos.length === 0 ||
      allowedCombos.some(combo =>
        normalizedUnique.every(color => combo.includes(color))
      );

    if (!matchesAllowedCombo) {
      return null;
    }

    const score = scoreOutfit(items, occasion, weather, outfitIdeas);

    return {
      items,
      colorsUsed: uniqueColors,
      score,
    };
  }).filter(outfit => outfit !== null) as Array<{
    items: WardrobeItem[];
    colorsUsed: string[];
    score: number;
  }>;

  scoredOutfits.sort((a, b) => b.score - a.score);

  const topOutfits = scoredOutfits.slice(0, 3);

  const recommendations: OutfitRecommendation[] = [];

  for (const outfit of topOutfits) {
    const avgWarmth = outfit.items.reduce((sum, item) => sum + item.warmth, 0) / outfit.items.length;
    const hasWaterproof = outfit.items.some(item => item.waterproof);

    const explanation = await generateExplanation({
      occasion,
      weather: {
        band: weather.band,
        precip: weather.precip,
        tempC: weather.tempC,
      },
      colors: outfit.colorsUsed,
      warmth: Math.round(avgWarmth),
      waterproof: hasWaterproof,
    });

    recommendations.push({
      ...outfit,
      explanation,
    });
  }

  return recommendations;
}
