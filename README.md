# ReStock · Marketplace circular B2B + Donaciones

Marketplace en español que conecta empresas con excedentes de inventario y personas que buscan una segunda vida para cada artículo. Las empresas pueden **vender lotes B2B** o **donar stock gratuito**; las personas reservan donaciones con ticket QR y las empresas aprueban las solicitudes desde su panel.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS 4 con sistema de diseño propio (verde bosque `#064E3B`, alabastro, ámbar de urgencia)
- Prisma 6 + PostgreSQL (Supabase) / SQLite for local fallback
- Server Actions para publicar, comprar, reservar y aprobar
- Zod + React Hook Form para formularios
- Radix Dialog + Sonner (toasts) + Lucide + `qrcode.react`

## Puesta en marcha

Requisitos: Node.js 20 o superior y npm.

```bash
# 1. Instalar dependencias (también genera el cliente Prisma)
npm install

# 2. Crear la base de datos local y aplicar la migración
npx prisma migrate dev

# 3. Cargar los datos de demostración
npm run db:seed

# 4. Arrancar en local
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

> Si prefieres partir de cero sin migraciones: `npm run db:push && npm run db:seed`.

## Supabase

La migración equivalente para Supabase está en
`supabase/migrations/20261211170000_restock_schema.sql`. Configura
`DATABASE_URL` con el pooler de Supabase antes de ejecutar `prisma migrate`
o aplica el SQL desde Supabase Studio. La app usa Prisma en el servidor para
que las claves de base de datos nunca lleguen al navegador.

La autenticación usa Supabase Auth con email y contraseña. Para crear las dos
cuentas demo en Auth, configura temporalmente `SUPABASE_SERVICE_ROLE_KEY` y
ejecuta `npm run auth:bootstrap`; esa clave nunca debe ir a Render como variable
`NEXT_PUBLIC_` ni llegar al navegador.

## Render

El blueprint [render.yaml](./render.yaml) define el servicio web, el build de
Next.js y las variables necesarias. En Render configura `DATABASE_URL`,
`NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

## Cuentas de demostración

La autenticación es simulada con una cookie de sesión y un selector de rol en la cabecera ("Modo Empresa" / "Modo Individual").

| Rol | Email | Perfil |
| --- | --- | --- |
| Empresa | `marta@alimentanorte.do` | Marta Ruiz · Alimenta Dominicana SRL (Distrito Nacional) |
| Individual | `lucia@email.com` | Lucía Gómez (Distrito Nacional) |

La sesión por defecto es la empresa de Marta. Al cambiar de modo también cambia la cuenta para que puedas probar ambos flujos al instante.

## Qué puedes probar

- **Inicio** (`/`): hero, contadores de impacto, lotes B2B destacados y donaciones gratuitas.
- **Marketplace** (`/marketplace`): filtros por categoría, provincia, precio en pesos dominicanos y cantidad mínima; ordenación; vista rápida; compra B2B con descuento de stock transaccional.
- **Donaciones** (`/donaciones`): filtros por cercanía y categoría, ventana de recogida, límite por persona, reserva inmediata y ticket QR imprimible.
- **Publicar** (`/publicar`): solo empresas; conmutador venta/donación, campos dinámicos, previsualización en vivo y estimación de impacto.
- **Panel** (`/dashboard`): pestañas según rol.
  - Empresa: publicaciones (pausar/reactivar), solicitudes recibidas (confirmar/rechazar/pedido retirado), compras B2B, analíticas de impacto.
  - Individual: reservas con ticket QR, compras B2B bloqueadas con aviso para activar Modo Empresa, impacto personal.

## Reglas de negocio implementadas

- Un usuario **INDIVIDUAL** no puede comprar lotes B2B: ve un aviso y puede cambiar a Modo Empresa.
- Las donaciones limitan la cantidad por persona (`maxPerPerson`) y no se pueden reservar sin stock.
- Cada reserva genera un **código de recogida único** y un ticket con QR.
- Las reservas de donación quedan `PENDING` hasta que la empresa las aprueba.
- Confirmar/rechazar/retirar se controla por perspectiva (vendedor o comprador) y el stock se restaura al cancelar o rechazar.
- Las compras y reservas descuentan stock dentro de una transacción Prisma.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción |
| `npm run start` | Servir el build |
| `npm run db:migrate` | Aplicar migraciones (`prisma migrate dev`) |
| `npm run db:push` | Sincronizar esquema sin migración |
| `npm run db:seed` | Cargar datos de demostración |
| `npm run db:studio` | Abrir Prisma Studio |

## Estructura

```
prisma/
  schema.prisma        Modelos User, Listing y Transaction
  seed.ts              6 empresas, 6 personas, 21 publicaciones, 15 transacciones
src/
  actions/             Server Actions (auth, listings, transactions)
  app/                 Rutas: /, marketplace, donaciones, publicar, dashboard, listing/[id]
  components/          Navbar, tarjetas, filtros, formularios, tickets y UI
  lib/                 Prisma, sesión, consultas, tipos, validaciones y utilidades
```

## Nota para este entorno

Este equipo no tenía Node.js instalado; se descargó una versión portable en `.tooling/node`. Los comandos deben ejecutarse así:

```bash
export PATH="/Users/david/Documents/Marketplace/.tooling/node/bin:$PATH"
npm run dev
```

El resto de máquinas con Node 20+ puede usar los comandos normales de la sección anterior.
