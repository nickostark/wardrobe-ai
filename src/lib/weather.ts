export interface WeatherData {
  tempC: number;
  precip: boolean;
  band: 'cold' | 'cool' | 'mild' | 'warm' | 'hot';
  description: string;
}

interface GeocodingResult {
  latitude: number;
  longitude: number;
  name: string;
}

export async function getWeatherForCity(city: string): Promise<WeatherData> {
  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error('City not found');
    }

    const location: GeocodingResult = geoData.results[0];

    const weatherResponse = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,precipitation&temperature_unit=celsius`
    );
    const weatherData = await weatherResponse.json();

    const tempC = Math.round(weatherData.current.temperature_2m);
    const precip = weatherData.current.precipitation > 0;

    let band: WeatherData['band'];
    let description: string;

    if (tempC <= 5) {
      band = 'cold';
      description = 'Cold weather';
    } else if (tempC <= 12) {
      band = 'cool';
      description = 'Cool weather';
    } else if (tempC <= 20) {
      band = 'mild';
      description = 'Mild weather';
    } else if (tempC <= 28) {
      band = 'warm';
      description = 'Warm weather';
    } else {
      band = 'hot';
      description = 'Hot weather';
    }

    if (precip) {
      description += ' with precipitation';
    }

    return {
      tempC,
      precip,
      band,
      description,
    };
  } catch (error) {
    console.error('Weather fetch error:', error);
    return {
      tempC: 20,
      precip: false,
      band: 'mild',
      description: 'Mild weather (default)',
    };
  }
}
