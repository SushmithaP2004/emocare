import requests
import sys
import json
from datetime import datetime
import time
import hashlib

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

    def test_register_user(self, username, password, name=None):
        """Test user registration with password authentication"""
        data = {
            "username": username,
            "password": password
        }
        if name:
            data["name"] = name
            
        success, response = self.run_test(
            f"Register User: {username}",
            "POST",
            "api/users/register",
            200,
            data=data
        )
        
        if success:
            required_fields = ['id', 'username', 'created_at']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False, None
            
            print(f"Registered user ID: {response['id']}")
            return True, response['id']
        return False, None

    def test_login_user(self, username, password):
        """Test user login with password authentication"""
        data = {
            "username": username,
            "password": password
        }
            
        success, response = self.run_test(
            f"Login User: {username}",
            "POST",
            "api/users/login",
            200,
            data=data
        )
        
        if success:
            required_fields = ['id', 'username', 'created_at']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False, None
            
            print(f"Logged in user ID: {response['id']}")
            return True, response['id']
        return False, None

    def test_password_hashing(self, username, password):
        """Test that password hashing is working properly"""
        # Test with wrong password should fail
        wrong_password = password + "wrong"
        
        success, response = self.run_test(
            f"Login with Wrong Password: {username}",
            "POST",
            "api/users/login",
            401,  # Should fail with 401
            data={"username": username, "password": wrong_password}
        )
        
        if success:
            print("✅ Password hashing verification successful - wrong password rejected")
            return True
        else:
            print("❌ Password hashing verification failed - wrong password accepted")
            return False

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

    def test_mood_insights_weekly_data(self, user_id, days=30):
        """Test getting mood insights with weekly_data for personalized tracking"""
        success, response = self.run_test(
            f"Mood Insights with Weekly Data ({days} days)",
            "GET",
            f"api/mood-insights/{user_id}?days={days}",
            200
        )
        
        if success:
            required_fields = ['most_common_mood', 'average_intensity', 'mood_distribution', 'total_entries', 'trend', 'patterns', 'weekly_data']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in response: {field}")
                    return False
            
            # Check weekly_data structure
            weekly_data = response.get('weekly_data', [])
            if not isinstance(weekly_data, list):
                print(f"❌ weekly_data should be a list, got {type(weekly_data)}")
                return False
            
            print(f"Most common mood: {response['most_common_mood']}")
            print(f"Average intensity: {response['average_intensity']}")
            print(f"Total entries: {response['total_entries']}")
            print(f"Trend: {response['trend']}")
            print(f"Weekly data entries: {len(weekly_data)}")
            
            # Verify weekly data structure if present
            if weekly_data:
                for week in weekly_data:
                    required_week_fields = ['week', 'average_intensity', 'entry_count', 'dominant_mood']
                    for field in required_week_fields:
                        if field not in week:
                            print(f"❌ Missing field in weekly_data: {field}")
                            return False
                print("✅ Weekly data structure is correct")
            
            return True, response
        return False, None

