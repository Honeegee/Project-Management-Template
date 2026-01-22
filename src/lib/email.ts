import { Resend } from 'resend';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class EmailService {
  private static instance: EmailService;
  private resend: Resend | null = null;
  private emailFrom: string;

  private constructor() {
    // Initialize Resend if API key is provided
    if (process.env.RESEND_API_KEY) {
      this.resend = new Resend(process.env.RESEND_API_KEY);
    }
    this.emailFrom = process.env.EMAIL_FROM || 'onboarding@resend.dev';
  }

  static getInstance(): EmailService {
    if (!EmailService.instance) {
      EmailService.instance = new EmailService();
    }
    return EmailService.instance;
  }

  private isConfigured(): boolean {
    return !!this.resend;
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<boolean> {
    const resetUrl = `${process.env.NEXTAUTH_URL}/auth/reset-password?token=${token}`;
    const appName = process.env.APP_NAME || 'PiliLokal';

    const emailOptions: EmailOptions = {
      to: email,
      subject: `Reset Your Password - ${appName}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #1e293b; margin: 0;">${appName}</h1>
          </div>

          <div style="background-color: #f8fafc; border-radius: 8px; padding: 30px; margin-bottom: 20px;">
            <h2 style="color: #1e293b; margin-top: 0;">Password Reset Request</h2>
            <p style="color: #475569; line-height: 1.6;">
              You requested to reset your password. Click the button below to set a new password:
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${resetUrl}"
                 style="background-color: #d97706; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: 600;">
                Reset Password
              </a>
            </div>
            <p style="color: #64748b; font-size: 14px;">
              Or copy and paste this link in your browser:
            </p>
            <p style="background-color: #e2e8f0; padding: 10px; border-radius: 4px; word-break: break-all; font-size: 12px; color: #475569;">
              ${resetUrl}
            </p>
          </div>

          <div style="border-top: 1px solid #e2e8f0; padding-top: 20px; margin-top: 20px;">
            <p style="color: #94a3b8; font-size: 12px; margin: 0;">
              This link will expire in 1 hour for security reasons.
            </p>
            <p style="color: #94a3b8; font-size: 12px; margin: 10px 0 0 0;">
              If you didn't request a password reset, please ignore this email or contact support if you have concerns.
            </p>
          </div>
        </div>
      `,
      text: `Password Reset Request\n\nYou requested to reset your password. Visit the following link to set a new password:\n\n${resetUrl}\n\nThis link will expire in 1 hour.\n\nIf you didn't request a password reset, please ignore this email.`
    };

    return this.sendEmail(emailOptions);
  }

  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // Use Resend if configured
      if (this.isConfigured() && this.resend) {
        console.log('[Email Service] Sending email via Resend to:', options.to);

        const { data, error } = await this.resend.emails.send({
          from: this.emailFrom,
          to: options.to,
          subject: options.subject,
          html: options.html,
          text: options.text
        });

        if (error) {
          console.error('[Email Service] Resend error:', error);
          return false;
        }

        console.log('[Email Service] Email sent successfully, ID:', data?.id);
        await this.storeEmailRecord(options);
        return true;
      }

      // Mock mode - log to console in development
      console.log('='.repeat(60));
      console.log('[Email Service] MOCK MODE - No RESEND_API_KEY configured');
      console.log('='.repeat(60));
      console.log('To:', options.to);
      console.log('Subject:', options.subject);
      console.log('---');
      console.log('Text Preview:', options.text?.substring(0, 200));
      console.log('='.repeat(60));
      console.log('To send real emails, set RESEND_API_KEY in your .env file');
      console.log('Get your API key at: https://resend.com');
      console.log('='.repeat(60));

      // Still store the record for tracking
      await this.storeEmailRecord(options);
      return true;
    } catch (error) {
      console.error('[Email Service] Failed to send email:', error);
      return false;
    }
  }

  private async storeEmailRecord(options: EmailOptions) {
    try {
      const { prisma } = await import('./prisma');
      // Find user by email to get user ID
      const user = await prisma.user.findUnique({
        where: { email: options.to },
        select: { id: true }
      });

      if (user) {
        await prisma.email.create({
          data: {
            subject: options.subject,
            body: options.html,
            recipientEmail: options.to,
            sentById: user.id
          }
        });
      }
    } catch (error) {
      console.error('[Email Service] Failed to store email record:', error);
    }
  }

  // Helper to generate secure token using crypto
  static generateToken(): string {
    // Use crypto for more secure token generation
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID().replace(/-/g, '') + Date.now().toString(36);
    }
    // Fallback for environments without crypto
    return (
      Math.random().toString(36).substring(2) +
      Date.now().toString(36) +
      Math.random().toString(36).substring(2)
    );
  }
}

// Export generateToken function
export function generateToken(): string {
  return EmailService.generateToken();
}
