// Implementación de email con Resend
// Instalación: npm install resend
// Documentación: resend.com/docs

import { config } from '@/lib/config';

interface EnvioParams {
  to: string;
  subject: string;
  html: string;
}

export async function enviarConResend({ to, subject, html }: EnvioParams): Promise<void> {
  // webpackIgnore impide que el bundler intente resolver este módulo en build time.
  // Se resuelve en runtime: si resend está instalado funciona, si no lanza error (capturado arriba).
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { Resend } = await import(/* webpackIgnore: true */ 'resend' as any);
  const resend = new Resend(process.env.RESEND_API_KEY);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (resend as any).emails.send({
    from: `${config.email.fromName} <${config.email.from}>`,
    to,
    subject,
    html,
  });

  if (error) {
    throw new Error(`Resend: ${(error as { message: string }).message}`);
  }
}
