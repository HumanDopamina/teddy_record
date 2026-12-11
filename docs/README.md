# Ecommerce — Documentación

Tienda de música (vinilos, merch, CDs y accesorios) con los **vinilos** como producto destacado. Es un proyecto personal de aprendizaje: la v1 prioriza simplicidad, costo cero y entender cada pieza.

## Estado actual

- **Implementado:** proyecto Next.js, Prisma 7 + SQLite, migraciones, seed, panel de administración completo (login, dashboard, categorías, productos con imágenes, pedidos y stock) y documentación.
- **Pendiente:** tienda pública (portada, listado, detalle), carrito y checkout. El panel ya permite cargar el catálogo que consumirá la tienda.

## 1. Stack de desarrollo (v1)

| Capa | Tecnología | Por qué | Cómo se usa |
|---|---|---|---|
| Base | **Node.js** | Es el entorno que ejecuta JavaScript/TypeScript fuera del navegador. | Next.js y los scripts del proyecto corren sobre Node. |
| Base | **pnpm** | Gestor de paquetes rápido y eficiente en disco. | `pnpm install`, `pnpm dev`, `pnpm build`. |
| Aplicación | **Next.js 16** | Framework full-stack: rutas, renderizado en servidor y lógica de backend en un solo proyecto. El renderizado en servidor ayuda al SEO. | Carpetas de la tienda y del admin (`/admin`). Las Server Actions leen y escriben datos. En Next 16 el middleware se llama `proxy.ts`. |
| Aplicación | **React 19** | Base de componentes y de los formularios progresivos del admin. | `useActionState` en login, formularios y cambio de estado de pedidos. |
| Aplicación | **TypeScript** | Tipado estático: detecta errores en precios, stock y pedidos antes de ejecutar. | Tipos para Producto, Categoría, Pedido y Carrito. Prisma genera tipos desde el esquema. |
| Interfaz | **Tailwind CSS** | Estilos por utilidades: rápido, responsive y sin CSS disperso. | Clases en los componentes; colores y tipografía se definen una sola vez. |
| Interfaz | **shadcn/ui** | Componentes accesibles y listos, copiados al proyecto (no una caja negra). | Estilo `base-nova` sobre `@base-ui/react`: botones, inputs, tablas, diálogos y formularios. |
| Datos | **SQLite** | Base de datos en un archivo, sin servidor ni configuración. | Archivo `dev.db` con productos, categorías, pedidos y líneas de pedido. Se puede borrar y recrear. |
| Datos | **Prisma 7** | ORM con esquema claro, consultas tipadas y migraciones controladas. | `schema.prisma` define los modelos; `prisma migrate` crea la base; el adaptador `better-sqlite3` conecta Prisma Client. |
| Validación | **Zod** | Valida los formularios y las reglas de negocio en el servidor. | Esquemas de producto y categoría en `lib/admin/validation.ts`. |
| Servicios simulados | **Pago simulado** | Permite aprender el checkout sin cuentas ni tarjetas. | El checkout creará el pedido como `pendiente`; desde el admin se pasa a `pagado`. |
| Servicios simulados | **Emails en consola** | Cero servicios externos; el foco está en el flujo del pedido. | Cada cambio de estado del pedido imprime el resumen en la terminal. |
| Servicios simulados | **Imágenes locales** | Lo más simple: no hay que configurar almacenamiento. | Se guardan en `public/uploads/productos` y la base solo guarda la ruta. |
| Herramientas | **Git + GitHub** | Historial y respaldo; permite volver atrás. | Un commit por funcionalidad y push al repositorio. |
| Herramientas | **VS Code** | Editor con buen soporte para TypeScript, Tailwind y Prisma. | Extensiones: Prisma, Tailwind CSS IntelliSense, ESLint y Prettier. |

### Cómo encajan las piezas

```
Cliente → Next.js (páginas + server actions) → Prisma → SQLite
                     ↓
              Imágenes en /public
              Emails en la consola
```

### Flujo de una compra en la v1

> La tienda y el checkout todavía no están implementados; este es el flujo objetivo.

1. El cliente entra a `/productos` y Next.js pide los productos publicados a Prisma.
2. Abre `/productos/[slug]` y ve la ficha técnica según el tipo de producto.
3. Agrega productos al carrito.
4. En `/checkout` deja sus datos y se crea el pedido como `pendiente`.
5. "Simular pago" marca el pedido como `pagado` y descuenta el stock.
6. La confirmación se imprime en la consola.
7. En `/admin/pedidos` se puede ver y cambiar el estado del pedido.

## 2. Alcance del MVP (v1)

1. **Catálogo**: listado de productos + página de detalle (imagen, precio, descripción, stock simple). *Pendiente en la tienda; el admin ya carga los datos.*
2. **Carrito**: agregar/quitar, ver subtotal y total. *Pendiente.*
3. **Checkout**: datos del cliente + dirección, sin registro obligatorio (guest checkout). *Pendiente.*
4. **Pago**: una sola pasarela simulada al inicio. *Pendiente; el admin ya aplica el cambio a `pagado` y el stock.*
5. **Pedidos**: se guarda el pedido y el cliente recibe un email de confirmación (simulado en consola). *El modelo y el admin están listos; falta el alta desde el checkout.*
6. **Admin básico**: crear/editar productos y ver/cambiar estado de pedidos. *Implementado y ampliado con categorías, imágenes, búsqueda, filtros y dashboard.*

## 3. Fuera del alcance de la v1

Stripe real, Supabase u otro servicio en la nube, Resend, login de clientes, variantes, cupones, multi-moneda y despliegue. Se agregan en fases posteriores sin rehacer lo anterior.

## 5. Puesta en marcha

Todo se ejecuta desde `my-app`:

```bash
pnpm install
pnpm db:migrate     # aplica las migraciones de Prisma
pnpm db:seed        # 4 categorías + 4 productos de ejemplo
pnpm seed:images    # genera las imágenes de ejemplo (solo si faltan)
pnpm dev            # http://localhost:3000/admin
```

- `ADMIN_PASSWORD` debe existir en `.env` (en local, `admin`). Hay un `.env.example` como referencia.
- La base es `my-app/dev.db`; se puede borrar y volver a crear con las migraciones y el seed.
- Para probar la build de producción: `pnpm build` y `pnpm start`.

## 6. Documentos

- [Tareas](tareas.md)
- [Catálogo](catalogo.md)
- [Admin](admin.md)
- [Modelo de datos](modelo-datos.md)
- [Resumen](resume.md)
