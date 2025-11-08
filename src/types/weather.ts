export interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  condition: string;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  timestamp: number;
}

export interface ScheduledUpdate {
  id: string;
  location: string;
  time: string;
  phoneNumber: string;
  isActive: boolean;
  frequency: 'daily' | 'weekly';
  nextUpdate: number;
}

export interface Message {
  id: string;
  location: string;
  phoneNumber: string;
  content: string;
  timestamp: number;
  status: 'sent' | 'pending' | 'failed';
  weatherData: WeatherData;
}