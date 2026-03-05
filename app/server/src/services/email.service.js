const { Resend } = require('resend');

const resend = new Resend(process.env.RESEND_API_KEY || 're_dummy');

class EmailService {
    /**
     * Send verification OTP email
     * @param {string} to email address
     * @param {string} otp 6-digit OTP
     */
    async sendVerificationOtp(to, otp) {
        if (process.env.EMAIL_ENABLED !== 'true') {
            console.log(`[DEV_ONLY] Email disabled. Verification OTP for ${to}: ${otp}`);
            return { id: 'dev-skip' };
        }

        try {
            const { data, error } = await resend.emails.send({
                from: 'ShikhshaPath <noreply@shikhshapath.in>',
                to,
                subject: 'Verify your ShikhshaPath account',
                html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
            <h2 style="color: #4f46e5;">Welcome to ShikhshaPath!</h2>
            <p>Thank you for registering. Please use the following OTP to verify your email address:</p>
            <div style="font-size: 32px; font-weight: bold; padding: 10px; background: #f3f4f6; text-align: center; border-radius: 5px; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This OTP will expire in 10 minutes. If you did not request this, please ignore this email.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #6b7280;">&copy; 2026 ShikhshaPath.in - Empowering GSEB Students</p>
          </div>
        `,
            });

            if (error) {
                console.error('Resend Error:', error);
                throw new Error('Failed to send verification email');
            }

            return data;
        } catch (err) {
            console.error('Email Service Error:', err);
            throw err;
        }
    }

    /**
     * Send password reset OTP email
     * @param {string} to email address
     * @param {string} otp 6-digit OTP
     */
    async sendPasswordResetOtp(to, otp) {
        if (process.env.EMAIL_ENABLED !== 'true') {
            console.log(`[DEV_ONLY] Email disabled. Reset OTP for ${to}: ${otp}`);
            return { id: 'dev-skip' };
        }

        try {
            const { data, error } = await resend.emails.send({
                from: 'ShikhshaPath <noreply@shikhshapath.in>',
                to,
                subject: 'Reset your password',
                html: `
          <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 5px;">
            <h2 style="color: #4f46e5;">Password Reset</h2>
            <p>You requested to reset your password. Please use the following OTP to complete the process:</p>
            <div style="font-size: 32px; font-weight: bold; padding: 10px; background: #f3f4f6; text-align: center; border-radius: 5px; letter-spacing: 5px; margin: 20px 0;">
              ${otp}
            </div>
            <p>This OTP will expire in 10 minutes. If you did not request this, please ignore this email.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
            <p style="font-size: 12px; color: #6b7280;">&copy; 2026 ShikhshaPath.in - Empowering GSEB Students</p>
          </div>
        `,
            });

            if (error) {
                console.error('Resend Error:', error);
                throw new Error('Failed to send reset email');
            }

            return data;
        } catch (err) {
            console.error('Email Service Error:', err);
            throw err;
        }
    }
}

module.exports = new EmailService();
