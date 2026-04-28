// Implementación de email con cualquier servidor SMTP (Brevo, Gmail, Mailgun…)
// Instalación: npm install nodemailer @types/nodemailer
// Documentación: nodemailer.com

import { config } from '@/lib/config';

interface EnvioParams {
  to: string;
  subject: string;
  html: string;
}

export async function enviarConSMTP({ to, subject, html }: EnvioParams): Promise<void> {
  // webpackIgnore: el módulo se resuelve en runtime, no en build time.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nodemailer = await import(/* webpackIgnore: true */ 'nodemailer' as any);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const transporter = (nodemailer as any).createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: `"${config.email.fromName}" <${config.email.from}>`,
    to,
    subject,
    html,
  });
}
