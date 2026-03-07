# Payment Renewal System Documentation

## Overview

The Payment Renewal System allows parents to manage monthly subscription renewals for their children based on age groups. The system integrates with Paystack for payment processing and provides a robust, easy-to-use interface for parents.

## Features

- **Age-Based Pricing**: Different monthly fees based on child's age group (6-9, 10-13, 14-17)
- **Automatic Renewals**: Subscriptions automatically renew monthly
- **Parent Dashboard**: Easy-to-use interface for managing all children's subscriptions
- **Payment Tracking**: Complete payment history and upcoming renewal alerts
- **Flexible Management**: Enable/disable auto-renew or cancel subscriptions anytime

## Age-Based Pricing

| Age Group | Monthly Fee (GHS) |
|-----------|-------------------|
| 6-9       | 650.00            |
| 10-13     | 750.00            |
| 14-17     | 800.00            |

## Database Schema

### New Tables

#### `renewal_pricing`
Stores age-based pricing information:
- `age_group`: Age group (6-9, 10-13, 14-17)
- `monthly_amount`: Monthly fee in pesewas
- `plan_code`: Paystack plan code
- `is_active`: Whether pricing is currently active

#### Updated Tables

#### `subscriptions`
Added fields:
- `student_id`: Reference to the student
- `age_group`: Student's age group
- `monthly_amount`: Monthly renewal amount
- `auto_renew`: Whether subscription auto-renews
- `last_payment_date`: Date of last successful payment
- `payment_history`: JSON array of payment records

#### `enrollments`
Added fields:
- `subscription_id`: Reference to subscription
- `renewal_status`: Status of renewal (active, expired, cancelled, pending_renewal)
- `next_renewal_date`: Next scheduled renewal date
- `last_renewal_date`: Date of last renewal

## API Endpoints

### GET `/api/renewals/pricing`
Get all renewal pricing by age group.

**Response:**
```json
{
  "success": true,
  "pricing": [
    {
      "id": "...",
      "age_group": "6-9",
      "monthly_amount": 65000,
      "currency": "GHS",
      "plan_code": "...",
      "description": "...",
      "is_active": true
    }
  ]
}
```

### GET `/api/renewals/subscriptions`
Get all subscriptions for the current parent's children.

**Response:**
```json
{
  "success": true,
  "subscriptions": [
    {
      "id": "...",
      "subscription_code": "...",
      "student_id": "...",
      "student_name": "...",
      "age_group": "6-9",
      "monthly_amount": 65000,
      "status": "active",
      "auto_renew": true,
      "next_billing_date": "2024-02-01T00:00:00Z"
    }
  ]
}
```

### POST `/api/renewals/subscriptions`
Create a new renewal subscription.

**Request:**
```json
{
  "student_id": "...",
  "age_group": "6-9",
  "parent_email": "parent@example.com",
  "auto_renew": true
}
```

**Response:**
```json
{
  "success": true,
  "subscription_code": "...",
  "authorization_url": "https://paystack.com/..." // Optional, if payment authorization needed
}
```

### PATCH `/api/renewals/subscriptions/[subscriptionCode]`
Update subscription settings (e.g., auto-renew).

**Request:**
```json
{
  "auto_renew": false
}
```

### DELETE `/api/renewals/subscriptions/[subscriptionCode]`
Cancel a subscription.

### GET `/api/renewals/upcoming`
Get upcoming renewals (next 7 days) for parent's children.

## User Interface

### Renewals Dashboard (`/guardian/renewals`)

The renewals dashboard provides:
- **Overview Stats**: Active subscriptions, upcoming renewals, total monthly cost
- **Active Subscriptions**: List of all active subscriptions with status cards
- **Upcoming Renewals**: Alert section for renewals due in next 7 days
- **Create Subscription**: Form to create new subscriptions for children
- **Manage Subscriptions**: Toggle auto-renew, cancel subscriptions

### Components

#### `RenewalStatusCard`
Displays subscription status for a single student:
- Student information
- Age group and pricing
- Next billing date
- Auto-renew toggle
- Cancel subscription button

#### `CreateRenewalForm`
Form for creating new subscriptions:
- Student selection
- Age-based pricing display
- Parent email input
- Paystack payment integration

## Paystack Integration

### Webhook Events

The system handles the following Paystack webhook events:

1. **`subscription.create`**: When a subscription is first created
2. **`invoice.payment_success`**: When a monthly renewal payment succeeds
3. **`invoice.payment_failed`**: When a renewal payment fails
4. **`subscription.disable`**: When a subscription is cancelled

### Payment Flow

1. Parent creates subscription via dashboard
2. System creates Paystack subscription plan (if not exists)
3. Parent authorizes payment via Paystack
4. Paystack sends webhook on successful payment
5. System updates subscription status and payment history
6. Monthly renewals happen automatically via Paystack
7. Webhooks update system on each renewal

## Setup Instructions

### 1. Run Database Migration

Execute the migration file:
```sql
-- Run: supabase/migrations/002_renewal_subscriptions.sql
```

### 2. Configure Environment Variables

Ensure these are set:
```env
PAYSTACK_SECRET_KEY=your_paystack_secret_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 3. Set Up Paystack Webhook

Configure Paystack webhook URL:
```
https://your-domain.com/api/paystack/webhook
```

Subscribe to events:
- `subscription.create`
- `invoice.payment_success`
- `invoice.payment_failed`
- `subscription.disable`

### 4. Access Renewals Dashboard

Navigate to `/guardian/renewals` in the application.

## Usage Guide

### For Parents

1. **View Subscriptions**
   - Go to `/guardian/renewals`
   - See all active subscriptions for your children

2. **Create Subscription**
   - Click "New Subscription"
   - Select a child
   - Confirm pricing (based on age group)
   - Complete payment via Paystack

3. **Manage Subscriptions**
   - Toggle auto-renew on/off
   - View next billing date
   - Cancel subscription if needed

4. **Monitor Renewals**
   - Check "Upcoming Renewals" section
   - Receive alerts for renewals due in next 7 days

## Security

- All API endpoints require authentication
- Parents can only manage subscriptions for their own children
- Payment webhooks are verified using Paystack signature
- Database uses Row Level Security (RLS) policies

## Error Handling

The system handles:
- Payment failures gracefully
- Subscription cancellation
- Expired subscriptions
- Missing payment authorizations
- Network errors

## Future Enhancements

Potential improvements:
- Email notifications for upcoming renewals
- Payment retry mechanisms
- Subscription upgrade/downgrade
- Family discounts for multiple children
- Annual subscription options
- Payment method management

