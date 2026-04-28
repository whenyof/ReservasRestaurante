// Punto de entrada del sistema de email.
// Detecta automáticamente qué proveedor usar según las variables de entorno.
// Si no hay ninguno configurado, imprime en consola y continúa sin error.

import { Reserva } from '@/lib/types';
import { config } from '@/lib/config';
import {
  templateConfirmacionCliente,
  templateAvisoAdmin,
  templateCancelacionCliente,
  templateRecordatorio,
} from './templates';

interface EnvioParams {
  to: string;
  subject: string;
  html: string;
}

async function enviar({ to, subject, html }: EnvioParams): Promise<void> {
  if (!config.email.activo) {
    console.log(`[Email] Sin configurar — se omite envío a ${to}: "${subject}"`);
    return;
  }

  try {
    if (config.email.proveedor === 'resend') {
      const { enviarConResend } = await import('./providers/resend');
      await enviarConResend({ to, subject, html });
    } else {
      const { enviarConSMTP } = await import('./providers/smtp');
      await enviarConSMTP({ to, subject, html });
    }
    console.log(`[Email] Enviado a ${to}: "${subject}"`);
  } catch (err) {
    // El fallo de email nunca bloquea la reserva
    console.error(`[Email] Error al enviar a ${to}:`, err);
  }
}

// ── API pública ──────────────────────────────────────────────────────────────

// Llamar cuando se crea una reserva
export async function enviarConfirmacion(reserva: Reserva): Promise<void> {
  const { asunto, html } = templateConfirmacionCliente(reserva);
  await enviar({ to: reserva.email, subject: asunto, html });

  // Aviso al restaurante
  if (config.email.admin) {
    const admin = templateAvisoAdmin(reserva);
    await enviar({ to: config.email.admin, subject: admin.asunto, html: admin.html });
  }
}

// Llamar cuando se cancela una reserva
export async function enviarCancelacion(reserva: Reserva): Promise<void> {
  const { asunto, html } = templateCancelacionCliente(reserva);
  await enviar({ to: reserva.email, subject: asunto, html });
}

// Llamar 24h antes mediante un cron job o llamada manual
export async function enviarRecordatorio(reserva: Reserva): Promise<void> {
  const { asunto, html } = templateRecordatorio(reserva);
  await enviar({ to: reserva.email, subject: asunto, html });
}
