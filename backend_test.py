import requests
import sys
import json
from datetime import datetime
import time

class EmoCareAPITester:
    def __init__(self, base_url="https://sentiment-friend.preview.emergentagent.com"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.session_id = None
        self.test_user_id = None
        self.test_user2_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)

            print(f"Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"Response preview: {str(response_data)[:200]}...")
                    return True, response_data
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"Error response: {error_data}")
                except:
                    print(f"Error text: {response.text}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_create_user(self, username, name=None):
        """Test creating a new user"""
        data = {"username": username}
        if name:
            data["name"] = name
            
        success, response = self.run_test(
            f"Create User: {username}",
            "POST",
            "api/users",
            200,
            data=data
        )
        
        if success:
            required_fields = ['id', 'username', 'created_at']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False, None
            
            print(f"Created user ID: {response['id']}")
            return True, response['id']
        return False, None

    def test_get_user(self, username):
        """Test getting user by username"""
        success, response = self.run_test(
            f"Get User: {username}",
            "GET",
            f"api/users/{username}",
            200
        )
        
        if success:
            print(f"Retrieved user: {response.get('name', response.get('username'))}")
            return True, response
        return False, None

    def test_chat_message(self, message, user_id, expected_sentiment=None):
        """Test sending a chat message with user context"""
        success, response = self.run_test(
            f"Chat Message: '{message[:30]}...'",
            "POST",
            "api/chat",
            200,
            data={"message": message, "user_id": user_id, "session_id": self.session_id}
        )
        
        if success:
            # Store session_id for future requests
            if not self.session_id:
                self.session_id = response.get('session_id')
                print(f"Session ID: {self.session_id}")
            
            # Verify response structure
            required_fields = ['response', 'session_id', 'sentiment', 'sentiment_score', 'emotion']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            print(f"AI Response: {response['response'][:100]}...")
            print(f"Sentiment: {response['sentiment']} (score: {response['sentiment_score']:.2f})")
            print(f"Emotion: {response['emotion']}")
            
            # Check expected sentiment if provided
            if expected_sentiment and response['sentiment'] != expected_sentiment:
                print(f"⚠️  Expected sentiment '{expected_sentiment}', got '{response['sentiment']}'")
            
            return True, response
        return False, None

    def test_chat_history(self, user_id):
        """Test retrieving chat history for a user"""
        success, response = self.run_test(
            "Chat History",
            "GET",
            f"api/chat/history/{user_id}",
            200
        )
        
        if success:
            messages = response.get('messages', [])
            print(f"Found {len(messages)} messages in history")
            return True, messages
        return False, []

    def test_mood_entry(self, user_id, mood, intensity, notes=None):
        """Test creating a mood journal entry"""
        data = {
            "user_id": user_id,
            "mood": mood,
            "intensity": intensity
        }
        if notes:
            data["notes"] = notes
            
        success, response = self.run_test(
            f"Mood Entry: {mood} (intensity: {intensity})",
            "POST",
            "api/mood-journal",
            200,
            data=data
        )
        
        if success:
            # Verify response structure
            required_fields = ['id', 'user_id', 'mood', 'intensity', 'timestamp']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            print(f"Created mood entry ID: {response['id']}")
            return True
        return False

    def test_get_mood_journal(self, user_id):
        """Test retrieving mood journal entries for a user"""
        success, response = self.run_test(
            "Get Mood Journal",
            "GET",
            f"api/mood-journal/{user_id}",
            200
        )
        
        if success:
            entries = response.get('entries', [])
            print(f"Found {len(entries)} mood journal entries")
            return True, entries
        return False, []

    def test_mood_insights(self, user_id, days=30):
        """Test getting mood insights for a user"""
        success, response = self.run_test(
            f"Mood Insights ({days} days)",
            "GET",
            f"api/mood-insights/{user_id}?days={days}",
            200
        )
        
        if success:
            required_fields = ['most_common_mood', 'average_intensity', 'mood_distribution', 'total_entries', 'trend', 'patterns']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            print(f"Most common mood: {response['most_common_mood']}")
            print(f"Average intensity: {response['average_intensity']}")
            print(f"Total entries: {response['total_entries']}")
            print(f"Trend: {response['trend']}")
            print(f"Patterns: {response['patterns']}")
            return True, response
        return False, None

def main():
    print("🚀 Starting EmoCare API Testing...")
    print("=" * 50)
    
    tester = EmoCareAPITester()
    
    # Test 1: Chat with stressed message (should be negative sentiment)
    print("\n📝 Testing Chat Functionality...")
    if not tester.test_chat_message("I'm feeling stressed about work today", "negative"):
        print("❌ Stressed message test failed")
        return 1
    
    # Wait a bit for AI processing
    time.sleep(2)
    
    # Test 2: Chat with happy message (should be positive sentiment)
    if not tester.test_chat_message("I'm so happy and excited about my new project!", "positive"):
        print("❌ Happy message test failed")
        return 1
    
    # Wait a bit for AI processing
    time.sleep(2)
    
    # Test 3: Get chat history
    if not tester.test_chat_history():
        print("❌ Chat history test failed")
        return 1
    
    # Test 4: Create mood journal entries
    print("\n📊 Testing Mood Journal Functionality...")
    moods_to_test = [
        ("happy", 5, "Had a great day at work!"),
        ("stressed", 3, "Lots of deadlines coming up"),
        ("calm", 4, None),  # Test without notes
        ("anxious", 2, "Worried about the presentation tomorrow")
    ]
    
    for mood, intensity, notes in moods_to_test:
        if not tester.test_mood_entry(mood, intensity, notes):
            print(f"❌ Mood entry test failed for {mood}")
            return 1
    
    # Test 5: Get mood journal entries
    if not tester.test_get_mood_journal():
        print("❌ Get mood journal test failed")
        return 1
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend API tests passed!")
        return 0
    else:
        print("❌ Some backend API tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())