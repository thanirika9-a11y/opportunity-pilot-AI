const nodemailer = require('nodemailer');

// Setup Nodemailer transporter
// You will need to provide EMAIL_USER and EMAIL_PASS in the .env file
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

exports.sendBroadcast = async (req, res) => {
  try {
    const { platform, subject, message, targetAudience } = req.body;

    // Simulate finding users based on targetAudience
    const mockEmails = ['thanirika9@gmail.com']; 

    if (platform.includes('email')) {
      if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[Email Mock] To: ${mockEmails.join(',')} | Subject: ${subject || 'Broadcast'} | Message: ${message}`);
        console.log(`[Notice] To send real emails, add EMAIL_USER and EMAIL_PASS to server/.env`);
      } else {
        const mailOptions = {
          from: `"OpportunityPilot AI" <${process.env.EMAIL_USER}>`,
          to: mockEmails.join(','), // Send to all mocked emails
          subject: subject || "OpportunityPilot Notification",
          text: message,
          html: `<div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                   <h2 style="color: #6366f1;">OpportunityPilot AI</h2>
                   <p style="white-space: pre-wrap;">${message}</p>
                   <br>
                   <p style="font-size: 12px; color: #888;">This is an automated broadcast message.</p>
                 </div>`
        };

        await transporter.sendMail(mailOptions);
      }
    }

    if (platform.includes('whatsapp')) {
      // Mock WhatsApp broadcast for hackathon scope
      console.log(`[WhatsApp Broadcast] To: ${targetAudience} | Message: ${message}`);
      // Wait a moment to simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    res.json({ success: true, message: 'Broadcast sent successfully!' });
  } catch (error) {
    console.error('Broadcast Error:', error);
    res.status(500).json({ error: 'Failed to send broadcast' });
  }
};