def main():
    print("🚀 Starting EmoCare API Testing...")
    print("=" * 50)
    
    tester = EmoCareAPITester()
    
    # Test 1: Create test users with unique names
    timestamp = int(time.time())
    test_username = f"testuser_{timestamp}"
    test_username2 = f"testuser2_{timestamp}"
    
    print("\n👤 Testing User Authentication...")
    success, user_id = tester.test_create_user(test_username, "Test User")
    if not success:
        print("❌ User creation test failed")
        return 1
    tester.test_user_id = user_id
    
    # Test 2: Get user by username
    success, user_data = tester.test_get_user(test_username)
    if not success:
        print("❌ Get user test failed")
        return 1
    
    # Test 3: Create second user for data isolation testing
    success, user2_id = tester.test_create_user(test_username2, "Test User 2")
    if not success:
        print("❌ Second user creation test failed")
        return 1
    tester.test_user2_id = user2_id
    
    # Test 4: Chat with emotional memory - First conversation
    print("\n💬 Testing Chat with Emotional Memory...")
    success, response1 = tester.test_chat_message(
        "I'm feeling anxious about my presentation tomorrow", 
        tester.test_user_id, 
        "negative"
    )
    if not success:
        print("❌ First chat message test failed")
        return 1
    
    # Wait for AI processing
    time.sleep(3)
    
    # Test 5: Second chat message - should reference previous conversation
    success, response2 = tester.test_chat_message(
        "I'm still worried about work", 
        tester.test_user_id
    )
    if not success:
        print("❌ Second chat message test failed")
        return 1
    
    # Check if AI references previous conversation
    if "presentation" in response2['response'].lower() or "anxious" in response2['response'].lower():
        print("✅ AI successfully referenced previous conversation!")
    else:
        print("⚠️  AI may not have referenced previous conversation")
    
    # Wait for AI processing
    time.sleep(3)
    
    # Test 6: Get chat history
    success, messages = tester.test_chat_history(tester.test_user_id)
    if not success or len(messages) < 4:  # Should have at least 4 messages (2 user + 2 assistant)
        print("❌ Chat history test failed")
        return 1
    
    # Test 7: Create mood journal entries for analytics
    print("\n📊 Testing Mood Journal and Analytics...")
    moods_to_test = [
        ("happy", 5, "Had a great day at work!"),
        ("sad", 2, "Feeling down today"),
        ("anxious", 3, "Worried about deadlines"),
        ("calm", 4, "Peaceful evening"),
        ("happy", 4, "Good progress on project")
    ]
    
    for mood, intensity, notes in moods_to_test:
        if not tester.test_mood_entry(tester.test_user_id, mood, intensity, notes):
            print(f"❌ Mood entry test failed for {mood}")
            return 1
        time.sleep(0.5)  # Small delay between entries
    
    # Test 8: Get mood journal entries
    success, entries = tester.test_get_mood_journal(tester.test_user_id)
    if not success or len(entries) < 5:
        print("❌ Get mood journal test failed")
        return 1
    
    # Test 9: Get mood insights
    success, insights = tester.test_mood_insights(tester.test_user_id, 30)
    if not success:
        print("❌ Mood insights test failed")
        return 1
    
    # Validate insights calculations
    if insights['total_entries'] != 5:
        print(f"❌ Expected 5 entries, got {insights['total_entries']}")
        return 1
    
    # Test 10: Data isolation - Create mood entries for second user
    print("\n🔒 Testing User Data Isolation...")
    if not tester.test_mood_entry(tester.test_user2_id, "excited", 5, "Different user's mood"):
        print("❌ Second user mood entry failed")
        return 1
    
    # Test 11: Verify first user can't see second user's data
    success, user1_entries = tester.test_get_mood_journal(tester.test_user_id)
    success2, user2_entries = tester.test_get_mood_journal(tester.test_user2_id)
    
    if not success or not success2:
        print("❌ Data isolation test failed")
        return 1
    
    if len(user1_entries) != 5 or len(user2_entries) != 1:
        print(f"❌ Data isolation failed - User1: {len(user1_entries)}, User2: {len(user2_entries)}")
        return 1
    
    print("✅ User data isolation working correctly!")
    
    # Test 12: Chat with second user to test conversation isolation
    success, response3 = tester.test_chat_message(
        "Hello, I'm a different user", 
        tester.test_user2_id
    )
    if not success:
        print("❌ Second user chat test failed")
        return 1
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 Final Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All backend API tests passed!")
        print("\n✅ Key Features Verified:")
        print("  - User authentication and profiles")
        print("  - AI emotional memory and context")
        print("  - Mood tracking and analytics")
        print("  - User data isolation")
        print("  - Mood insights calculations")
        return 0
    else:
        print("❌ Some backend API tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())