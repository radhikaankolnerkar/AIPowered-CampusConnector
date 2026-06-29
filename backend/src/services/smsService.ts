import twilio from 'twilio';
import { config } from '../config/config';

const client = config.twilio.accountSid && config.twilio.authToken
  ? twilio(config.twilio.accountSid, config.twilio.authToken)
  : null;

export const sendSMS = async (to: string, message: string): Promise<boolean> => {
  try {
    if (!client || !config.twilio.phoneNumber) {
      console.log('==================================================');
      console.log(`[SMS SIMULATOR] Outgoing Text SMS to: ${to}`);
      console.log(`Message Body: ${message}`);
      console.log('==================================================');
      return true;
    }

    await client.messages.create({
      body: message,
      from: config.twilio.phoneNumber,
      to: to
    });
    console.log(`[TWILIO] SMS successfully dispatched to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending SMS via Twilio service:', error);
    // Print to console simulator as fallback so developers aren't locked out
    console.log('==================================================');
    console.log(`[FALLBACK SMS SIMULATOR] Outgoing Text SMS to: ${to}`);
    console.log(`Message Body: ${message}`);
    console.log('==================================================');
    return true;
  }
};
