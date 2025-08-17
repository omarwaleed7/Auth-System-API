const nodemailer = require("nodemailer");

/**
 * Sends an email using nodemailer.
 *
 * @async
 * @param {Object} mailOptions - Options for sending the email.
 * @throws {Error} Throws an error if sending fails.
 *
 */
const sendEmail = async (mailOptions) => {
  const { to, subject, html } = mailOptions;

  try {
    // Create a transporter using SMTP configuration from environment variables
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT, 10),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: `"My App" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

module.exports = { sendEmail };
