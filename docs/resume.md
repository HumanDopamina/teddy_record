# Resumen del proyecto

Tienda de música (vinilos, merch, CDs y accesorios) con los **vinilos** como producto destacado. Proyecto personal de aprendizaje, con una v1 simple, local y de costo cero.

## Lo que hemos hecho

- **Alcance del MVP y stack** en [README.md](README.md): funcionalidades base, tecnologías y puesta en marcha.
- **Catálogo** en [catalogo.md](catalogo.md): campos comunes y por tipo, ejemplos, funcionalidades, reglas e implementación real.
- **Admin** en [admin.md](admin.md): rutas, autenticación, pantallas, reglas de pedidos, flujo de datos y detalles técnicos.
- **Modelo de datos** en [modelo-datos.md](modelo-datos.md): entidades, relaciones, campos, reglas, decisiones y esquema implementado.
- **Base técnica**: Next.js 16 + React 19 + TypeScript, Tailwind CSS, shadcn/ui (`base-nova`), Prisma 7 + SQLite, Zod y migraciones aplicadas.
- **Panel de administración completo**: login/logout, dashboard, CRUD de categorías, CRUD de productos con imágenes, listado/detalle de pedidos y cambio de estado con control de stock.
- **Seed**: 4 categorías y 4 productos publicados (uno por tipo), sin pedidos, con imágenes locales.

## Decisiones clave

- Todos los productos son nuevos y sin variantes (talla y color son descriptivos).
- Nombre del producto separado del artista.
- Moneda fija: USD; los precios se guardan en centavos.
- Sin clientes registrados: el checkout será como invitado.
- Admin propio dentro de la misma app, con `ADMIN_PASSWORD` y una cookie de sesión firmada (HMAC-SHA256, 12 h).
- Imágenes en `public/uploads/productos`; la base solo guarda la ruta.
- Productos con pedidos se archivan; categorías con productos no se eliminan.
- El stock se descuenta al pasar a `pagado` y se devuelve al cancelar antes de enviarse.
- El cambio de estado de un pedido redirige al detalle con un aviso de éxito.

## Estado y siguiente paso

El panel de administración y la base de datos están listos y verificados (`tsc`, `lint` y `build` pasan). Falta la tienda pública: layout, portada, listado, detalle, carrito, checkout y página de confirmación. El orden de lo hecho y lo pendiente vive en [tareas.md](tareas.md).
