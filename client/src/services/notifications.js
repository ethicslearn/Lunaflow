/**
 * LunaFlow Notification Service
 * Architecture prepared for future implementation.
 * Will integrate with Capacitor Local Notifications for Android.
 */

class NotificationService {
  constructor() {
    this.isSupported = 'Notification' in window;
    this.permission = this.isSupported ? Notification.permission : 'denied';
  }

  async requestPermission() {
    if (!this.isSupported) return false;
    const result = await Notification.requestPermission();
    this.permission = result;
    return result === 'granted';
  }

  /**
   * Schedule a period reminder
   * @param {Date} predictedDate - Predicted next period start
   * @param {number} daysBefore - Days before period to send reminder (default: 2)
   */
  schedulePeriodReminder(predictedDate, daysBefore = 2) {
    const reminderDate = new Date(predictedDate);
    reminderDate.setDate(reminderDate.getDate() - daysBefore);
    
    return {
      type: 'period_reminder',
      scheduledFor: reminderDate,
      message: `Your period may be starting in ${daysBefore} days. Stay prepared! 🩸`,
      title: 'LunaFlow — Period Reminder',
    };
  }

  /**
   * Schedule a daily mood check-in
   * @param {number} hour - Hour to send reminder (24h format)
   * @param {number} minute - Minute to send reminder
   */
  scheduleMoodReminder(hour = 20, minute = 0) {
    return {
      type: 'mood_reminder',
      frequency: 'daily',
      time: { hour, minute },
      message: "How are you feeling today? Log your mood in LunaFlow 😊",
      title: 'LunaFlow — Daily Check-in',
    };
  }

  /**
   * Schedule a wellness reminder
   * @param {string} message - Custom reminder message
   */
  scheduleWellnessReminder(message) {
    return {
      type: 'wellness_reminder',
      message,
      title: 'LunaFlow — Wellness Reminder',
    };
  }

  // Future: Capacitor integration
  // async scheduleCapacitorNotification(notification) {
  //   const { LocalNotifications } = await import('@capacitor/local-notifications');
  //   await LocalNotifications.schedule({ notifications: [notification] });
  // }
}

export const notificationService = new NotificationService();
export default NotificationService;
