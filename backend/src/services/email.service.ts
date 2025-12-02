import sgMail from '@sendgrid/mail';
import { logger } from '../utils/logger';
import fs from 'fs/promises';
import path from 'path';

// ============================================
// EMAIL SERVICE
// ============================================

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

export interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html?: string;
  templateId?: string;
  dynamicTemplateData?: Record<string, any>;
}

export class EmailService {
  private templatesDir: string;
  private fromEmail: string;
  private fromName: string;

  constructor() {
    this.templatesDir = path.join(process.cwd(), 'src', 'templates', 'emails');
    this.fromEmail = process.env.EMAIL_FROM || 'noreply@fluxaipro.com';
    this.fromName = process.env.EMAIL_FROM_NAME || 'FLUX AI PRO';
  }

  /**
   * Send email
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    try {
      // Build message object - must include text as fallback
      const msg = {
        to: options.to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject: options.subject,
        text: options.text || options.subject, // Fallback to subject if no text
        html: options.html,
        templateId: options.templateId,
        dynamicTemplateData: options.dynamicTemplateData,
      };

      if (process.env.NODE_ENV === 'production' && process.env.SENDGRID_API_KEY) {
        await sgMail.send(msg);
        logger.info('Email sent successfully', { to: options.to, subject: options.subject });
      } else {
        logger.info('Email (development mode)', { to: options.to, subject: options.subject, html: options.html });
      }
    } catch (error) {
      logger.error('Failed to send email', { error, to: options.to });
      throw new Error('Failed to send email');
    }
  }

  /**
   * Load email template
   */
  private async loadTemplate(templateName: string, data: Record<string, any>): Promise<string> {
    try {
      const templatePath = path.join(this.templatesDir, `${templateName}.html`);
      let template = await fs.readFile(templatePath, 'utf-8');

      // Simple template replacement
      Object.keys(data).forEach((key) => {
        template = template.replace(new RegExp(`{{${key}}}`, 'g'), data[key]);
      });

      return template;
    } catch (error) {
      logger.error('Failed to load email template', { templateName, error });
      return this.getDefaultTemplate(data);
    }
  }

  /**
   * Get default template
   */
  private getDefaultTemplate(data: Record<string, any>): string {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
            .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>FLUX AI PRO</h1>
            </div>
            <div class="content">
              ${data.content || ''}
            </div>
            <div class="footer">
              <p>&copy; 2025 FLUX AI PRO. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;
  }

