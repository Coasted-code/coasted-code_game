# Google Analytics 4 Setup Guide for Coasted Code

## 🎯 Overview
This guide will help you set up Google Analytics 4 (GA4) for your Coasted Code application to track user behavior, conversions, and key metrics.

## 📋 Prerequisites
- Google account
- Access to Google Analytics
- Coasted Code application deployed

## 🚀 Step 1: Create Google Analytics 4 Property

### 1.1 Go to Google Analytics
1. Visit [Google Analytics](https://analytics.google.com/)
2. Sign in with your Google account
3. Click "Start measuring" or "Create Account"

### 1.2 Create Account
1. **Account Name**: `Coasted Code`
2. **Account Data Sharing Settings**: Choose your preferences
3. Click "Next"

### 1.3 Create Property
1. **Property Name**: `Coasted Code Website`
2. **Reporting Time Zone**: `Africa/Accra` (Ghana timezone)
3. **Currency**: `Ghanaian Cedi (GHS)`
4. Click "Next"

### 1.4 Business Information
1. **Industry Category**: `Education`
2. **Business Size**: Choose appropriate size
3. **How you plan to use Google Analytics**: Select relevant options
4. Click "Create"

### 1.5 Data Stream
1. **Platform**: `Web`
2. **Website URL**: `https://coastedcode.com` (or your domain)
3. **Stream Name**: `Coasted Code Website`
4. Click "Create Stream"

## 🔑 Step 2: Get Your Measurement ID

### 2.1 Copy Measurement ID
1. After creating the data stream, you'll see a **Measurement ID**
2. It will look like: `G-XXXXXXXXXX`
3. **Copy this ID** - you'll need it for the next step

## ⚙️ Step 3: Configure Environment Variables

### 3.1 Add to .env.local
Add the following line to your `.env.local` file:

```bash
# Google Analytics 4 Measurement ID
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

**Replace `G-XXXXXXXXXX` with your actual Measurement ID**

### 3.2 Example .env.local
```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# JWT Secret for Admin Authentication
JWT_SECRET=your_jwt_secret_here

# Gemini AI API Key
GEMINI_API_KEY=your_gemini_api_key_here

# Google Analytics 4 Measurement ID
NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX

# Paystack Configuration (if using)
NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY=your_paystack_public_key_here
PAYSTACK_SECRET_KEY=your_paystack_secret_key_here
```

## 🎯 Step 4: Configure Goals and Conversions

### 4.1 Set Up Conversion Events
In Google Analytics, go to **Admin > Events** and mark these as conversions:

1. **enrollment** - When a student enrolls in a course
2. **contact_form** - When someone submits a contact form
3. **admin_login** - When admin logs in
4. **student_login** - When student logs in
5. **chatbot_interaction** - When someone uses the chatbot

### 4.2 Create Custom Audiences
1. Go to **Admin > Audiences**
2. Create audiences for:
   - **Prospective Students**: Users who viewed courses but didn't enroll
   - **Active Students**: Users who logged in within 30 days
   - **High-Value Prospects**: Users who viewed multiple courses

## 📊 Step 5: Set Up Enhanced Ecommerce (Optional)

### 5.1 Configure Ecommerce
If you plan to track course sales:
1. Go to **Admin > Data Streams > Your Stream > Enhanced Measurement**
2. Enable **Enhanced Ecommerce**
3. Configure purchase events for course enrollments

## 🔍 Step 6: Verify Installation

### 6.1 Test Real-Time Data
1. Deploy your application with the GA4 configuration
2. Visit your website
3. Go to **Reports > Realtime** in Google Analytics
4. You should see your visit in real-time

### 6.2 Test Events
1. Try enrolling in a course
2. Use the chatbot
3. Log in as admin/student
4. Check **Reports > Realtime > Event count by Event name**

## 📈 Step 7: Set Up Custom Reports

### 7.1 Create Custom Dashboard
1. Go to **Library > Create Dashboard**
2. Add widgets for:
   - **Enrollment Conversions**
   - **Course Page Views**
   - **User Engagement**
   - **Geographic Data (Ghana focus)**

### 7.2 Set Up Goals
1. Go to **Admin > Goals**
2. Create goals for:
   - **Course Enrollment**: Event = enrollment
   - **Contact Form Submission**: Event = contact_form
   - **Student Login**: Event = student_login

## 🎯 Step 8: Advanced Configuration

### 8.1 Custom Dimensions
Set up custom dimensions for:
- **Student Age Group**: 6-9, 10-13, 14-17
- **Course Category**: AI, Coding, Robotics, STEM
- **User Type**: Student, Parent, Admin

### 8.2 Custom Metrics
Track:
- **Enrollment Rate**: Enrollments / Course Views
- **Student Retention**: Active Students / Total Students
- **Course Completion Rate**: Completed Courses / Enrolled Courses

## 📱 Step 9: Mobile App Tracking (Future)

If you plan to create a mobile app:
1. Create a new data stream for **iOS** or **Android**
2. Use Firebase Analytics (integrated with GA4)
3. Set up cross-platform tracking

## 🔒 Step 10: Privacy and Compliance

### 10.1 GDPR Compliance
1. Add cookie consent banner
2. Allow users to opt-out of tracking
3. Update privacy policy

### 10.2 Data Retention
1. Go to **Admin > Data Settings > Data Retention**
2. Set retention period (recommended: 14 months)
3. Enable data deletion on user request

## 📊 Key Metrics to Monitor

### 10.1 Business Metrics
- **Enrollment Conversion Rate**: % of visitors who enroll
- **Course Popularity**: Most viewed courses
- **Geographic Reach**: Students from different regions in Ghana
- **User Engagement**: Time spent on site, pages per session

### 10.2 Technical Metrics
- **Page Load Speed**: Core Web Vitals
- **Mobile vs Desktop**: Device usage patterns
- **Browser Compatibility**: Most used browsers
- **Error Tracking**: 404s, failed enrollments

## 🚨 Troubleshooting

### Common Issues

1. **No Data Appearing**
   - Check if `NEXT_PUBLIC_GA_MEASUREMENT_ID` is set correctly
   - Verify the Measurement ID format (G-XXXXXXXXXX)
   - Check browser console for errors

2. **Events Not Tracking**
   - Ensure the GoogleAnalytics component is loaded
   - Check if tracking functions are called correctly
   - Verify in GA4 Real-time reports

3. **Duplicate Data**
   - Check if GA4 is loaded multiple times
   - Verify environment variables are not duplicated

## 📞 Support

If you need help with Google Analytics setup:
1. Check [Google Analytics Help Center](https://support.google.com/analytics/)
2. Review the [GA4 Setup Guide](https://support.google.com/analytics/answer/9304153)
3. Contact Google Analytics support

## 🎉 Success!

Once configured, you'll be able to track:
- ✅ Page views and user behavior
- ✅ Course enrollment conversions
- ✅ User engagement metrics
- ✅ Geographic data (Ghana focus)
- ✅ Custom events and goals
- ✅ Real-time analytics

Your Coasted Code application is now ready to provide valuable insights into user behavior and business performance!
