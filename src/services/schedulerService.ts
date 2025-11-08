import { ScheduledUpdate } from '../types/weather';
import { NotificationService } from './notificationService';
import { WeatherService } from './weatherService';

export class SchedulerService {
  static getScheduledUpdates(): ScheduledUpdate[] {
    const stored = localStorage.getItem('scheduled_updates');
    return stored ? JSON.parse(stored) : [];
  }

  static addScheduledUpdate(update: Omit<ScheduledUpdate, 'id' | 'nextUpdate'>): ScheduledUpdate {
    const newUpdate: ScheduledUpdate = {
      ...update,
      id: Date.now().toString(),
      nextUpdate: this.calculateNextUpdate(update.time, update.frequency)
    };

    const updates = this.getScheduledUpdates();
    updates.push(newUpdate);
    localStorage.setItem('scheduled_updates', JSON.stringify(updates));

    return newUpdate;
  }

  static async executeScheduledUpdate(update: ScheduledUpdate): Promise<void> {
    try {
      const weatherData = await WeatherService.getCurrentWeather(update.location);
      const message = WeatherService.formatWeatherMessage(weatherData, 'Good morning');
      
      // Show notification
      await NotificationService.showNotification(
        `Weather Update - ${update.location}`,
        {
          body: message,
          tag: `weather-${update.id}`,
          requireInteraction: false,
          icon: '🌤️'
        }
      );

      // Update next execution time
      this.updateScheduledUpdate(update.id, {
        nextUpdate: this.calculateNextUpdate(update.time, update.frequency)
      });
      
      console.log(`Scheduled update executed for ${update.location}`);
    } catch (error) {
      console.error('Failed to execute scheduled update:', error);
    }
  }

  static startScheduler(): void {
    // Check for due updates every minute
    setInterval(() => {
      const updates = this.getScheduledUpdates();
      const now = Date.now();
      
      updates.forEach(update => {
        if (update.isActive && update.nextUpdate <= now) {
          this.executeScheduledUpdate(update);
        }
      });
    }, 60000); // Check every minute
  }

  static updateScheduledUpdate(id: string, updates: Partial<ScheduledUpdate>): void {
    const scheduledUpdates = this.getScheduledUpdates();
    const index = scheduledUpdates.findIndex(update => update.id === id);
    
    if (index !== -1) {
      scheduledUpdates[index] = { ...scheduledUpdates[index], ...updates };
      if (updates.time || updates.frequency) {
        scheduledUpdates[index].nextUpdate = this.calculateNextUpdate(
          scheduledUpdates[index].time,
          scheduledUpdates[index].frequency
        );
      }
      localStorage.setItem('scheduled_updates', JSON.stringify(scheduledUpdates));
    }
  }

  static deleteScheduledUpdate(id: string): void {
    const updates = this.getScheduledUpdates().filter(update => update.id !== id);
    localStorage.setItem('scheduled_updates', JSON.stringify(updates));
  }

  private static calculateNextUpdate(time: string, frequency: 'daily' | 'weekly'): number {
    const [hours, minutes] = time.split(':').map(Number);
    const now = new Date();
    const nextUpdate = new Date();
    
    nextUpdate.setHours(hours, minutes, 0, 0);
    
    // If the time has already passed today, schedule for tomorrow/next week
    if (nextUpdate <= now) {
      if (frequency === 'daily') {
        nextUpdate.setDate(nextUpdate.getDate() + 1);
      } else {
        nextUpdate.setDate(nextUpdate.getDate() + 7);
      }
    }
    
    return nextUpdate.getTime();
  }
}