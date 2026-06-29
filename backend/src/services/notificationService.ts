import nodemailer from 'nodemailer';
import { Notification, EmailLog, SMSLog, WhatsAppLog } from '../models/AIAutomationModels';
import User from '../models/User';
import mongoose from 'mongoose';

// Setup Nodemailer configuration using .env parameters
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || ''
  }
});

export class NotificationService {
  /**
   * Dispatches an email message to a specific user and logs the status to the database.
   */
  static async sendEmail(userId: mongoose.Types.ObjectId, email: string, subject: string, htmlContent: string, templateName: string = 'General'): Promise<boolean> {
    try {
      if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        await transporter.sendMail({
          from: `"AIPowered CampusConnector" <${process.env.SMTP_USER}>`,
          to: email,
          subject,
          html: htmlContent
        });
      } else {
        console.log(`[EMAIL SIMULATOR] To: ${email} | Subject: ${subject}`);
      }

      await new EmailLog({
        userId,
        templateName,
        email,
        status: 'success'
      }).save();
      return true;
    } catch (err: any) {
      console.error('[EMAIL ERROR]', err);
      await new EmailLog({
        userId,
        templateName,
        email,
        status: 'failed',
        errorDetails: err.message
      }).save();
      return false;
    }
  }

  /**
   * Sends an SMS using the Twilio simulation (or SDK) and logs it.
   */
  static async sendSMS(userId: mongoose.Types.ObjectId, phoneNumber: string, content: string): Promise<boolean> {
    try {
      console.log('==================================================');
      console.log(`[SMS SENDER] Outgoing Text SMS to: ${phoneNumber}`);
      console.log(`Body: ${content}`);
      console.log('==================================================');

      await new SMSLog({
        userId,
        phoneNumber,
        content,
        status: 'success'
      }).save();
      return true;
    } catch (err: any) {
      await new SMSLog({
        userId,
        phoneNumber,
        content,
        status: 'failed'
      }).save();
      return false;
    }
  }

  /**
   * Integrates the WhatsApp Cloud API simulation and logs it.
   */
  static async sendWhatsApp(userId: mongoose.Types.ObjectId, phoneNumber: string, content: string): Promise<boolean> {
    try {
      console.log('==================================================');
      console.log(`[WHATSAPP AUTOMATION] Outgoing message to: ${phoneNumber}`);
      console.log(`Body: ${content}`);
      console.log('==================================================');

      await new WhatsAppLog({
        userId,
        phoneNumber,
        content,
        status: 'success'
      }).save();
      return true;
    } catch (err: any) {
      await new WhatsAppLog({
        userId,
        phoneNumber,
        content,
        status: 'failed'
      }).save();
      return false;
    }
  }

  /**
   * Creates a centralized notification in the system, sending logs to multi-channels automatically.
   */
  static async createNotification(params: {
    userId: mongoose.Types.ObjectId;
    title: string;
    content: string;
    type: 'info' | 'success' | 'warning' | 'error' | 'emergency';
    priority: 'low' | 'medium' | 'high' | 'critical';
  }): Promise<any> {
    const notify = new Notification({
      userId: params.userId,
      title: params.title,
      content: params.content,
      type: params.type,
      priority: params.priority
    });
    await notify.save();

    // Fetch user details for multi-channel sync
    const user = await User.findById(params.userId);
    if (user) {
      // 1. If high priority or emergency, send SMS and WhatsApp alert immediately
      if (params.priority === 'high' || params.priority === 'critical' || params.type === 'emergency') {
        if (user.phone) {
          await this.sendSMS(user._id, user.phone, `[${params.priority.toUpperCase()}] ${params.title}: ${params.content}`);
          await this.sendWhatsApp(user._id, user.phone, `🔔 *${params.title}*\n\n${params.content}`);
        }
      }

      // 2. Always dispatch an Email notification copy
      const emailHtml = `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
          <h2 style="color: #3b82f6;">${params.title}</h2>
          <p>${params.content}</p>
          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
          <small style="color: #888;">This is an automated notification from AIPowered CampusConnector.</small>
        </div>
      `;
      await this.sendEmail(user._id, user.email, `AIPowered CampusConnector Notification: ${params.title}`, emailHtml, params.type);
    }

    return notify;
  }
}
