/**
 * SMS Service using YourBulkSMS
 * API Endpoint: http://control.yourbulksms.com/api/sendhttp.php
 */
import { config } from '../config/index.js';

/**
 * Send OTP SMS to candidate
 * @param {string} phoneNumber - Recipient phone number (with or without country code)
 * @param {string} otp - 6-digit OTP code
 * @returns {Promise<Object>} API response
 */
export async function sendOTPSMS(phoneNumber, otp) {
  // Format phone number - ensure it starts with country code
  let formattedNumber = phoneNumber.trim();

  // Remove any non-digit characters except +
  formattedNumber = formattedNumber.replace(/[^\d+]/g, '');

  // If it doesn't start with +91 or 91, add 91 (India country code)
  if (!formattedNumber.startsWith('+91') && !formattedNumber.startsWith('91')) {
    // Remove leading + if present
    formattedNumber = formattedNumber.replace(/^\+/, '');
    // Add 91 prefix
    formattedNumber = '91' + formattedNumber;
  } else if (formattedNumber.startsWith('+91')) {
    // Remove the + sign
    formattedNumber = formattedNumber.substring(1);
  }

  const smsContent = `Your OTP for ValidProfile registration is ${otp}. Valid for 10 minutes. Do not share this OTP with anyone.`;

  // MOCK SMS MODE
  if (config.sms.mock) {
    console.log('\n[MOCK SMS] ==========================================');
    console.log(`[MOCK SMS] To: ${formattedNumber}`);
    console.log(`[MOCK SMS] OTP: ${otp}`);
    console.log(`[MOCK SMS] Content: ${smsContent}`);
    console.log('[MOCK SMS] ==========================================\n');

    return {
      success: true,
      message: 'OTP SMS sent successfully (MOCK MODE)',
      data: { Status: 'Success', 'Message-Id': 'MOCK-MSG-ID' },
      messageId: 'MOCK-MSG-ID'
    };
  }

  const params = new URLSearchParams({
    authkey: config.sms.authKey,
    mobiles: formattedNumber,
    message: smsContent,
    sender: config.sms.senderId,
    route: config.sms.route,
    country: config.sms.country,
    DLT_TE_ID: config.sms.dltTeIdOtp
  });

  const smsUrl = `${config.sms.apiUrl}?${params.toString()}`;

  try {
    console.log('Sending SMS to:', formattedNumber, 'OTP:', otp);
    // Hide auth key in logs if printing full URL
    // console.log('SMS URL:', smsUrl); 

    const response = await fetch(smsUrl, {
      method: 'GET',
      headers: {
        'cache-control': 'no-cache'
      }
    });

    const responseText = await response.text();
    console.log('SMS API Response Status:', response.status);
    console.log('SMS API Response Body:', responseText);

    // YourBulkSMS can return JSON or plain text
    let responseData;
    try {
      responseData = JSON.parse(responseText);
    } catch (e) {
      // If not JSON, treat as plain text
      responseData = responseText;
    }

    if (response.ok) {
      // Check if response indicates success
      let isSuccess = false;
      if (typeof responseData === 'object' && responseData.Status === 'Success') {
        isSuccess = true;
        console.log('SMS sent successfully. Message ID:', responseData['Message-Id']);
      } else if (typeof responseData === 'string') {
        // Plain text response - check for success indicators
        isSuccess = !isNaN(responseData) || responseData.toLowerCase().includes('success');
      }

      if (!isSuccess) {
        console.error('SMS API returned error response:', responseText);
      }

      return {
        success: isSuccess,
        message: isSuccess
          ? 'OTP SMS sent successfully (regular SMS, not WhatsApp)'
          : `SMS API returned unexpected response: ${responseText}`,
        data: responseData,
        messageId: typeof responseData === 'object' ? responseData['Message-Id'] : null
      };
    } else {
      console.error('SMS API HTTP Error:', response.status, responseText);
      throw new Error(`SMS API error: ${response.status} - ${responseText}`);
    }
  } catch (error) {
    console.error('Error sending OTP SMS:', error);
    console.error('Error details:', {
      phoneNumber: phoneNumber,
      formattedNumber: formattedNumber,
      error: error.message,
      stack: error.stack
    });
    throw new Error(`Failed to send OTP SMS: ${error.message}`);
  }
}

/**
 * Send generic SMS
 * @param {string} phoneNumber - Recipient phone number
 * @param {string} message - SMS message content
 * @param {string} dltTeId - DLT Template ID (optional, defaults to OTP DLT ID)
 * @returns {Promise<Object>} API response
 */
export async function sendSMS(phoneNumber, message, dltTeId = config.sms.dltTeIdOtp) {
  // Format phone number - ensure it starts with country code
  let formattedNumber = phoneNumber.trim();

  // Remove any non-digit characters except +
  formattedNumber = formattedNumber.replace(/[^\d+]/g, '');

  // If it doesn't start with +91 or 91, add 91 (India country code)
  if (!formattedNumber.startsWith('+91') && !formattedNumber.startsWith('91')) {
    // Remove leading + if present
    formattedNumber = formattedNumber.replace(/^\+/, '');
    // Add 91 prefix
    formattedNumber = '91' + formattedNumber;
  } else if (formattedNumber.startsWith('+91')) {
    // Remove the + sign
    formattedNumber = formattedNumber.substring(1);
  }

  // MOCK SMS MODE
  if (config.sms.mock) {
    console.log('\n[MOCK SMS] ==========================================');
    console.log(`[MOCK SMS] To: ${formattedNumber}`);
    console.log(`[MOCK SMS] Content: ${message}`);
    console.log('[MOCK SMS] ==========================================\n');

    return {
      success: true,
      message: 'SMS sent successfully (MOCK MODE)',
      data: { Status: 'Success', 'Message-Id': 'MOCK-MSG-ID' }
    };
  }

  const params = new URLSearchParams({
    authkey: config.sms.authKey,
    mobiles: formattedNumber,
    message: message,
    sender: config.sms.senderId,
    route: config.sms.route,
    country: config.sms.country,
    DLT_TE_ID: dltTeId
  });

  const smsUrl = `${config.sms.apiUrl}?${params.toString()}`;

  try {
    const response = await fetch(smsUrl, {
      method: 'GET',
      headers: {
        'cache-control': 'no-cache'
      }
    });

    const responseText = await response.text();

    if (response.ok) {
      const isSuccess = !isNaN(responseText) || responseText.toLowerCase().includes('success');

      return {
        success: isSuccess,
        message: isSuccess ? 'SMS sent successfully' : 'SMS API returned unexpected response',
        data: responseText
      };
    } else {
      throw new Error(`SMS API error: ${response.status} - ${responseText}`);
    }
  } catch (error) {
    console.error('Error sending SMS:', error);
    throw new Error(`Failed to send SMS: ${error.message}`);
  }
}

