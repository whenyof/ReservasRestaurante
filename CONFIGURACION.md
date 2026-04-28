# Guía de configuración — La Brasería de Martín

Este sistema funciona desde el primer momento sin configurar nada.  
Las integraciones (email y base de datos) se activan rellenando variables de entorno.

---

## Paso 1 — Crear el archivo de entorno

```bash
cp .env.example .env.local
```

Abre `.env.local` y rellena solo las secciones que quieras activar.

---

## Paso 2 — Emails de confirmación (opcional pero recomendado)

Elige **uno** de estos proveedores. El sistema lo detecta automáticamente.

### Opción A — Resend (recomendado)

**Por qué:** 100 emails/día gratis, configuración en 2 minutos, funciona perfecto con Vercel.

1. Entra en [resend.com](https://resend.com) y crea una cuenta gratuita
2. Ve a **API Keys** → **Create API Key**
3. Copia la clave y pégala en `.env.local`:

```
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxx"
EMAIL_FROM="reservas@tudominio.com"
EMAIL_FROM_NAME="La Brasería de Martín"
EMAIL_ADMIN="tu@email.com"
```

4. Instala el paquete:

```bash
npm install resend
```

5. En Resend, ve a **Domains** y verifica tu dominio (o usa el dominio de prueba que te dan para empezar).

---

### Opción B — Brevo (antes Sendinblue)

**Por qué:** 300 emails/día gratis, tiene versión SMTP que funciona con cualquier hosting.

1. Entra en [brevo.com](https://brevo.com) y crea una cuenta
2. Ve a **SMTP & API** → **SMTP** → copia los datos
3. En `.env.local`:

```
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT="587"
SMTP_USER="tucorreo@gmail.com"
SMTP_PASS="tu-clave-smtp-de-brevo"
EMAIL_FROM="reservas@tudominio.com"
EMAIL_FROM_NAME="La Brasería de Martín"
EMAIL_ADMIN="tu@email.com"
```

4. Instala el paquete:

```bash
npm install nodemailer @types/nodemailer
```

---

### Opción C — Gmail con contraseña de aplicación

**Por qué:** Útil para una prueba rápida. No recomendado para producción (límite de 500 emails/día).

1. Ve a tu cuenta Google → **Seguridad** → **Verificación en 2 pasos** (actívala si no está)
2. Baja hasta **Contraseñas de aplicaciones** → elige "Correo" y "Otro" → genera
3. Copia las 16 letras que aparecen
4. En `.env.local`:

```
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="tucorreo@gmail.com"
SMTP_PASS="xxxx xxxx xxxx xxxx"
EMAIL_FROM="tucorreo@gmail.com"
EMAIL_FROM_NAME="La Brasería de Martín"
EMAIL_ADMIN="tucorreo@gmail.com"
```

5. Instala:

```bash
npm install nodemailer @types/nodemailer
```

---

## Paso 3 — Base de datos (opcional)

Sin base de datos, las reservas se guardan en memoria: funcionan mientras el servidor está arriba pero se pierden al reiniciar. Para producción real necesitas una base de datos.

### Opción A — Supabase (gratuito, recomendado)

1. Entra en [supabase.com](https://supabase.com) → **New project**
2. Espera 2 minutos a que arranque
3. Ve a **Settings** → **Database** → **Connection string** → copia la URI de "Transaction pooler"
4. En `.env.local`:

```
DATABASE_URL="postgresql://postgres.xxxx:PASSWORD@aws-0-eu-central-1.pooler.supabase.com:6543/postgres"
```

5. Instala Prisma y configura la base de datos:

```bash
npm install prisma @prisma/client
npx prisma migrate dev --name init
npx prisma db seed
```

El último comando carga las 20 mesas del restaurante en la base de datos.

---

### Opción B — Neon (gratuito, serverless)

1. Entra en [neon.tech](https://neon.tech) → **New project**
2. Copia el **Connection string** (asegúrate de elegir el modo "Pooled")
3. En `.env.local`:

```
DATABASE_URL="postgresql://user:pass@ep-xxx.eu-central-1.aws.neon.tech/neondb?sslmode=require"
```

4. Mismo procedimiento que Supabase desde el paso 5.

---

### Opción C — Railway ($5/mes después de prueba)

1. Entra en [railway.app](https://railway.app) → **New project** → **PostgreSQL**
2. Haz clic en la base de datos → **Connect** → copia **Postgres Connection URL**
3. En `.env.local`:

```
DATABASE_URL="postgresql://postgres:PASSWORD@HOST:PORT/railway"
```

4. Mismo procedimiento desde el paso 5.

---

### Cómo activar Prisma en el código

Una vez configurada la DB y ejecutadas las migraciones, hay dos cambios a hacer en el código:

1. **En las rutas API** (`app/api/reservas/route.ts`, etc.):  
   Cada archivo tiene comentarios con `// DB:` y `// Memoria:`.  
   Comenta las líneas de "Memoria" y descomenta las de "DB".

2. **En el context de React** (`contexts/ReservaContext.tsx`):  
   Cambia `crearReserva` para que llame a `POST /api/reservas` en lugar de actualizar el state directamente.  
   (Ver ejemplo en el archivo `contexts/ReservaContext.tsx`, sección comentada al final.)

---

## Paso 4 — Recordatorios automáticos (opcional)

El endpoint `POST /api/emails/recordatorios` envía un recordatorio 24h antes a cada cliente confirmado.

### En Vercel (gratis con el plan Hobby)

Añade esto a `vercel.json` en la raíz del proyecto:

```json
{
  "crons": [
    {
      "path": "/api/emails/recordatorios",
      "schedule": "0 10 * * *"
    }
  ]
}
```

Esto lo llama automáticamente cada día a las 10:00 UTC (12:00 en España en verano).

Añade también a `.env.local`:

```
CRON_SECRET="una-clave-secreta-larga-aleatoria"
```

Y en Vercel Dashboard → tu proyecto → **Settings** → **Environment Variables**, añade la misma clave.

---

## Paso 5 — Desplegar en Vercel

```bash
npx vercel --prod
```

O conecta el repositorio en [vercel.com](https://vercel.com):

1. **New project** → importa el repositorio de GitHub
2. Framework: **Next.js** (lo detecta solo)
3. En **Environment Variables** añade las mismas variables de `.env.local`
4. **Deploy**

---

## Resumen rápido

| Qué quieres | Qué necesitas hacer |
|-------------|---------------------|
| Solo probar en local | `npm run dev` — listo |
| Emails de confirmación | Paso 2 (elige proveedor) |
| Reservas persistentes | Paso 3 (elige DB) + migraciones |
| Recordatorios automáticos | Paso 4 (Vercel Cron) |
| Publicar online | Paso 5 (Vercel) |

---

## Estructura de archivos relevantes

```
.env.example                   ← plantilla de variables de entorno
lib/
  config.ts                    ← detecta qué está configurado
  email/
    index.ts                   ← punto de entrada — llama a confirmación, cancelación, recordatorio
    templates.ts               ← plantillas HTML de los emails
    providers/
      resend.ts                ← implementación con Resend
      smtp.ts                  ← implementación con Nodemailer/SMTP
  db/
    client.ts                  ← cliente Prisma singleton
    reservas.ts                ← funciones CRUD para la base de datos
prisma/
  schema.prisma                ← esquema de la base de datos
  seed.ts                      ← carga las mesas iniciales
app/api/
  disponibilidad/route.ts      ← GET franjas horarias libres
  reservas/route.ts            ← GET lista / POST crear
  reservas/[id]/route.ts       ← GET / PATCH / DELETE por ID
  emails/recordatorios/route.ts ← POST enviar recordatorios del día siguiente
```