  /**
   * Send welcome email
   */
  async sendWelcomeEmail(to: string, username: string): Promise<void> {
    const html = await this.loadTemplate('welcome', {
      username,
      loginUrl: `${process.env.FRONTEND_URL}/login`,
      dashboardUrl: `${process.env.FRONTEND_URL}/dashboard`,
    }).catch(() => this.getDefaultTemplate({
      content: `
        <h2>Welcome to FLUX AI PRO, ${username}!</h2>
        <p>Thank you for joining our platform. You can now start creating amazing AI-generated content.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Go to Dashboard</a>
        <p>If you have any questions, feel free to reach out to our support team.</p>
      `,
    }));

    await this.sendEmail({
      to,
      subject: 'Welcome to FLUX AI PRO! 🎨',
      html,
    });
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(to: string, resetToken: string): Promise<void> {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

    const html = await this.loadTemplate('password-reset', {
      resetUrl,
      expiryTime: '1 hour',
    }).catch(() => this.getDefaultTemplate({
      content: `
        <h2>Password Reset Request</h2>
        <p>You recently requested to reset your password. Click the button below to reset it:</p>
        <a href="${resetUrl}" class="button">Reset Password</a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    }));

    await this.sendEmail({
      to,
      subject: 'Reset Your Password - FLUX AI PRO',
      html,
    });
  }

  /**
   * Send email verification
   */
  async sendEmailVerification(to: string, verificationToken: string): Promise<void> {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${verificationToken}`;

    const html = await this.loadTemplate('email-verification', {
      verificationUrl,
    }).catch(() => this.getDefaultTemplate({
      content: `
        <h2>Verify Your Email Address</h2>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${verificationUrl}" class="button">Verify Email</a>
        <p>If you didn't create an account, please ignore this email.</p>
      `,
    }));

    await this.sendEmail({
      to,
      subject: 'Verify Your Email - FLUX AI PRO',
      html,
    });
  }

  /**
   * Send job completion notification
   */
  async sendJobCompletionEmail(to: string, jobType: string, jobId: string): Promise<void> {
    const viewUrl = `${process.env.FRONTEND_URL}/jobs/${jobId}`;

    const html = this.getDefaultTemplate({
      content: `
        <h2>Your ${jobType} is Ready! ✨</h2>
        <p>Great news! Your ${jobType.toLowerCase()} generation has completed successfully.</p>
        <a href="${viewUrl}" class="button">View Result</a>
        <p>Thank you for using FLUX AI PRO!</p>
      `,
    });

    await this.sendEmail({
      to,
      subject: `Your ${jobType} is Ready! - FLUX AI PRO`,
      html,
    });
  }

  /**
   * Send credit purchase confirmation
   */
  async sendCreditPurchaseEmail(to: string, credits: number, amount: number): Promise<void> {
    const html = this.getDefaultTemplate({
      content: `
        <h2>Credit Purchase Successful! 🎉</h2>
        <p>Thank you for your purchase!</p>
        <p><strong>Credits Added:</strong> ${credits}</p>
        <p><strong>Amount Paid:</strong> $${amount.toFixed(2)}</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Start Creating</a>
        <p>Your receipt has been sent to this email address.</p>
      `,
    });

    await this.sendEmail({
      to,
      subject: 'Credit Purchase Confirmation - FLUX AI PRO',
      html,
    });
  }

  /**
   * Send low credits warning
   */
  async sendLowCreditsWarning(to: string, remainingCredits: number): Promise<void> {
    const html = this.getDefaultTemplate({
      content: `
        <h2>Low Credits Warning ⚠️</h2>
        <p>Your credit balance is running low.</p>
        <p><strong>Remaining Credits:</strong> ${remainingCredits}</p>
        <p>Purchase more credits to continue creating amazing content.</p>
        <a href="${process.env.FRONTEND_URL}/pricing" class="button">Purchase Credits</a>
      `,
    });

    await this.sendEmail({
      to,
      subject: 'Low Credits Warning - FLUX AI PRO',
      html,
    });
  }

  /**
   * Send job failure notification
   */
  async sendJobFailureEmail(to: string, jobType: string, reason: string): Promise<void> {
    const html = this.getDefaultTemplate({
      content: `
        <h2>Generation Failed</h2>
        <p>Unfortunately, your ${jobType.toLowerCase()} generation failed.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>Your credits have been refunded. Please try again.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" class="button">Try Again</a>
        <p>If this issue persists, please contact support.</p>
      `,
    });

    await this.sendEmail({
      to,
      subject: `Generation Failed - FLUX AI PRO`,
      html,
    });
  }

  /**
   * Send bulk email
   */
  async sendBulkEmail(recipients: string[], subject: string, html: string): Promise<void> {
    try {
      const messages = recipients.map((to) => ({
        to,
        from: {
          email: this.fromEmail,
          name: this.fromName,
        },
        subject,
        html,
      }));

      if (process.env.NODE_ENV === 'production' && process.env.SENDGRID_API_KEY) {
        await sgMail.send(messages);
        logger.info('Bulk email sent', { count: recipients.length });
      } else {
        logger.info('Bulk email (development mode)', { count: recipients.length });
      }
    } catch (error) {
      logger.error('Failed to send bulk email', error);
      throw new Error('Failed to send bulk email');
    }
  }
}

export const emailService = new EmailService();
