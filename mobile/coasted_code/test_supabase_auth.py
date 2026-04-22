#!/usr/bin/env python3
"""
Test Supabase Auth signup to see if it works
"""

import os
import random
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment
load_dotenv()
supabase_url = os.getenv('SUPABASE_URL')
supabase_key = os.getenv('SUPABASE_ANON_KEY')
supabase: Client = create_client(supabase_url, supabase_key)

print("🧪 Testing Supabase Auth Signup...\n")

# Generate random test user
random_num = random.randint(1000, 9999)
test_email = f"test_student_{random_num}@example.com"
test_password = "TestPassword123!"

print(f"📧 Test Email: {test_email}")
print(f"🔑 Password: {test_password}")

try:
    # Try Supabase Auth signup
    response = supabase.auth.sign_up({
        'email': test_email,
        'password': test_password,
        'options': {
            'data': {
                'display_name': f'Test Student {random_num}'
            }
        }
    })

    print("\n✅ Signup successful!")
    print(f"   User ID: {response.user.id if response.user else 'N/A'}")
    print(f"   Email: {response.user.email if response.user else 'N/A'}")
    print(f"   Created at: {response.user.created_at if response.user else 'N/A'}")

    # Check user metadata
    if response.user:
        print(f"\n📋 User Metadata:")
        print(f"   Display name: {response.user.user_metadata.get('display_name', 'N/A')}")

    # Check if session was created
    if response.session:
        print(f"\n🔐 Session created:")
        print(f"   Access token: {response.session.access_token[:20]}...")
    else:
        print(f"\n⚠️  No session created (email confirmation might be required)")

except Exception as e:
    print(f"\n❌ Signup failed: {e}")
    print(f"\n💡 This means Supabase Auth signup is not working")
    print(f"   Possible issues:")
    print(f"   1. Email signup is disabled in Supabase")
    print(f"   2. RLS policies are blocking signup")
    print(f"   3. Email confirmation is required but not configured")
