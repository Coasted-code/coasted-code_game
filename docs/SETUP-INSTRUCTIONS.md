# Database Setup Instructions for Coasted Code

## Quick Setup (Minimum Required)

### Step 1: Create Instructor Schedule Table
**File:** `create-instructor-schedule-table.sql`

This is the **ONLY file you need** to fix the current error. It includes:
- ✅ Instructors table (if it doesn't exist)
- ✅ Age group enum
- ✅ Instructor schedule table (the missing one causing your error)
- ✅ All indexes and RLS policies

**How to run:**
1. Open Supabase Dashboard → SQL Editor
2. Copy entire contents of `create-instructor-schedule-table.sql`
3. Paste and click "Run"
4. ✅ Done! Your schedule feature will work now.

---

## Complete Setup (All Features)

If you want to set up all features (schedule + messaging + assignments), run these in order:

### 1. Instructor Schedule (Required)
**File:** `create-instructor-schedule-table.sql`
- Creates instructor schedule table
- Fixes your current error

### 2. Messages & Assignments (Optional)
**File:** `create-messages-table.sql`
- Creates messages table for student-instructor chat
- Creates assignment submissions table
- Only needed if you're using messaging/assignments features

---

## Troubleshooting

**If you get "table already exists" errors:**
- That's fine! The `CREATE TABLE IF NOT EXISTS` statements will skip existing tables.

**If you get "enum already exists" errors:**
- That's also fine! The script handles this automatically.

**After running the SQL:**
- Try creating a schedule again - it should work now!

---

## Summary

**For your current error:** Just run `create-instructor-schedule-table.sql` ✅

