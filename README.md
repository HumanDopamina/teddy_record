# Teddy Record

Demo de e-commerce para una tienda de música (vinilos, CDs, merch y accesorios), construida con Next.js.

Incluye storefront público y panel de administración para gestionar productos, categorías y pedidos.

## Stack

- **Next.js 16** (App Router, React 19, TypeScript)
- **Prisma 7** + SQLite (`better-sqlite3`)
- **Tailwind CSS 4** + componentes shadcn/ui (Base UI)
- **Zod** para validación

## Funcionalidades

### Tienda
- Home con hero en carrusel de productos destacados.
- Catálogo con filtros (tipo, categoría, stock), búsqueda y orden.
- Detalle de producto con galería e información por tipo (vinilo/CD/merch/accesorio).
- Carrito (estado en cliente).
- Checkout y confirmación de pedido.

### Admin (`/admin`)
- Login por contraseña única (`ADMIN_PASSWORD`).
- Dashboard con resumen.
- CRUD de productos (estado borrador/publicado/archivado, destacado, imagen principal y galería).
- CRUD de categorías.
- Gestión de pedidos y estados.

## Requisitos

- Node.js 20+
- pnpm

## Configuración local

1. Instalar dependencias:

```bash
pnpm install
```

2. Crear el archivo de entorno:

```bash
cp .env.example .env
```

3. Ajustar variables en `.env` (ver sección siguiente).

4. Generar cliente Prisma y preparar la DB:

```bash
pnpm db:generate
pnpm db:migrate
pnpm db:seed
```

5. Levantar el servidor de desarrollo:

```bash
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000).

## Variables de entorno

```env
# SQLite local (ruta relativa a la raíz del proyecto)
DATABASE_URL="file:./dev.db"

# Contraseña del panel de administración (solo servidor)
ADMIN_PASSWORD="cambia-esta-clave"
```

> `ADMIN_PASSWORD` no debe usar prefijo `NEXT_PUBLIC_`: es una credencial de servidor.

## Scripts

- `pnpm dev` — entorno de desarrollo
- `pnpm build` — genera la DB demo y compila para producción
- `pnpm start` — inicia el build de producción
- `pnpm lint` — lint
- `pnpm db:generate` — genera Prisma Client
- `pnpm db:migrate` — ejecuta migraciones en desarrollo
- `pnpm db:seed` — carga datos de ejemplo en la DB local
- `pnpm db:demo` — regenera `prisma/demo.db` (migrations + seed)
- `pnpm db:studio` — abre Prisma Studio

## Datos seed

El seed (`prisma/seed.ts`) carga categorías y productos de ejemplo (vinilos, CDs, merch y accesorios).

- Para actualizar los datos base de la demo, editá `prisma/seed.ts` y ejecutá:

```bash
pnpm db:demo
```

## Deploy en Vercel (demo)

El proyecto está preparado para desplegarse en Vercel como **demo** sin servicios externos.

- Durante el build se ejecuta `pnpm db:demo` para generar una DB base seedada (`prisma/demo.db`).
- En Vercel, la app copia esa DB a `/tmp/demo.db` para permitir escrituras temporales (admin/checkout).
- Los uploads hechos desde el admin en Vercel se guardan temporalmente en `/tmp` y se sirven por `/api/uploads/productos/[filename]`.

### Configuración en Vercel

1. Importar el repositorio.
2. Definir la variable de entorno:
   - `ADMIN_PASSWORD`
3. Deploy.

No se necesita `DATABASE_URL` en Vercel para esta demo (se usa la DB temporal en `/tmp` automáticamente).

### Limitaciones de la demo

- Los cambios realizados en producción (productos/pedidos/uploads creados desde el panel o checkout) son **temporales**.
- Se reinician ante cold start, redeploy o ejecución en otra instancia.
- Los datos persistentes de la demo son los definidos en `prisma/seed.ts`.
