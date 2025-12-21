import { useState } from 'react';
import { Sparkles, MapPin, Loader2, Cloud } from 'lucide-react';
import { supabase, DEFAULT_COLOR_COMBINATIONS, ColorCombination } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { getWeatherForCity, WeatherData } from '../lib/weather';
import { generateRecommendations, OutfitRecommendation } from '../lib/recommendations';

const OCCASIONS = ['casual', 'work', 'formal', 'smart-casual', 'date', 'athletic'];

export default function Recommendations() {
  const { user } = useAuth();
  const [occasion, setOccasion] = useState('casual');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<OutfitRecommendation[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [error, setError] = useState('');

  const handleGetRecommendations = async () => {
    if (!city.trim() || !user) return;

    setLoading(true);
    setError('');
    setRecommendations([]);

    try {
      const weatherData = await getWeatherForCity(city);
      setWeather(weatherData);

      const { data: wardrobeItems } = await supabase
        .from('wardrobe_items')
        .select('*');

      const { data: outfitIdeas } = await supabase
        .from('outfit_ideas')
        .select('*');

      const { data: colorCombinations, error: colorComboError } = await supabase
        .from('color_combinations')
        .select('*');

      const combos: ColorCombination[] = colorComboError || !colorCombinations
        ? DEFAULT_COLOR_COMBINATIONS
        : (colorCombinations as Array<Partial<ColorCombination> & Record<string, any>>).map(combo => ({
            id: combo.id ?? `combo-${Math.random().toString(36).slice(2, 10)}`,
            label: combo.label,
            colors: (Array.isArray(combo.colors)
              ? combo.colors
              : typeof combo.colors_csv === 'string'
                ? combo.colors_csv.split(',')
                : []
            ).map((color: string) => color.toLowerCase().trim()).filter(Boolean),
          }));

      if (!wardrobeItems || wardrobeItems.length === 0) {
        setError('Please add items to your wardrobe first');
        setLoading(false);
        return;
      }

      const recs = await generateRecommendations(
        wardrobeItems,
        outfitIdeas || [],
        occasion,
        weatherData,
        combos
      );

      if (recs.length === 0) {
        setError('No suitable outfits found for this combination. Try adding more items or adjusting your criteria.');
      } else {
        setRecommendations(recs);

        for (const rec of recs) {
          await supabase.from('recommendations').insert({
            user_id: user.id,
            occasion,
            weather: weatherData.band,
            weather_data: weatherData,
            items: rec.items.map(item => item.id),
            colors_used: rec.colorsUsed,
            score: rec.score,
            explanation: rec.explanation,
          });
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate recommendations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-6">AI-Powered Outfit Recommendations</h2>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">Occasion</label>
            <div className="grid grid-cols-2 gap-2">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  onClick={() => setOccasion(occ)}
                  className={`px-4 py-3 rounded-lg capitalize font-medium transition-colors ${
                    occasion === occ
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              City or Location
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleGetRecommendations()}
                placeholder="Enter city name (e.g., New York)"
                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              We'll fetch current weather to make better recommendations
            </p>
          </div>
        </div>

        <button
          onClick={handleGetRecommendations}
          disabled={loading || !city.trim()}
          className="w-full bg-slate-900 text-white py-4 rounded-lg font-semibold hover:bg-slate-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Generating AI Recommendations...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Get Recommendations
            </>
          )}
        </button>
      </div>

      {weather && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <Cloud className="w-8 h-8 text-blue-600" />
          <div>
            <p className="font-semibold text-slate-900">
              {weather.tempC}°C in {city}
            </p>
            <p className="text-sm text-slate-600">{weather.description}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center mb-6">
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {recommendations.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold text-slate-900">
            Top {recommendations.length} Recommendations
          </h3>

          {recommendations.map((rec, idx) => (
            <div
              key={idx}
              className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl shadow-xl p-6 text-white"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white bg-opacity-20 p-3 rounded-lg">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold">Outfit #{idx + 1}</h4>
                    <p className="text-slate-300 text-sm">
                      Score: {(rec.score * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  {rec.colorsUsed.map((color, cidx) => (
                    <span
                      key={cidx}
                      className="text-xs bg-white bg-opacity-20 px-3 py-1 rounded-full"
                    >
                      {color}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur mb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {rec.items.map((item) => (
                    <div key={item.id} className="bg-white rounded-lg overflow-hidden">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-32 object-cover"
                      />
                      <div className="p-2">
                        <p className="text-xs font-medium text-slate-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-slate-600 capitalize">
                          {item.category}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white bg-opacity-10 rounded-lg p-4 backdrop-blur">
                <h5 className="font-semibold mb-2 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  AI Explanation
                </h5>
                <p className="text-slate-100 leading-relaxed">{rec.explanation}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
