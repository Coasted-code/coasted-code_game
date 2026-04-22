#!/usr/bin/env python3
"""
Check actual database schema to fix student signup
"""

import os
import json
from dotenv import load_dotenv
from supabase import create_client, Client

# Load environment
load_dotenv()
supabase_url = os.getenv('SUPABASE_URL')
supabase_key = os.getenv('SUPABASE_ANON_KEY')
supabase: Client = create_client(supabase_url, supabase_key)

print("🔍 Checking actual database schema...\n")

# Check students table structure
print("📋 Students table structure:")
try:
    # Try to get one row to see what columns exist
    response = supabase.table('students').select('*').limit(1).execute()
    if response.data:
        print("   Columns found:", list(response.data[0].keys()))
        print("   Sample student:", json.dumps(response.data[0], indent=2, default=str))
    else:
        print("   No students found, but table exists")
except Exception as e:
    print(f"   Error: {e}")

# Check if we can insert a test student
print("\n🧪 Testing student signup...")
try:
    test_email = f"test_{int(os.urandom(4).hex(), 16)}@example.com"
    test_student = {
        'email': test_email,
        'created_at': None  # Let Supabase handle this
    }

    response = supabase.table('students').insert(test_student).execute()
    print("✅ Successfully created test student!")
    print(f"   Student ID: {response.data[0].get('id')}")
    print(f"   Email: {response.data[0].get('email')}")

    # Clean up test student
    supabase.table('students').delete().eq('email', test_email).execute()
    print("   ✅ Test student cleaned up")

except Exception as e:
    print(f"❌ Student creation failed: {e}")

print("\n💡 Use this info to fix the Flutter app's student signup!")
