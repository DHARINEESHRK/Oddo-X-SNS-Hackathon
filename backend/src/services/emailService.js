/**
 * Email Service
 * Send emails using Nodemailer
 */
const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

/**
 * Send an email
 * @param {Object} options - Email options
 * @param {string} options.to - Recipient email
 * @param {string} options.subject - Email subject
 * @param {string} options.text - Plain text content
 * @param {string} options.html - HTML content
 */
async function sendEmail({ to, subject, text, html }) {
    try {
        // Check if email is configured
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.log('Email not configured. Would have sent:', { to, subject });
            return { success: true, message: 'Email skipped (not configured)' };
        }

        const mailOptions = {
            from: `"GlobeTrotter" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
            to,
            subject,
            text,
            html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);

        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email send error:', error);
        throw error;
    }
}

/**
 * Send trip reminder email
 */
async function sendTripReminder(user, trip) {
    const daysUntil = Math.ceil((new Date(trip.start_date) - new Date()) / (1000 * 60 * 60 * 24));

    return sendEmail({
        to: user.email,
        subject: `Your trip "${trip.name}" starts in ${daysUntil} days!`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #3B82F6;">Trip Reminder 🌍</h2>
                <p>Hi ${user.full_name},</p>
                <p>Your trip <strong>${trip.name}</strong> is coming up in <strong>${daysUntil} days</strong>!</p>
                <p><strong>Dates:</strong> ${trip.start_date} to ${trip.end_date}</p>
                <p><a href="${process.env.FRONTEND_URL}/trips/${trip.id}" 
                      style="background: #3B82F6; color: white; padding: 10px 20px; 
                             text-decoration: none; border-radius: 5px; display: inline-block;">
                    View Itinerary
                </a></p>
                <p>Have a great trip!</p>
                <p>The GlobeTrotter Team</p>
            </div>
        `
    });
}

/**
 * Send welcome email
 */
async function sendWelcomeEmail(user) {
    return sendEmail({
        to: user.email,
        subject: 'Welcome to GlobeTrotter! 🌍',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #3B82F6;">Welcome to GlobeTrotter! 🌍</h2>
                <p>Hi ${user.full_name},</p>
                <p>Thanks for joining GlobeTrotter - your personal travel planning companion!</p>
                <p>Here's what you can do:</p>
                <ul>
                    <li>Plan multi-city trips with detailed itineraries</li>
                    <li>Track your travel budget</li>
                    <li>Discover amazing destinations and activities</li>
                    <li>Share trips with friends and family</li>
                    <li>Connect with fellow travelers</li>
                </ul>
                <p><a href="${process.env.FRONTEND_URL}/create-trip" 
                      style="background: #3B82F6; color: white; padding: 10px 20px; 
                             text-decoration: none; border-radius: 5px; display: inline-block;">
                    Plan Your First Trip
                </a></p>
                <p>Happy Travels!</p>
                <p>The GlobeTrotter Team</p>
            </div>
        `
    });
}

module.exports = {
    sendEmail,
    sendTripReminder,
    sendWelcomeEmail
};
