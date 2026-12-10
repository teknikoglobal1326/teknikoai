import nodemailer from 'nodemailer';
import { env } from '../config/env';

let transporter: nodemailer.Transporter | null = null;

function getTransporter(): nodemailer.Transporter | null {
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: {
        user: env.smtp.user,
        pass: env.smtp.pass,
      },
    });
  }
  return transporter;
}

export async function sendEmail(options: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ sent: boolean; info?: string }> {
  const mailer = getTransporter();
  if (!mailer) {
    console.log(`[Email Simulated -> ${options.to}] Subject: ${options.subject}`);
    return { sent: false, info: 'SMTP not configured; email logged locally' };
  }

  try {
    const result = await mailer.sendMail({
      from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    });
    return { sent: true, info: result.messageId };
  } catch (err) {
    console.error('[Email Error]', (err as Error).message);
    return { sent: false, info: (err as Error).message };
  }
}

export async function sendAdmissionConfirmationEmail(params: {
  to: string;
  studentName: string;
  enrollmentId: string;
  courseName: string;
  batchName?: string;
}) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 8px; overflow: hidden;">
      <div style="background: #0f2547; color: #ffffff; padding: 24px;">
        <h2 style="margin: 0;">Admission Confirmed!</h2>
        <p style="margin: 4px 0 0; color: #cbd5e1;">${env.smtp.fromName}</p>
      </div>
      <div style="padding: 24px; color: #1e293b;">
        <p>Dear <strong>${params.studentName}</strong>,</p>
        <p>Congratulations! Your admission has been approved and converted into an official enrollment.</p>
        <div style="background: #f8fafc; border-left: 4px solid #f97316; padding: 16px; margin: 16px 0;">
          <p style="margin: 4px 0;"><strong>Enrollment ID:</strong> ${params.enrollmentId}</p>
          <p style="margin: 4px 0;"><strong>Course:</strong> ${params.courseName}</p>
          ${params.batchName ? `<p style="margin: 4px 0;"><strong>Assigned Batch:</strong> ${params.batchName}</p>` : ''}
        </div>
        <p>You can log in to the Student Portal using your registered email address to view your schedule, attendance, and fee details.</p>
      </div>
    </div>
  `;
  return sendEmail({
    to: params.to,
    subject: `Admission Confirmed – ${params.courseName} (${params.enrollmentId})`,
    html,
  });
}
