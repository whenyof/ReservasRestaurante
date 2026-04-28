# ReservasRestaurante

Sistema completo de gestión de reservas para restaurante, listo para personalizar y desplegar. Construido con Next.js 16, TypeScript y Tailwind CSS.

**Demo:** funciona 100% desde el primer `npm run dev` sin configurar nada. Las integraciones (email y base de datos) se activan rellenando un fichero de entorno.

---

## Capturas

| Landing | Reservar | Dashboard admin |
|---------|----------|-----------------|
| Hero con carta y galería | Formulario 3 pasos con disponibilidad real | KPIs + mapa de mesas en tiempo real |

---

## Páginas incluidas

| Ruta | Descripción |
|------|-------------|
| `/` | Landing pública — hero, carta, galería, CTA |
| `/reservar` | Formulario en 3 pasos — calendario, franjas horarias con disponibilidad real, datos y confirmación |
| `/confirmacion/[id]` | Confirmación con número de reserva y QR placeholder |
| `/admin` | Dashboard — KPIs, mapa de mesas interactivo, reservas del día |
| `/admin/reservas` | Tabla completa con filtros, paginación y cambio de estado |
| `/admin/mesas` | Mapa visual del restaurante — estados por hora, bloqueo de mesas |
| `/admin/calendario` | Vista semanal con bloques posicionados por hora |
| `/admin/estadisticas` | Gráficos analíticos con Recharts (barras, donuts, heatmap) |

---

## Inicio rápido

```bash
git clone https://github.com/whenyof/ReservasRestaurante.git
cd ReservasRestaurante
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

El panel de administración está en [http://localhost:3000/admin](http://localhost:3000/admin).  
Accede con cualquier credencial (login decorativo).

---

## Personalización basica

Antes de usar en producción, cambia estos valores en el código:

| Archivo | Qué cambiar |
|---------|-------------|
| `app/page.tsx` | Nombre del restaurante, dirección, teléfono, carta, horarios |
| `app/layout.tsx` | `<title>` y `<description>` del sitio |
| `lib/data.ts` | `MESAS` — número, zona, capacidad y posición de cada mesa |
| `app/globals.css` | `--dorado: #D4A853` — color principal de la marca |
| `components/landing/Footer.tsx` | Redes sociales, legal, contacto |

---

## Activar email de confirmación

Copia el fichero de entorno y rellena solo la sección de email:

```bash
cp .env.example .env.local
```

### Opción A — Resend (recomendado, gratis hasta 100 emails/día)

```bash
npm install resend
```

```env
RESEND_API_KEY="re_xxxxxxxxxxxxxxxxxxxx"
EMAIL_FROM="reservas@tudominio.com"
EMAIL_FROM_NAME="Tu Restaurante"
EMAIL_ADMIN="admin@tudominio.com"
```

### Opción B — SMTP (Brevo, Gmail, Mailgun…)

```bash
npm install nodemailer @types/nodemailer
```

```env
SMTP_HOST="smtp-relay.brevo.com"
SMTP_PORT="587"
SMTP_USER="tucorreo@gmail.com"
SMTP_PASS="tu-clave-smtp"
EMAIL_FROM="reservas@tudominio.com"
EMAIL_ADMIN="admin@tudominio.com"
```

El sistema detecta automáticamente qué proveedor usar. Si ninguno está configurado, los emails se omiten sin error.

---

## Activar base de datos

Sin base de datos las reservas se guardan en memoria (se pierden al reiniciar). Para producción real:

### 1. Elige proveedor (los tres son gratuitos para empezar)

- **Supabase** — [supabase.com](https://supabase.com) → New project → Settings → Database → Connection string
- **Neon** — [neon.tech](https://neon.tech) → New project → Connection string
- **Railway** — [railway.app](https://railway.app) → PostgreSQL → Connect URL

### 2. Configura y migra

```bash
npm install prisma @prisma/client
```

```env
DATABASE_URL="postgresql://user:pass@host:5432/dbname"
```

```bash
npx prisma migrate dev --name init   # crea las tablas
npx prisma db seed                   # carga las mesas del restaurante
```

### 3. Activa la DB en el código

En cada fichero de `app/api/`, busca los comentarios `// Memoria:` y `// DB:` y haz el intercambio. Hay exactamente una línea que comentar y una que descomentar por fichero.

---

## Recordatorios automáticos

El endpoint `POST /api/emails/recordatorios` envía recordatorio a los clientes con reserva confirmada para el día siguiente. Conéctalo a Vercel Cron añadiendo `vercel.json`:

```json
{
  "crons": [
    { "path": "/api/emails/recordatorios", "schedule": "0 10 * * *" }
  ]
}
```

Protégelo con un token secreto:

```env
CRON_SECRET="una-clave-aleatoria-larga"
```

---

## Desplegar en Vercel

```bash
npx vercel --prod
```

O conecta el repositorio desde el dashboard de Vercel. No requiere configuración adicional — añade las variables de entorno en *Settings → Environment Variables*.

---

## Stack técnico

| Tecnología | Uso |
|------------|-----|
| Next.js 16 | Framework — App Router, API Routes, SSR |
| TypeScript | Tipado estricto en todo el proyecto |
| Tailwind CSS v4 | Estilos |
| Recharts | Gráficos en el panel de estadísticas |
| Lucide React | Iconos |
| React Context | Estado global en memoria (sin localStorage) |
| Prisma | ORM para la base de datos (opcional) |
| Resend / Nodemailer | Email (opcional, cualquiera de los dos) |

---

## Estructura del proyecto

```
app/
├── page.tsx                     Landing pública
├── reservar/page.tsx            Formulario de reserva
├── confirmacion/[id]/page.tsx   Confirmación
└── admin/
    ├── layout.tsx               Login + layout del panel
    ├── page.tsx                 Dashboard
    ├── reservas/page.tsx        Tabla de reservas
    ├── mesas/page.tsx           Mapa visual
    ├── calendario/page.tsx      Vista semanal
    └── estadisticas/page.tsx    Analítica

app/api/
├── disponibilidad/route.ts      GET franja horarias libres
├── reservas/route.ts            GET lista / POST crear
├── reservas/[id]/route.ts       GET / PATCH / DELETE
└── emails/recordatorios/route.ts POST recordatorios

contexts/ReservaContext.tsx       Estado global + toasts
lib/
├── types.ts                     Interfaces TypeScript
├── data.ts                      Mesas y generador de reservas ficticias
├── utils.ts                     Disponibilidad, asignación de mesa, helpers
├── config.ts                    Detección de integraciones activas
├── email/                       Sistema de email modular
│   ├── index.ts
│   ├── templates.ts
│   └── providers/resend.ts + smtp.ts
└── db/                          Capa de base de datos (Prisma)
    ├── client.ts
    └── reservas.ts

prisma/
├── schema.prisma                Esquema PostgreSQL
└── seed.ts                      Seed inicial de mesas

.env.example                     Plantilla de variables de entorno
CONFIGURACION.md                 Guía detallada paso a paso
```

---

## Lógica de disponibilidad

La función `calcularDisponibilidad` en `lib/utils.ts` calcula en tiempo real qué franjas horarias tienen mesas libres para la fecha y número de personas indicados. Verifica solapamientos de reservas (inicio + 90 min de duración) y descarta mesas con capacidad insuficiente. La asignación automática elige siempre la mesa más pequeña que cumpla la capacidad y la zona preferida, sin posibilidad de doble reserva.

---

## Licencia

MIT — libre para uso personal y comercial.
