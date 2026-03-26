import { sendMail } from './mailer'

export interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

/**
 * Send welcome email to new users
 */
export async function sendWelcomeEmail(email: string, firstName: string): Promise<void> {
  try {
    const template = getWelcomeEmailTemplate(firstName);
    
    await sendMail({
      from: 'Coasted Code <noreply@coasted-code.com>',
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log(`Welcome email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send welcome email:', error);
    throw new Error('Failed to send welcome email');
  }
}

/**
 * Send password reset email
 */
export async function sendPasswordResetEmail(email: string, firstName: string, resetLink: string): Promise<void> {
  try {
    const template = getPasswordResetEmailTemplate(firstName, resetLink);
    
    await sendMail({
      from: 'Coasted Code <noreply@coasted-code.com>',
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
}

/**
 * Send payment confirmation email
 */
export async function sendPaymentConfirmationEmail(
  email: string,
  firstName: string,
  payment: { reference: string; amount: number; currency: string; paidAt: string; course: string },
  magicLink: string
): Promise<void> {
  try {
    const template = getPaymentConfirmationTemplate(firstName, payment, magicLink);
    await sendMail({
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    })

    console.log(`Payment confirmation email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send payment confirmation email:', error);
    // Don't throw error - just log it so payment processing can continue
    console.warn('Email sending failed but payment verification will continue');
  }
}

/**
 * Send payment failure email
 */
export async function sendPaymentFailureEmail(email: string, firstName: string, payment: any): Promise<void> {
  try {
    const template = getPaymentFailureTemplate(firstName, payment);
    
    await sendMail({
      from: 'Coasted Code <noreply@coasted-code.com>',
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log(`Payment failure email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send payment failure email:', error);
    throw new Error('Failed to send payment failure email');
  }
}

/**
 * Send subscription renewal reminder
 */
export async function sendSubscriptionRenewalReminder(email: string, firstName: string, renewalDate: Date): Promise<void> {
  try {
    const template = getSubscriptionRenewalTemplate(firstName, renewalDate);
    
    await sendMail({
      from: 'Coasted Code <noreply@coasted-code.com>',
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log(`Subscription renewal reminder sent to ${email}`);
  } catch (error) {
    console.error('Failed to send subscription renewal reminder:', error);
    throw new Error('Failed to send subscription renewal reminder');
  }
}

/**
 * Send account verification email
 */
export async function sendAccountVerificationEmail(email: string, firstName: string, verificationLink: string): Promise<void> {
  try {
    const template = getAccountVerificationTemplate(firstName, verificationLink);
    
    await sendMail({
      from: 'Coasted Code <noreply@coasted-code.com>',
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });

    console.log(`Account verification email sent to ${email}`);
  } catch (error) {
    console.error('Failed to send account verification email:', error);
    throw new Error('Failed to send account verification email');
  }
}

// Email Templates

function getWelcomeEmailTemplate(firstName: string): EmailTemplate {
  const subject = `Welcome to Coasted Code, ${firstName}! 🚀`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to Coasted Code</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to Coasted Code! 🎉</h1>
          <p>Your coding journey starts here</p>
        </div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>Welcome to Coasted Code! We're excited to have you join our community of learners and developers.</p>
          
          <h3>What's next?</h3>
          <ul>
            <li>Complete your profile setup</li>
            <li>Explore our course catalog</li>
            <li>Join our community discussions</li>
            <li>Start your first coding project</li>
          </ul>
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">Go to Dashboard</a>
          
          <p>If you have any questions, don't hesitate to reach out to our support team.</p>
          
          <p>Happy coding!<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>You received this email because you signed up for Coasted Code.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Welcome to Coasted Code, ${firstName}! 🚀

Your coding journey starts here.

What's next?
- Complete your profile setup
- Explore our course catalog
- Join our community discussions
- Start your first coding project

Go to Dashboard: ${process.env.NEXT_PUBLIC_APP_URL}/dashboard

If you have any questions, don't hesitate to reach out to our support team.

Happy coding!
The Coasted Code Team

© 2024 Coasted Code. All rights reserved.
You received this email because you signed up for Coasted Code.
  `;

  return { subject, html, text };
}

function getPasswordResetEmailTemplate(firstName: string, resetLink: string): EmailTemplate {
  const subject = 'Reset Your Coasted Code Password 🔐';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Reset Your Password</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Reset Your Password 🔐</h1>
          <p>Secure your Coasted Code account</p>
        </div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>We received a request to reset your password for your Coasted Code account.</p>
          
          <a href="${resetLink}" class="button">Reset Password</a>
          
          <div class="warning">
            <strong>Important:</strong> This link will expire in 1 hour for security reasons.
          </div>
          
          <p>If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.</p>
          
          <p>If you're having trouble with the button above, copy and paste this link into your browser:</p>
          <p>${resetLink}</p>
          
          <p>Best regards,<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  const text = `
Reset Your Coasted Code Password 🔐
    
Hi ${firstName},
    
We received a request to reset your password for your Coasted Code account.
    
Reset Password: ${resetLink}
    
    Important: This link will expire in 1 hour for security reasons.
    
If you didn't request this password reset, you can safely ignore this email. Your password will remain unchanged.

If you're having trouble with the link above, copy and paste this URL into your browser:
${resetLink}

Best regards,
The Coasted Code Team

© 2024 Coasted Code. All rights reserved.
This is an automated email. Please do not reply.
  `;

  return { subject, html, text };
}

function getPaymentConfirmationTemplate(
  firstName: string,
  payment: { reference: string; amount: number; currency: string; paidAt: string; course: string },
  magicLink: string
): EmailTemplate {
  const subject = 'Payment Confirmed — Access your portal';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Confirmed</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #28a745 0%, #20c997 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .receipt { background: white; border: 1px solid #ddd; padding: 20px; border-radius: 5px; margin: 20px 0; }
        .button { display: inline-block; background: #28a745; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header"><h1>Payment Confirmed! ✅</h1><p>Your Coasted Code access is active</p></div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>Great news! Your payment has been processed successfully.</p>
          
          <div class="receipt">
            <h3>Payment Receipt</h3>
            <p><strong>Reference:</strong> ${payment.reference}</p>
            <p><strong>Amount:</strong> ${payment.amount} ${payment.currency}</p>
            <p><strong>Course:</strong> ${payment.course}</p>
            <p><strong>Paid at:</strong> ${new Date(payment.paidAt).toLocaleString()}</p>
          </div>
          <a href="${magicLink}" class="button">Open My Portal</a>
          
          <p>You now have full access to all features included in your subscription plan.</p>
          
          <p>Happy learning!<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>Questions? Contact us at support@coasted-code.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `Payment confirmed.
Reference: ${payment.reference}
Amount: ${payment.amount} ${payment.currency}
Course: ${payment.course}
Paid at: ${new Date(payment.paidAt).toLocaleString()}
Login: ${magicLink}`

  return { subject, html, text };
}

function getPaymentFailureTemplate(firstName: string, payment: any): EmailTemplate {
  const subject = 'Payment Failed - Action Required ❌';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Payment Failed</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #dc3545 0%, #fd7e14 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .alert { background: #f8d7da; border: 1px solid #f5c6cb; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .button { display: inline-block; background: #dc3545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Payment Failed ❌</h1>
          <p>We need your attention</p>
        </div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>We're sorry, but your recent payment for Coasted Code could not be processed.</p>
          
          <div class="alert">
            <strong>Transaction Details:</strong><br>
            Amount: $${payment.amount}<br>
            Plan: ${payment.subscriptionPlan}<br>
            Date: ${new Date(payment.paymentDate).toLocaleDateString()}
          </div>
          
          <h3>What you can do:</h3>
          <ul>
            <li>Check your payment method details</li>
            <li>Ensure sufficient funds are available</li>
            <li>Try using a different payment method</li>
            <li>Contact your bank if needed</li>
          </ul>
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/payment/retry" class="button">Try Payment Again</a>
          
          <p>If you continue to experience issues, please contact our support team for assistance.</p>
          
          <p>Best regards,<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>Need help? Contact us at support@coasted-code.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Payment Failed ❌

Hi ${firstName},

We're sorry, but your recent payment for Coasted Code could not be processed.

Transaction Details:
- Amount: $${payment.amount}
- Plan: ${payment.subscriptionPlan}
- Date: ${new Date(payment.paymentDate).toLocaleDateString()}

What you can do:
- Check your payment method details
- Ensure sufficient funds are available
- Try using a different payment method
- Contact your bank if needed

Try Payment Again: ${process.env.NEXT_PUBLIC_APP_URL}/payment/retry

If you continue to experience issues, please contact our support team for assistance.

Best regards,
The Coasted Code Team

© 2024 Coasted Code. All rights reserved.
Need help? Contact us at support@coasted-code.com
  `;

  return { subject, html, text };
}

function getSubscriptionRenewalTemplate(firstName: string, renewalDate: Date): EmailTemplate {
  const subject = 'Your Coasted Code Subscription Renews Soon 🔄';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Subscription Renewal</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ffc107 0%, #fd7e14 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .reminder { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .button { display: inline-block; background: #ffc107; color: #333; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Subscription Renewal Reminder 🔄</h1>
          <p>Keep your learning journey going</p>
        </div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>This is a friendly reminder that your Coasted Code subscription will automatically renew on ${renewalDate.toLocaleDateString()}.</p>
          
          <div class="reminder">
            <strong>Renewal Date:</strong> ${renewalDate.toLocaleDateString()}<br>
            <strong>Time:</strong> ${renewalDate.toLocaleTimeString()}
          </div>
          
          <p>Your subscription will continue uninterrupted, and you'll maintain access to all your current features and courses.</p>
          
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/account/billing" class="button">Manage Subscription</a>
          
          <p>If you wish to cancel or modify your subscription, please do so before the renewal date.</p>
          
          <p>Thank you for being part of our community!<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>Questions? Contact us at support@coasted-code.com</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Subscription Renewal Reminder 🔄

Hi ${firstName},

This is a friendly reminder that your Coasted Code subscription will automatically renew on ${renewalDate.toLocaleDateString()}.

Renewal Details:
- Date: ${renewalDate.toLocaleDateString()}
- Time: ${renewalDate.toLocaleTimeString()}

Your subscription will continue uninterrupted, and you'll maintain access to all your current features and courses.

Manage Subscription: ${process.env.NEXT_PUBLIC_APP_URL}/account/billing

If you wish to cancel or modify your subscription, please do so before the renewal date.

Thank you for being part of our community!
The Coasted Code Team

© 2024 Coasted Code. All rights reserved.
Questions? Contact us at support@coasted-code.com
  `;

  return { subject, html, text };
}

// ─── Math Challenge lead confirmation ────────────────────────────────────────

export async function sendMathChallengeConfirmation(
  email: string,
  opts: { age_band: string; score: number; total: number; accuracy: number }
): Promise<void> {
  // Zoho requires the from address to exactly match the authenticated SMTP user
  const fromAddress = `Coasted Code <${process.env.SMTP_USER || 'info@coastedcode.com'}>`
  const notifyAddress = process.env.SMTP_USER || 'info@coastedcode.com'

  try {
    const template = getMathChallengeConfirmationTemplate(opts)

    // 1. Send report to parent
    await sendMail({
      from: fromAddress,
      to: email,
      subject: template.subject,
      html: template.html,
      text: template.text,
    })
    console.log(`Math challenge report sent to parent: ${email}`)
  } catch (error) {
    console.error('Failed to send parent report email:', error)
  }

  try {
    // 2. Notify Coasted Code of the new lead
    await sendMail({
      from: fromAddress,
      to: notifyAddress,
      subject: `New maths challenge lead — ${email}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;padding:24px;background:#f8fafc;border-radius:12px;">
          <h2 style="margin:0 0 16px;color:#1e293b;font-size:18px;">New Lead from AI Maths Challenge</h2>
          <table style="width:100%;border-collapse:collapse;font-size:14px;color:#334155;">
            <tr><td style="padding:8px 0;font-weight:600;width:130px;">Parent email</td><td style="padding:8px 0;">${email}</td></tr>
            <tr><td style="padding:8px 0;font-weight:600;">Age group</td><td style="padding:8px 0;">${opts.age_band}</td></tr>
            <tr><td style="padding:8px 0;font-weight:600;">Score</td><td style="padding:8px 0;">${opts.score} / ${opts.total}</td></tr>
            <tr><td style="padding:8px 0;font-weight:600;">Accuracy</td><td style="padding:8px 0;">${opts.accuracy}%</td></tr>
            <tr><td style="padding:8px 0;font-weight:600;">Submitted</td><td style="padding:8px 0;">${new Date().toLocaleString('en-GB', { timeZone: 'Africa/Accra' })} (Ghana time)</td></tr>
          </table>
          <p style="margin:20px 0 0;font-size:13px;color:#64748b;">This lead has been saved to your Supabase dashboard under <strong>math_challenge_leads</strong>.</p>
        </div>`,
      text: `New lead: ${email} | Age: ${opts.age_band} | Score: ${opts.score}/${opts.total} | Accuracy: ${opts.accuracy}%`,
    })
    console.log(`Lead notification sent to: ${notifyAddress}`)
  } catch (error) {
    console.error('Failed to send lead notification email:', error)
  }
}

function getMathChallengeConfirmationTemplate(opts: {
  age_band: string; score: number; total: number; accuracy: number
}): EmailTemplate {
  const { age_band, score, total, accuracy } = opts
  const subject = `Your child's AI Maths Challenge results — Coasted Code`

  const badgeLabel =
    accuracy === 100 ? 'Perfect Mind' :
    accuracy >= 80   ? 'Maths Star' :
    accuracy >= 60   ? 'Brain Builder' :
    accuracy >= 40   ? 'Rising Thinker' :
                       'Champion-in-Training'

  const summary =
    accuracy >= 80
      ? `Outstanding performance! ${score} out of ${total} correct shows strong mental maths skills.`
      : accuracy >= 60
      ? `Solid effort. Getting ${score} out of ${total} right is a great foundation for continued growth.`
      : `A good start! ${score} out of ${total} — with the right support, rapid improvement is within reach.`

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://coastedcode.com'

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Maths Challenge Results</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.07);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1d4ed8 0%,#4f46e5 100%);padding:40px 40px 32px;text-align:center;">
            <p style="margin:0 0 8px;font-size:13px;font-weight:600;letter-spacing:2px;color:rgba(255,255,255,0.6);text-transform:uppercase;">Coasted Code</p>
            <h1 style="margin:0;font-size:28px;font-weight:800;color:#ffffff;line-height:1.2;">AI Maths Challenge</h1>
            <p style="margin:8px 0 0;color:rgba(255,255,255,0.75);font-size:15px;">Your child's performance report</p>
          </td>
        </tr>

        <!-- Score block -->
        <tr>
          <td style="padding:36px 40px 0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:28px 20px;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#94a3b8;text-transform:uppercase;">Badge earned</p>
                  <p style="margin:0 0 16px;font-size:22px;font-weight:800;color:#1e293b;">${badgeLabel}</p>

                  <table cellpadding="0" cellspacing="0" style="margin:0 auto;">
                    <tr>
                      <td align="center" style="padding:0 16px;">
                        <p style="margin:0;font-size:32px;font-weight:900;color:#1d4ed8;">${score}/${total}</p>
                        <p style="margin:4px 0 0;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Score</p>
                      </td>
                      <td style="width:1px;background:#e2e8f0;padding:0;margin:0;">&nbsp;</td>
                      <td align="center" style="padding:0 16px;">
                        <p style="margin:0;font-size:32px;font-weight:900;color:#10b981;">${accuracy}%</p>
                        <p style="margin:4px 0 0;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Accuracy</p>
                      </td>
                      <td style="width:1px;background:#e2e8f0;padding:0;">&nbsp;</td>
                      <td align="center" style="padding:0 16px;">
                        <p style="margin:0;font-size:18px;font-weight:800;color:#8b5cf6;">Ages ${age_band}</p>
                        <p style="margin:4px 0 0;font-size:11px;color:#94a3b8;text-transform:uppercase;letter-spacing:1px;">Group</p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- AI summary -->
        <tr>
          <td style="padding:28px 40px 0;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;padding:20px 24px;">
                  <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:1.5px;color:#3b82f6;text-transform:uppercase;">AI Performance Summary</p>
                  <p style="margin:0;font-size:14px;color:#334155;line-height:1.65;">${summary}</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Body copy -->
        <tr>
          <td style="padding:28px 40px 0;">
            <p style="margin:0 0 14px;font-size:15px;color:#475569;line-height:1.7;">
              Thank you for trying the Coasted Code AI Maths Challenge. This free session gives you a snapshot of your child's current mental maths ability — and where structured learning can take them next.
            </p>
            <p style="margin:0;font-size:15px;color:#475569;line-height:1.7;">
              Our live classes for ages 6–17 combine maths, coding, AI and robotics in small groups led by expert instructors. Children typically show measurable improvement within the first 4 weeks.
            </p>
          </td>
        </tr>

        <!-- CTA -->
        <tr>
          <td style="padding:32px 40px 0;text-align:center;">
            <a href="${appUrl}/enroll"
               style="display:inline-block;background:linear-gradient(135deg,#1d4ed8,#4f46e5);color:#ffffff;font-size:15px;font-weight:700;text-decoration:none;padding:14px 36px;border-radius:10px;letter-spacing:0.3px;">
              View Course Plans &rarr;
            </a>
            <p style="margin:12px 0 0;font-size:12px;color:#94a3b8;">No commitment required · Spaces fill fast</p>
          </td>
        </tr>

        <!-- Divider -->
        <tr><td style="padding:36px 40px 0;"><div style="height:1px;background:#f1f5f9;"></div></td></tr>

        <!-- Footer -->
        <tr>
          <td style="padding:24px 40px 36px;text-align:center;">
            <p style="margin:0 0 6px;font-size:12px;color:#94a3b8;">
              Coasted Code &mdash; Ghana&apos;s AI &amp; Coding School for Kids
            </p>
            <p style="margin:0;font-size:11px;color:#cbd5e1;line-height:1.6;">
              You received this because a parent or guardian submitted their email after completing the free maths challenge.<br />
              <a href="${appUrl}/unsubscribe" style="color:#94a3b8;">Unsubscribe</a>
            </p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`

  const text = `
AI Maths Challenge Results — Coasted Code

Badge: ${badgeLabel}
Score: ${score} out of ${total}
Accuracy: ${accuracy}%
Age group: ${age_band}

${summary}

Our live classes for ages 6–17 combine maths, coding, AI and robotics in small groups.
Children typically show measurable improvement within the first 4 weeks.

View course plans: ${appUrl}/enroll

---
Coasted Code — Ghana's AI & Coding School for Kids
Unsubscribe: ${appUrl}/unsubscribe
`

  return { subject, html, text }
}

function getAccountVerificationTemplate(firstName: string, verificationLink: string): EmailTemplate {
  const subject = 'Verify Your Coasted Code Account ✉️';
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Verify Your Account</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .info { background: #e3f2fd; border: 1px solid #bbdefb; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Verify Your Account ✉️</h1>
          <p>Complete your Coasted Code registration</p>
        </div>
        <div class="content">
          <h2>Hi ${firstName},</h2>
          <p>Welcome to Coasted Code! To complete your registration and start your coding journey, please verify your email address.</p>
          
          <a href="${verificationLink}" class="button">Verify Email Address</a>
          
          <div class="info">
            <strong>Why verify your email?</strong><br>
            • Secure your account<br>
            • Receive important updates<br>
            • Access all platform features<br>
            • Reset your password if needed
          </div>
          
          <p>If you're having trouble with the button above, copy and paste this link into your browser:</p>
          <p>${verificationLink}</p>
          
          <p>Best regards,<br>The Coasted Code Team</p>
        </div>
        <div class="footer">
          <p>© 2024 Coasted Code. All rights reserved.</p>
          <p>This is an automated email. Please do not reply.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const text = `
Verify Your Account ✉️

Hi ${firstName},

Welcome to Coasted Code! To complete your registration and start your coding journey, please verify your email address.

Verify Email Address: ${verificationLink}

Why verify your email?
• Secure your account
• Receive important updates
• Access all platform features
• Reset your password if needed

If you're having trouble with the link above, copy and paste this URL into your browser:
${verificationLink}

Best regards,
The Coasted Code Team

© 2024 Coasted Code. All rights reserved.
This is an automated email. Please do not reply.
  `;

  return { subject, html, text };
}
