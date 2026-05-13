/**
 * Vercel Serverless Function: Subscribe to Hardware Thinking Newsletter
 * Endpoint: /api/subscribe
 * Method: POST
 * Body: { email: "user@example.com" }
 */

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body;

  // Validate email
  if (!email || !email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
    return res.status(400).json({ error: 'Invalid email address' });
  }

  // Get environment variables
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;

  if (!apiKey || !audienceId) {
    console.error('Missing Mailchimp environment variables');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // Extract server prefix from API key (format: key-prefix)
  const serverPrefix = apiKey.split('-')[1];
  if (!serverPrefix) {
    console.error('Invalid API key format');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // Mailchimp API endpoint
  const mailchimpUrl = `https://${serverPrefix}.api.mailchimp.com/3.0/lists/${audienceId}/members`;

  // Prepare subscriber data
  const subscriberData = {
    email_address: email,
    status: 'subscribed',
    tags: ['website-subscriber']
  };

  try {
    // Make request to Mailchimp API
    const response = await fetch(mailchimpUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(subscriberData)
    });

    const data = await response.json();

    // Handle different response scenarios
    if (response.ok) {
      // Successfully subscribed
      return res.status(200).json({
        success: true,
        message: 'Successfully subscribed to Hardware Thinking newsletter',
        email: email
      });
    } else if (response.status === 400 && data.title === 'Member Exists') {
      // Email already subscribed
      return res.status(200).json({
        success: true,
        message: 'Email already subscribed',
        email: email
      });
    } else {
      // Other error from Mailchimp
      console.error('Mailchimp error:', data);
      return res.status(400).json({
        error: data.detail || 'Failed to subscribe',
        title: data.title
      });
    }
  } catch (error) {
    console.error('Subscription error:', error.message);
    return res.status(500).json({
      error: 'Failed to process subscription',
      details: error.message
    });
  }
}
