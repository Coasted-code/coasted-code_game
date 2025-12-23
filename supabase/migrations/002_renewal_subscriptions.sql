-- Migration: Add renewal subscription support
-- This migration adds fields to support monthly renewal subscriptions based on age groups

-- Add renewal-specific fields to subscriptions table
ALTER TABLE subscriptions 
ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE,
ADD COLUMN IF NOT EXISTS age_group VARCHAR CHECK (age_group IN ('6-9', '10-13', '14-17')),
ADD COLUMN IF NOT EXISTS monthly_amount INTEGER,
ADD COLUMN IF NOT EXISTS currency VARCHAR DEFAULT 'GHS',
ADD COLUMN IF NOT EXISTS renewal_type VARCHAR DEFAULT 'monthly' CHECK (renewal_type IN ('monthly', 'yearly')),
ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT true,
ADD COLUMN IF NOT EXISTS last_payment_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS payment_history JSONB DEFAULT '[]';

-- Add renewal fields to enrollments table
ALTER TABLE enrollments
ADD COLUMN IF NOT EXISTS subscription_id VARCHAR,
ADD COLUMN IF NOT EXISTS renewal_status VARCHAR DEFAULT 'active' CHECK (renewal_status IN ('active', 'expired', 'cancelled', 'pending_renewal')),
ADD COLUMN IF NOT EXISTS next_renewal_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS last_renewal_date TIMESTAMPTZ;

-- Create renewal_pricing table for age-based pricing
CREATE TABLE IF NOT EXISTS renewal_pricing (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  age_group VARCHAR NOT NULL UNIQUE CHECK (age_group IN ('6-9', '10-13', '14-17')),
  monthly_amount INTEGER NOT NULL,
  currency VARCHAR DEFAULT 'GHS',
  plan_code VARCHAR, -- Paystack plan code
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default pricing for age groups (amounts in pesewas: 20000 = 200 GHS, 25000 = 250 GHS, 29900 = 299 GHS)
INSERT INTO renewal_pricing (age_group, monthly_amount, currency, description) VALUES
  ('6-9', 20000, 'GHS', 'Monthly renewal for ages 6-9 - GHS 200'),
  ('10-13', 25000, 'GHS', 'Monthly renewal for ages 10-13 - GHS 250'),
  ('14-17', 29900, 'GHS', 'Monthly renewal for ages 14-17 - GHS 299')
ON CONFLICT (age_group) DO UPDATE SET
  monthly_amount = EXCLUDED.monthly_amount,
  description = EXCLUDED.description;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_subscriptions_student_id ON subscriptions(student_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_age_group ON subscriptions(age_group);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_enrollments_renewal_status ON enrollments(renewal_status);
CREATE INDEX IF NOT EXISTS idx_enrollments_next_renewal_date ON enrollments(next_renewal_date);

-- Add trigger for updated_at on renewal_pricing
CREATE TRIGGER update_renewal_pricing_updated_at 
BEFORE UPDATE ON renewal_pricing 
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add RLS policies for renewal_pricing
ALTER TABLE renewal_pricing ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Renewal pricing is publicly readable" ON renewal_pricing
  FOR SELECT USING (true);

-- Update subscriptions RLS to allow parents to view their children's subscriptions
CREATE POLICY "Parents can view children subscriptions" ON subscriptions
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM guidance g
      WHERE g.student_id = subscriptions.student_id
      AND g.guardian_id = auth.uid()
    )
  );

-- Add comment for documentation
COMMENT ON TABLE renewal_pricing IS 'Stores age-based monthly renewal pricing for student subscriptions';
COMMENT ON COLUMN subscriptions.student_id IS 'Reference to the student user this subscription belongs to';
COMMENT ON COLUMN subscriptions.age_group IS 'Age group of the student (6-9, 10-13, 14-17)';
COMMENT ON COLUMN subscriptions.monthly_amount IS 'Monthly renewal amount in pesewas';
COMMENT ON COLUMN subscriptions.auto_renew IS 'Whether the subscription auto-renews monthly';

