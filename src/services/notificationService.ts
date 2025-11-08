export class NotificationService {
  static async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('This browser does not support notifications');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      console.warn('Notification permission was previously denied');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        console.log('Notification permission granted');
      } else {
        console.log('Notification permission denied by user');
      }
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  static hasPermission(): boolean {
    return 'Notification' in window && Notification.permission === 'granted';
  }

  static async showNotification(title: string, options?: NotificationOptions): Promise<void> {
    if (!this.hasPermission()) {
      console.warn('Notification permission not granted');
      return;
    }

    try {
      const notification = new Notification(title, {
        icon: '/weather-icon.png',
        badge: '/weather-badge.png',
        requireInteraction: false,
        silent: false,
        ...options
      });
      
      // Auto-close notification after 5 seconds if not interacted with
      setTimeout(() => {
        notification.close();
      }, 5000);
      
    } catch (error) {
      console.error('Error showing notification:', error);
    }
  }

  static async scheduleNotification(title: string, body: string, delay: number): Promise<void> {
    if (!this.hasPermission()) {
      console.warn('Notification permission not granted');
      return;
    }

    setTimeout(() => {
      this.showNotification(title, {
        body,
        tag: 'weather-update',
        requireInteraction: false,
        silent: false
      });
    }, delay);
  }
}