# Coasted Code - Student Portal

A comprehensive learning platform for students with interactive courses, progress tracking, and secure authentication.

## Features

### Authentication & Security
- **Student Login**: Secure authentication using email and password
- **Forgot Password**: Complete password reset functionality with email verification
- **Password Reset Flow**: 
  - Request reset via email
  - Secure token-based reset links (1-hour expiration)
  - Password validation and confirmation
  - Automatic redirect to login after successful reset

### Student Portal
- **Dashboard**: Overview of courses, progress, and achievements
- **Course Modules**: Interactive learning content
- **Progress Tracking**: Real-time progress monitoring
- **Assignments & Tasks**: Submission and grading system
- **Games & Activities**: Educational games and interactive content
- **Guidance System**: Focus mode, screen time management, and parental controls

## Forgot Password Implementation

The forgot password functionality has been fully implemented using **Firebase Authentication** with the following components:

### Firebase Auth Integration
- **Client-side password reset** using Firebase Auth SDK
- **Secure email-based reset links** with automatic expiration
- **Built-in security features** from Firebase Auth
- **No custom token management** required

### Pages
- `/student/forgot-password` - Request password reset form
- `/student/reset-password` - Set new password with Firebase Auth

### Security Features
- **Firebase Auth security** with automatic token management
- **Email verification** through Firebase Auth
- **Automatic link expiration** (1 hour by default)
- **Rate limiting** and abuse protection
- **Password strength validation** (minimum 6 characters)

### Authentication Flow
- **Student login** using Firebase Auth
- **Password reset** via Firebase Auth email
- **Automatic session management** with Firebase Auth
- **Secure logout** with Firebase Auth

## Environment Variables

```env
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email Configuration (for production)
SENDGRID_API_KEY=your_sendgrid_api_key
RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=noreply@yourdomain.com

# Firebase Configuration
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY=your_private_key
FIREBASE_CLIENT_EMAIL=your_client_email
```

## Development

### Running the Application

```bash
npm install
npm run dev
```

### Testing Forgot Password
1. Navigate to `/login`
2. Click "Forgot password?"
3. Enter your email address
4. Check your email for the Firebase Auth reset link
5. Click the reset link to set a new password

### Firebase Auth Setup
The forgot password functionality uses Firebase Auth, which handles email sending automatically:

1. **Firebase Console**: Ensure your Firebase project has Authentication enabled
2. **Email Templates**: Configure password reset email templates in Firebase Console
3. **Domain Verification**: Add your domain to authorized domains in Firebase Console
4. **Environment Variables**: Ensure Firebase config is properly set up

## Security Considerations

- **Firebase Auth security** with industry-standard encryption
- **Automatic token management** and expiration
- **Rate limiting** and abuse protection built-in
- **Email verification** through Firebase Auth
- **Password strength validation** and security rules
- **Secure session management** with Firebase Auth

## File Structure

```
app/
├── student/
│   ├── forgot-password/page.tsx    # Reset request form (Firebase Auth)
│   ├── reset-password/page.tsx     # New password form (Firebase Auth)
│   └── login/page.tsx              # Login form (Firebase Auth)
└── ...
contexts/
├── StudentAuthContext.tsx          # Firebase Auth integration
lib/
├── firebase/
│   ├── client.tsx                  # Firebase client configuration
│   └── admin.ts                    # Firebase admin configuration
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test the forgot password flow
5. Submit a pull request

## License

This project is licensed under the MIT License.
