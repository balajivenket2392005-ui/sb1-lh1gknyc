import { WeatherData } from '../types/weather';

const API_KEY = 'demo_key'; // In production, this would be from environment variables

export class WeatherService {
  private static readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';

  static async getCurrentWeather(location: string): Promise<WeatherData> {
    // For demo purposes, we'll simulate API responses
    // In production, replace with actual API calls
    
    const mockWeatherData: { [key: string]: WeatherData } = {
      'london': {
        location: 'London',
        country: 'GB',
        temperature: 15,
        condition: 'Cloudy',
        description: 'Overcast clouds',
        humidity: 78,
        windSpeed: 12,
        icon: '04d',
        timestamp: Date.now()
      },
      'new york': {
        location: 'New York',
        country: 'US',
        temperature: 22,
        condition: 'Sunny',
        description: 'Clear sky',
        humidity: 65,
        windSpeed: 8,
        icon: '01d',
        timestamp: Date.now()
      },
      'mumbai': {
        location: 'Mumbai',
        country: 'IN',
        temperature: 35,
        condition: 'Rainy',
        description: 'Light rain',
        humidity: 100,
        windSpeed: 45,
        icon: '10d',
        timestamp: Date.now()
      },
      'chennai': {
        location: 'Chennai',
        country: 'IN',
        temperature: 35,
        condition: 'Sunny',
        description: 'clear sky',
        humidity: 30,
        windSpeed: 10,
        icon: '02d',
        timestamp: Date.now()
      }
    };

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    const normalizedLocation = location.toLowerCase();
    const weatherData = mockWeatherData[normalizedLocation] || {
      location: location,
      country: 'Unknown',
      temperature: 20,
      condition: 'Clear',
      description: 'Clear sky',
      humidity: 50,
      windSpeed: 5,
      icon: '01d',
      timestamp: Date.now()
    };

    return weatherData;
  }

  static async searchLocations(query: string): Promise<string[]> {
    // Mock location suggestions
    const locations = [
      'London, GB',
      'New York, US',
      'Mumbai,IN',
      'Chennai, IN',
      'Paris, FR',
      'Berlin, DE',
      'Rome, IT',
      'Madrid, ES',
      'Amsterdam, NL',
      'Vienna, AT'
    ];

    return locations.filter(location => 
      location.toLowerCase().includes(query.toLowerCase())
    );
  }

  static formatWeatherMessage(weatherData: WeatherData, greeting: string = 'Good morning'): string {
    const { location, condition, temperature, humidity, windSpeed } = weatherData;
    
    return `${greeting}! The weather in ${location} is ${condition.toLowerCase()} with a temperature of ${temperature}°C. Humidity is ${humidity}% and wind speed is ${windSpeed} km/h. Have a great day!`;
  }
}