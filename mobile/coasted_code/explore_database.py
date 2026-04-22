#!/usr/bin/env python3
"""
Comprehensive database schema exploration for Supabase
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

print("🔍 Comprehensive Database Schema Exploration\n")
print("=" * 60)

# List of known table names to check
known_tables = [
    # Core tables
    'profiles', 'users',
    
    # Student/Instructor specific
    'students', 'instructors', 
    
    # Game tables
    'tow_games', 'tow_teams', 'tow_players', 'tow_questions',
    'game_sessions', 'session_players', 'quiz_questions',
    
    # Course/Student portal tables (what we need to find)
    'courses', 'enrollments', 'assignments', 'student_progress', 
    'schedules', 'lessons', 'modules'
]

def explore_table(table_name):
    print(f"\n📋 Exploring table: {table_name}")
    try:
        # Try to get one row to see structure
        response = supabase.table(table_name).select('*').limit(1).execute()
        
        if response.data:
            columns = list(response.data[0].keys())
            print(f"   ✅ Table exists with {len(columns)} columns:")
            for col in columns:
                print(f"      - {col}")
            
            # Show sample data
            sample = response.data[0]
            print(f"   📄 Sample record:")
            for key, value in sample.items():
                # Truncate long values
                display_value = str(value)
                if len(display_value) > 50:
                    display_value = display_value[:47] + "..."
                print(f"      {key}: {display_value}")
            
            return True, columns, sample
        else:
            print(f"   ⚠️  Table exists but empty")
            return True, [], {}
            
    except Exception as e:
        if "does not exist" in str(e).lower():
            print(f"   ❌ Table does not exist")
            return False, [], {}
        else:
            print(f"   ⚠️  Error accessing table: {e}")
            return False, [], {}

# Explore known tables
existing_tables = {}
for table in known_tables:
    exists, columns, sample = explore_table(table)
    if exists:
        existing_tables[table] = {
            'columns': columns,
            'sample': sample
        }

# Also try to discover additional tables by checking RLS policies
print(f"\n🔐 Checking for RLS policies...")
try:
    # This might not work with anon key, but let's try
    policies_response = supabase.from('rls_policies').select('*').limit(5).execute()
    if policies_response.data:
        print(f"   Found RLS policies:")
        for policy in policies_response.data[:3]:  # Show first 3
            print(f"      - {policy.get('name', 'Unknown')}: {policy.get('definition', 'No definition')}")
except:
    print(f"   Could not access RLS policies table (requires auth)")

# Try to find auth related tables
print(f"\n🔐 Checking auth-related tables...")
auth_tables = ['auth.users', 'auth.identities', 'auth.sessions']
for table in auth_tables:
    exists, _, _ = explore_table(table)
    if exists:
        print(f"   ✅ Found auth table: {table}")

# Summary
print(f"\n" + "=" * 60)
print("📊 SUMMARY OF DATABASE STRUCTURE")
print("=" * 60)

print(f"\n✅ EXISTING TABLES:")
for table, info in existing_tables.items():
    columns_count = len(info['columns'])
    print(f"   • {table} ({columns_count} columns)")

print(f"\n❌ MISSING STUDENT PORTAL TABLES:")
portal_tables = ['courses', 'enrollments', 'assignments', 'student_progress', 'schedules', 'lessons', 'modules']
for table in portal_tables:
    if table not in existing_tables:
        print(f"   • {table} - NOT FOUND")

print(f"\n🎯 RECOMMENDED ACTIONS:")
print(f"   1. If student tables are missing, they need to be created")
print(f"   2. Check if student signup is blocked by RLS policies")
print(f"   3. The current app seems focused on games, not course management")
print(f"   4. Student portal screens may need a different database schema")

print(f"\n💡 CURRENT DATABASE FOCUS:")
print(f"   • Authentication (users, profiles)")
print(f"   • Game management (tug of code, quizzes, relay)")
print(f"   • Real-time game sessions")
print(f"   • No course/assignment/schedule structure found")
