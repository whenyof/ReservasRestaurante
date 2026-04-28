import { Reserva } from '@/lib/types';
import { formatFecha } from '@/lib/utils';
import { config } from '@/lib/config';

// Envuelve cualquier contenido en el layout común del email
function layout(contenido: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>La Brasería de Martín</title>
</head>
<body style="margin:0;padding:0;background:#0C0A09;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0C0A09;padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#1C1917;border-radius:16px;border:1px solid #44403C;overflow:hidden;">

          <!-- Cabecera -->
          <tr>
            <td style="background:#0C0A09;padding:28px 40px;border-bottom:1px solid #44403C;text-align:center;">
              <p style="margin:0;font-family:Georgia,serif;font-size:11px;letter-spacing:4px;color:#D4A853;text-transform:uppercase;">Restaurante</p>
              <h1 style="margin:6px 0 0;font-family:Georgia,serif;font-size:26px;color:#E7E5E4;font-weight:normal;">La Brasería de Martín</h1>
            </td>
          </tr>

          <!-- Contenido -->
          <tr>
            <td style="padding:36px 40px;">
              ${contenido}
            </td>
          </tr>

          <!-- Pie -->
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #292524;text-align:center;">
              <p style="margin:0;font-family:Helvetica,sans-serif;font-size:11px;color:#57534E;line-height:1.8;">
                Calle Uría 12, Oviedo, Asturias &nbsp;·&nbsp; 985 123 456<br/>
                <a href="mailto:info@braseriamartin.es" style="color:#78716C;text-decoration:none;">info@braseriamartin.es</a>
              </p>
              <p style="margin:12px 0 0;font-family:Helvetica,sans-serif;font-size:10px;color:#44403C;">
                Para cancelar o modificar tu reserva contacta con nosotros antes de 24 horas.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function filaDato(etiqueta: string, valor: string): string {
  return `
  <tr>
    <td style="padding:10px 0;border-bottom:1px solid #292524;">
      <span style="font-family:Helvetica,sans-serif;font-size:11px;text-transform:uppercase;letter-spacing:2px;color:#78716C;">${etiqueta}</span><br/>
      <span style="font-family:Georgia,serif;font-size:15px;color:#E7E5E4;">${valor}</span>
    </td>
  </tr>`;
}

// ── Confirmación al cliente ────────────────────────────────────────────────
export function templateConfirmacionCliente(reserva: Reserva): { asunto: string; html: string } {
  const asunto = `Reserva confirmada ${reserva.numero} — La Brasería de Martín`;

  const html = layout(`
    <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;color:#E7E5E4;font-weight:normal;">Tu reserva está confirmada</h2>
    <p style="margin:0 0 28px;font-family:Helvetica,sans-serif;font-size:14px;color:#A8A29E;line-height:1.6;">
      Hola ${reserva.nombre.split(' ')[0]}, hemos recibido tu reserva correctamente. Te esperamos con mucho gusto.
    </p>

    <!-- Número de reserva destacado -->
    <div style="background:#0C0A09;border:1px solid #D4A853;border-radius:12px;padding:20px;text-align:center;margin-bottom:28px;">
      <p style="margin:0;font-family:Helvetica,sans-serif;font-size:11px;letter-spacing:3px;color:#78716C;text-transform:uppercase;">Número de reserva</p>
      <p style="margin:6px 0 0;font-family:Georgia,serif;font-size:30px;color:#D4A853;">${reserva.numero}</p>
    </div>

    <!-- Detalles -->
    <table width="100%" cellpadding="0" cellspacing="0">
      ${filaDato('Fecha', formatFecha(reserva.fecha))}
      ${filaDato('Hora', `${reserva.hora} h`)}
      ${filaDato('Personas', `${reserva.personas} persona${reserva.personas !== 1 ? 's' : ''}`)}
      ${reserva.zona !== 'Sin preferencia' ? filaDato('Zona preferida', reserva.zona) : ''}
      ${reserva.notas ? filaDato('Notas', reserva.notas) : ''}
    </table>

    <!-- CTA -->
    <div style="text-align:center;margin-top:32px;">
      <a href="${config.siteUrl}"
         style="display:inline-block;background:#D4A853;color:#000;font-family:Helvetica,sans-serif;font-size:13px;font-weight:bold;text-decoration:none;padding:14px 32px;border-radius:8px;">
        Ver mi reserva
      </a>
    </div>

    <p style="margin:28px 0 0;font-family:Helvetica,sans-serif;font-size:13px;color:#78716C;line-height:1.7;">
      Si necesitas cancelar o modificar tu reserva, puedes hacerlo llamándonos al <strong style="color:#A8A29E;">985 123 456</strong> con al menos 24 horas de antelación.
    </p>
  `);

  return { asunto, html };
}

// ── Aviso interno al restaurante ──────────────────────────────────────────
export function templateAvisoAdmin(reserva: Reserva): { asunto: string; html: string } {
  const asunto = `Nueva reserva ${reserva.numero} — ${reserva.fecha} ${reserva.hora}`;

  const html = layout(`
    <h2 style="margin:0 0 20px;font-family:Georgia,serif;font-size:20px;color:#E7E5E4;font-weight:normal;">Nueva reserva recibida</h2>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${filaDato('Número', reserva.numero)}
      ${filaDato('Nombre', reserva.nombre)}
      ${filaDato('Teléfono', reserva.telefono)}
      ${filaDato('Email', reserva.email)}
      ${filaDato('Fecha', formatFecha(reserva.fecha))}
      ${filaDato('Hora', `${reserva.hora} h`)}
      ${filaDato('Personas', reserva.personas.toString())}
      ${filaDato('Zona', reserva.zona)}
      ${reserva.notas ? filaDato('Notas', reserva.notas) : ''}
    </table>
    <a href="${config.siteUrl}/admin"
       style="display:inline-block;margin-top:24px;background:#292524;color:#D4A853;font-family:Helvetica,sans-serif;font-size:13px;text-decoration:none;padding:12px 24px;border-radius:8px;border:1px solid #44403C;">
      Ver en el panel de administración
    </a>
  `);

  return { asunto, html };
}

// ── Cancelación al cliente ─────────────────────────────────────────────────
export function templateCancelacionCliente(reserva: Reserva): { asunto: string; html: string } {
  const asunto = `Reserva ${reserva.numero} cancelada — La Brasería de Martín`;

  const html = layout(`
    <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;color:#E7E5E4;font-weight:normal;">Reserva cancelada</h2>
    <p style="margin:0 0 28px;font-family:Helvetica,sans-serif;font-size:14px;color:#A8A29E;line-height:1.6;">
      Hola ${reserva.nombre.split(' ')[0]}, tu reserva ha sido cancelada. Si has sido tú, no es necesario que hagas nada más. Si no has solicitado esta cancelación, llámanos.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${filaDato('Reserva cancelada', reserva.numero)}
      ${filaDato('Fecha que tenías', formatFecha(reserva.fecha))}
      ${filaDato('Hora', `${reserva.hora} h`)}
    </table>
    <div style="text-align:center;margin-top:32px;">
      <a href="${config.siteUrl}/reservar"
         style="display:inline-block;background:#D4A853;color:#000;font-family:Helvetica,sans-serif;font-size:13px;font-weight:bold;text-decoration:none;padding:14px 32px;border-radius:8px;">
        Hacer una nueva reserva
      </a>
    </div>
  `);

  return { asunto, html };
}

// ── Recordatorio 24h antes ─────────────────────────────────────────────────
export function templateRecordatorio(reserva: Reserva): { asunto: string; html: string } {
  const asunto = `Recordatorio — Tu reserva mañana ${reserva.hora} h — La Brasería de Martín`;

  const html = layout(`
    <h2 style="margin:0 0 6px;font-family:Georgia,serif;font-size:22px;color:#E7E5E4;font-weight:normal;">Te esperamos mañana</h2>
    <p style="margin:0 0 28px;font-family:Helvetica,sans-serif;font-size:14px;color:#A8A29E;line-height:1.6;">
      Este es un recordatorio de tu reserva para mañana. Si necesitas cancelarla, hazlo antes de esta noche.
    </p>
    <table width="100%" cellpadding="0" cellspacing="0">
      ${filaDato('Reserva', reserva.numero)}
      ${filaDato('Fecha', formatFecha(reserva.fecha))}
      ${filaDato('Hora', `${reserva.hora} h`)}
      ${filaDato('Personas', `${reserva.personas} persona${reserva.personas !== 1 ? 's' : ''}`)}
    </table>
    <p style="margin:28px 0 0;font-family:Helvetica,sans-serif;font-size:13px;color:#78716C;">
      Para cancelar llama al <strong style="color:#A8A29E;">985 123 456</strong> o responde a este email.
    </p>
  `);

  return { asunto, html };
}
