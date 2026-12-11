# Tareas — Ecommerce de música

> v1 local · Next.js + TypeScript + Tailwind + Prisma + SQLite
> `[x]` hecho · `[ ]` pendiente

## Ahora

1. Armar el layout de la tienda
2. Portada + listado de productos
3. Detalle de producto y ficha según tipo

## 1. Base del proyecto

- [x] Documentación: alcance, stack, catálogo, admin y modelo de datos
- [x] Proyecto Next.js con TypeScript y Tailwind
- [x] Prisma 7 + SQLite: esquema, migración inicial y seed de categorías
- [x] Cliente Prisma reutilizable y scripts de base de datos
- [x] shadcn/ui y componentes base
- [x] Zod y validaciones compartidas
- [x] `ADMIN_PASSWORD` en variables de entorno
- [x] Helpers de precio (centavos → USD) y slugs
- [x] Commit inicial de la base técnica

## 2. Tienda

- [ ] Layout: header, footer y navegación por categorías
- [ ] Portada con productos destacados
- [ ] Listado `/productos` con filtro por categoría (solo publicados)
- [ ] Detalle `/productos/[slug]` con ficha según tipo
- [x] Productos de ejemplo de los 4 tipos
- [x] Imágenes locales en `/public/uploads` (admin) y `/public/images/seed`
- [ ] Badges de oferta y agotado

## 3. Carrito

- [ ] Estado del carrito (context + localStorage)
- [ ] Agregar, quitar y cambiar cantidad
- [ ] Página `/carrito` con subtotal y total
- [ ] Validar stock al agregar

## 4. Checkout y pedidos

- [ ] Formulario `/checkout` como invitado (datos y dirección)
- [ ] Crear pedido `pendiente` con server action
- [ ] Calcular subtotal, envío y total; copiar nombre/precio por línea
- [ ] Simular pago (una sola vez): `pagado` + descontar stock
- [ ] Cancelar antes de enviar: devolver stock
- [ ] Email de confirmación en consola
- [ ] Página de confirmación del pedido

## 5. Admin

- [x] Login/logout con `ADMIN_PASSWORD` + cookie httpOnly
- [x] Proxy (`proxy.ts`) que protege `/admin`
- [x] Layout con menú lateral
- [x] Componentes: tabla con búsqueda/paginación, badges, formularios, confirmación y mensajes
- [x] Dashboard con conteos, stock bajo y últimos pedidos
- [x] CRUD de categorías (no borrar si tienen productos)
- [x] CRUD de productos: buscar/filtrar, publicar/despublicar, archivar e imágenes (principal + galería)
- [x] Listado con filtros y detalle de pedidos
- [x] Cambio de estado con flujo válido (pendiente → pagado → enviado → entregado / cancelado)

## 6. Cierre

- [x] Reglas de negocio en servidor (publicar, precios, stock, borrado)
- [x] Prueba manual: creación de categoría/producto, publicación bloqueada, pago y cancelación con stock
- [ ] Responsive y pulido visual de la tienda (el admin ya es responsive)
- [x] README de uso (instalar, migrar, seed, admin)
- [ ] Commits por funcionalidad y push

## Fuera de la v1

Stripe real · Resend · login de clientes · variantes · cupones · multi-moneda · búsqueda por artista/género y filtros avanzados · artistas y sellos como entidades · despliegue
