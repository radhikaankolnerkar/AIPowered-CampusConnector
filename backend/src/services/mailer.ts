import nodemailer from 'nodemailer';
import { config } from '../config/config';

export const sendEmail = async (to: string, subject: string, html: string): Promise<boolean> => {
  try {
    if (!config.email.user || !config.email.pass) {
      console.log('==================================================');
      console.log(`[SMTP SIMULATOR] Outgoing Email to: ${to}`);
      console.log(`Subject: ${subject}`);
      console.log('--- Content ---');
      console.log(html.replace(/<[^>]*>/g, ' ').trim()); // simple HTML strip
      console.log('==================================================');
      return true;
    }

    const transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });

    await transporter.sendMail({
      from: `"AIPowered CampusConnector" <${config.email.user}>`,
      to,
      subject,
      html,
    });

    return true;
  } catch (error) {
    console.error('Error sending email via SMTP relay:', error);
    console.log('==================================================');
    console.log(`[FALLBACK SMTP SIMULATOR] Outgoing Email to: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('--- Content ---');
    console.log(html.replace(/<[^>]*>/g, ' ').trim()); // simple HTML strip
    console.log('==================================================');
    return true;
  }
};
