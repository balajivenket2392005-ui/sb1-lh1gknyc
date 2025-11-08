import React from 'react';
import { Cloud, Droplets, Wind, Thermometer } from 'lucide-react';
import { WeatherData } from '../types/weather';

interface WeatherCardProps {
  weather: WeatherData;
  className?: string;
}

const WeatherCard: React.FC<WeatherCardProps> = ({ weather, className = '' }) => {
  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny':
      case 'clear':
        return '☀️';
      case 'cloudy':
      case 'overcast':
        return '☁️';
      case 'partly cloudy':
        return '⛅';
      case 'rainy':
      case 'rain':
        return '🌧️';
      case 'snowy':
      case 'snow':
        return '❄️';
      case 'stormy':
        return '⛈️';
      default:
        return '🌤️';
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className={`bg-white rounded-xl shadow-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-800">{weather.location}</h3>
          <p className="text-sm text-gray-500">{weather.country}</p>
        </div>
        <div className="text-4xl">{getWeatherIcon(weather.condition)}</div>
      </div>
      
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex items-center">
            <Thermometer className="w-5 h-5 text-orange-500 mr-2" />
            <span className="text-3xl font-bold text-gray-800">{weather.temperature}°C</span>
          </div>
          <p className="text-gray-600 mt-1">{weather.condition}</p>
          <p className="text-sm text-gray-500">{weather.description}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center">
          <Droplets className="w-4 h-4 text-blue-500 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Humidity</p>
            <p className="font-semibold">{weather.humidity}%</p>
          </div>
        </div>
        <div className="flex items-center">
          <Wind className="w-4 h-4 text-gray-500 mr-2" />
          <div>
            <p className="text-sm text-gray-500">Wind</p>
            <p className="font-semibold">{weather.windSpeed} km/h</p>
          </div>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-400">Updated at {formatTime(weather.timestamp)}</p>
      </div>
    </div>
  );
};

export default WeatherCard;