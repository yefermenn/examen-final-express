import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const EMAIL_SERVICE = process.env.EMAIL_SERVICE || 'gmail';
const EMAIL_USER = process.env.EMAIL_USER || '';
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD || '';

let transporter = null;

if (EMAIL_USER && EMAIL_PASSWORD) {
    transporter = nodemailer.createTransport({
        service: EMAIL_SERVICE,
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASSWORD
        }
    });

    transporter.verify().then(() => {
    }).catch((err) => {
        console.error('Error: ', err.message);
        transporter = null;
    });
}


export const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};


export const sendOTPEmail = async (email, otp) => {
    const subject = 'Código OTP de Autenticación';
    const text = `Tu código OTP es: ${otp}. Válido por 5 minutos. No lo compartas con nadie.`;
    const html = `
        <div style="font-family: Arial, sans-serif;">
            <h2>Código de verificación (OTP)</h2>
            <p>Tu código es: <strong style="font-size:20px">${otp}</strong></p>
            <p>Válido por 5 minutos.</p>
            <p>No compartas este código con nadie.</p>
        </div>
    `;


        try {
            const info = await transporter.sendMail({
                from: EMAIL_USER,
                to: email,
                subject,
                text,
                html
            });

            console.log('Email enviado:', info.messageId);
            return { success: true, info };
        } catch (error) {
            console.error('Error:', error.message);
        }
    return { success: true, simulated: true };
};
