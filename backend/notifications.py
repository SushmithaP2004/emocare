from datetime import datetime, timezone, timedelta
from typing import Dict, List
import json

class NotificationScheduler:
    """
    Simple in-memory notification scheduler
    In production, use Celery + Redis or a proper job queue
    """
    
    def __init__(self):
        self.scheduled_notifications = {}
    
    def schedule_daily_reminder(self, user_id: str, preferred_time: str = "20:00"):
        """
        Schedule daily check-in reminder for a user
        preferred_time format: "HH:MM" (24-hour)
        """
        self.scheduled_notifications[user_id] = {
            'type': 'daily_checkin',
            'time': preferred_time,
            'enabled': True,
            'last_sent': None
        }
        return True
    
    def disable_notifications(self, user_id: str):
        """Disable notifications for a user"""
        if user_id in self.scheduled_notifications:
            self.scheduled_notifications[user_id]['enabled'] = False
        return True
    
    def enable_notifications(self, user_id: str):
        """Enable notifications for a user"""
        if user_id in self.scheduled_notifications:
            self.scheduled_notifications[user_id]['enabled'] = True
        return True
    
    def get_user_notification_settings(self, user_id: str):
        """Get notification settings for a user"""
        return self.scheduled_notifications.get(user_id, None)
    
    def should_send_notification(self, user_id: str) -> bool:
        """
        Check if notification should be sent to user
        In production, this would be handled by a background worker
        """
        if user_id not in self.scheduled_notifications:
            return False
        
        settings = self.scheduled_notifications[user_id]
        if not settings['enabled']:
            return False
        
        # Check if notification was already sent today
        last_sent = settings.get('last_sent')
        if last_sent:
            last_sent_date = datetime.fromisoformat(last_sent).date()
            if last_sent_date == datetime.now(timezone.utc).date():
                return False
        
        # Check if current time matches preferred time
        current_time = datetime.now(timezone.utc).strftime("%H:%M")
        preferred_time = settings['time']
        
        # Simple time matching (in production, use proper scheduling)
        return current_time == preferred_time
    
    def mark_notification_sent(self, user_id: str):
        """Mark that notification was sent to user"""
        if user_id in self.scheduled_notifications:
            self.scheduled_notifications[user_id]['last_sent'] = datetime.now(timezone.utc).isoformat()

# Global notification scheduler instance
notification_scheduler = NotificationScheduler()

# Notification messages
NOTIFICATION_MESSAGES = {
    'daily_checkin': {
        'title': 'Daily Mental Health Check-in',
        'body': 'Take a moment to reflect on your day. How are you feeling?',
        'icon': '🧠',
        'action_url': '/mental-health'
    },
    'mood_reminder': {
        'title': 'Log Your Mood',
        'body': 'Track your emotional journey. Log your mood for today.',
        'icon': '😊',
        'action_url': '/mood-journal'
    },
    'wellness_tip': {
        'title': 'Wellness Tip',
        'body': 'Remember to take deep breaths and practice self-care today.',
        'icon': '🌱',
        'action_url': '/chat'
    }
}

def get_notification_message(notification_type: str) -> Dict:
    """Get notification message template"""
    return NOTIFICATION_MESSAGES.get(notification_type, NOTIFICATION_MESSAGES['daily_checkin'])
