-- Add reset token columns to instructors table
ALTER TABLE instructors 
ADD COLUMN IF NOT EXISTS reset_token VARCHAR,
ADD COLUMN IF NOT EXISTS reset_token_expires_at TIMESTAMPTZ;

-- Add index for faster lookups
CREATE INDEX IF NOT EXISTS idx_instructors_reset_token ON instructors(reset_token);
