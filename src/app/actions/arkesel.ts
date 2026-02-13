
'use server';

/**
 * @fileOverview Server action to send an SMS inquiry alert via Arkesel.
 * Optimized for Arkesel V2 API with improved error reporting.
 */

export async function sendSmsInquiry(customerName: string, customerPhone: string, itemName: string) {
  const apiKey = process.env.ARKESEL_API_KEY;
  const managerPhone = process.env.MANAGER_PHONE_NUMBER;
  const senderId = process.env.ARKESEL_SENDER_ID || 'Arkesel';

  if (!apiKey || !managerPhone) {
    console.error('[SMS] Configuration Missing: Check .env file for ARKESEL_API_KEY and MANAGER_PHONE_NUMBER');
    return { 
      success: false, 
      error: 'SMS service is not yet fully configured. Please contact support.' 
    };
  }

  // Sanitize manager phone: Arkesel V2 expects numbers without the leading '+'
  const sanitizedRecipient = managerPhone.replace(/\+/g, '').trim();
  
  const message = `Lawsen Hub: ${customerName} (${customerPhone}) is inquiring about "${itemName}". Please reach out.`;

  try {
    const response = await fetch('https://sms.arkesel.com/api/v2/sms/send', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        sender: senderId,
        message: message,
        recipients: [sanitizedRecipient],
      }),
    });

    const data = await response.json();

    if (response.ok && data.status === 'success') {
      return { success: true };
    } else {
      // Common error: "you are not allowed to use this sender id"
      console.error('[SMS] Arkesel API Error:', data);
      
      let errorMessage = data.message || 'The SMS gateway rejected the request.';
      
      if (errorMessage.toLowerCase().includes('sender id')) {
        errorMessage = `The Sender ID "${senderId}" is not approved for your Arkesel account. Please use an approved Sender ID from your Arkesel dashboard.`;
      }

      return { 
        success: false, 
        error: errorMessage 
      };
    }
  } catch (err) {
    console.error('[SMS] Network or Runtime Error:', err);
    return { 
      success: false, 
      error: 'Failed to connect to the SMS network. Please try again later.' 
    };
  }
}
