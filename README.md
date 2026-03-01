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

### Supabase Auth Integration
- **Client-side password reset** using Supabase Auth
- **Secure email-based reset links** with automatic expiration
- **Built-in security features** from Supabase
- **Relational data integrity** with PostgreSQL

### Pages
- `/student/forgot-password` - Request password reset form
- `/student/reset-password` - Set new password with Supabase Auth

### Security Features
- **Supabase Auth security** with automatic session management
- **Email verification** through Supabase Auth
- **Automatic link expiration**
- **Rate limiting** and abuse protection
- **Password strength validation**

### Authentication Flow
- **Student login** using Supabase Auth
- **Password reset** via Supabase Auth email
- **Automatic session management** with Supabase Auth
- **Secure logout** with Supabase Auth

## Environment Variables

```env
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Email Configuration (for production)
SENDGRID_API_KEY=your_sendgrid_api_key
RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=noreply@yourdomain.com

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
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
4. Check your email for the Supabase Auth reset link
5. Click the reset link to set a new password

### Supabase Auth Setup
The forgot password functionality uses Supabase Auth:

1. **Supabase Dashboard**: Ensure your project has Authentication enabled
2. **Email Templates**: Configure password reset email templates in Supabase Dashboard
3. **Domain Verification**: Add your domain to Authorized Redirect URLs in Supabase
4. **Environment Variables**: Ensure Supabase config is properly set up

## Security Considerations
- **Supabase Auth security** with industry-standard encryption
- **Automatic session management** and expiration
- **Rate limiting** and abuse protection built-in
- **Email verification** through Supabase Auth
- **Password strength validation** and security rules
- **Secure session management** with Supabase Auth

## File Structure

```
app/
├── student/
│   ├── forgot-password/page.tsx    # Reset request form (Supabase Auth)
│   ├── reset-password/page.tsx     # New password form (Supabase Auth)
│   └── login/page.tsx              # Login form (Supabase Auth)
└── ...
lib/
├── supabase/
│   ├── client.ts                   # Supabase client configuration
│   └── server.ts                   # Supabase server configuration
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test the forgot password flow
5. Submit a pull request

## License

This project is licensed under the MIT License.
