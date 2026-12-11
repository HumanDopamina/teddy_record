# Admin

Panel privado para gestionar la tienda: productos, categorías y pedidos. Vive dentro de la **misma aplicación Next.js** y usa la **misma base de datos SQLite** (vía Prisma) que ve el cliente.

> Documento de la v1. Las reglas del catálogo se detallan en [catalogo.md](catalogo.md).
> El panel ya está implementado en `my-app`; este documento describe cómo funciona y las decisiones tomadas.
> Para aprender a leer el código del panel, ver [Guía para entender el panel admin](guias/guia-panel-admin.md).

## Contenido

1. Objetivo
2. Alcance de la v1
3. Rutas
4. Autenticación
5. Pantallas
6. Reglas de negocio
7. Flujo de datos
8. Detalles de implementación
9. Fuera del alcance

---

## 1. Objetivo

Permitir que el administrador gestione el catálogo y los pedidos **sin tocar la base de datos a mano**. Es un área privada: el cliente de la tienda nunca puede entrar.

## 2. Alcance de la v1

- Login simple de administrador.
- Dashboard con conteos rápidos.
- CRUD de categorías.
- CRUD de productos, con publicación, stock e imágenes.
- Listado, detalle y cambio de estado de pedidos.
- Componentes reutilizables para no repetir código en cada pantalla.

## 3. Rutas

| Ruta | Pantalla | Qué hace |
|---|---|---|
| `/admin/login` | Login | Pide la contraseña de administrador |
| `/admin` | Dashboard | Muestra conteos, stock bajo y últimos pedidos |
| `/admin/productos` | Productos | Lista, busca, filtra y pagina productos |
| `/admin/productos/nuevo` | Crear producto | Formulario de alta |
| `/admin/productos/[id]` | Editar producto | Formulario de edición y zona de riesgo |
| `/admin/categorias` | Categorías | Lista de categorías con cantidad de productos |
| `/admin/categorias/nuevo` | Crear categoría | Formulario de alta |
| `/admin/categorias/[id]` | Editar categoría | Formulario de edición |
| `/admin/pedidos` | Pedidos | Lista de pedidos con filtros y paginación |
| `/admin/pedidos/[id]` | Detalle del pedido | Artículos, cliente, total y cambio de estado |

El detalle del pedido acepta `?actualizado=1` para mostrar el aviso de éxito después de un cambio de estado.

## 4. Autenticación

- Una sola contraseña de administrador guardada en la variable de entorno `ADMIN_PASSWORD`.
- Al validarla, se crea una **cookie de sesión** llamada `admin_session`.
- La cookie es de sesión (sin `maxAge`), `httpOnly`, `sameSite: "lax"` y usa `secure` en producción.
- El token no guarda la contraseña: contiene la fecha de expiración y una firma **HMAC-SHA256** derivada de `ADMIN_PASSWORD`. Expira a las **12 horas**. La verificación es sin estado (no hay tabla de sesiones).
- `proxy.ts` (el antiguo middleware en Next 16) protege todas las rutas `/admin` excepto `/admin/login`. Si no hay sesión válida, redirige a `/admin/login` y conserva la ruta original en `?next=`.
- Cada pantalla y **cada Server Action** vuelven a validar la sesión con `requireAdmin()`. El proxy es la primera barrera, no la única.
- "Cerrar sesión" elimina la cookie y vuelve al login.
- En la v1 no hay usuarios, roles ni permisos por persona.

> Es una autenticación simple pensada para aprender y para uso local. No es un sistema de seguridad para producción.
>
> Al ser un token sin estado, **cerrar sesión solo borra la cookie del navegador**. Un token copiado antes del logout sigue siendo válido hasta que expire; no hay revocación en el servidor.

## 5. Pantallas

### 5.1 Dashboard

- Total de productos, con desglose de publicados, borradores y archivados.
- Pedidos pendientes.
- Pedidos creados desde las 00:00 del día actual.
- Productos publicados con stock bajo (5 unidades o menos), ordenados por stock.
- Últimos 5 pedidos con número, cliente, fecha, total y estado.

### 5.2 Categorías

- Listado con nombre, slug, descripción y cantidad de productos.
- Crear y editar: nombre, slug y descripción.
- Si el slug se deja vacío se genera desde el nombre. Si ya existe, se agrega un sufijo (`-2`, `-3`, …) para mantenerlo único.
- Eliminar solo si la categoría no tiene productos; el servidor lo vuelve a comprobar.

### 5.3 Productos

**Listado**
- Imagen, nombre, artista o categoría, tipo, precio (con precio anterior si aplica), stock y estado.
- Búsqueda por nombre, artista o SKU.
- Filtro por tipo, categoría y estado.
- Paginación de 20 productos por página.
- Acciones: editar, publicar/despublicar y archivar.

**Formulario**
- Campos comunes y campos específicos según el tipo (vinilo, CD, merch o accesorio), tal como se definen en [catalogo.md](catalogo.md).
- Subida de imagen principal y galería (múltiples archivos).
- Permite quitar imágenes de la galería existente.
- Precio y precio anterior.
- Stock, estado, SKU y destacado.
- El slug se genera desde el nombre si se deja vacío.

**Zona de riesgo**
- Eliminar producto: si el producto tiene pedidos, se **archiva** en lugar de borrarse para conservar el historial.
- Al eliminar definitivamente, también se borran sus imágenes de `public/uploads/productos`.

### 5.4 Pedidos

**Listado**
- Número de pedido, cliente (nombre y email), fecha, cantidad de artículos, total y estado.
- Filtro por estado y búsqueda por cliente o email.
- Paginación de 20 pedidos por página.

**Detalle**
- Datos del cliente y dirección.
- Artículos con imagen, nombre, precio unitario, cantidad y subtotal.
- Subtotal, envío y total.
- Notas del cliente si existen.
- Cambio de estado con un selector limitado a las transiciones válidas.
- Aviso de éxito al volver con `?actualizado=1`.
- Registro del email de confirmación (impreso en consola en la v1) cada vez que cambia el estado.

### 5.5 Componentes reutilizables

Piezas compartidas por las pantallas:

- Layout del admin con menú lateral, cabecera y botón de logout.
- Tabla de datos con filtros, paginación y estado vacío.
- Campos de formulario con etiqueta, ayuda y error por campo.
- Badge de estado (publicado, borrador, archivado, agotado, pendiente, pagado…).
- `ActionButton` con diálogo de confirmación, estado pendiente y mensaje de resultado.
- Mensajes de éxito y error.

## 6. Reglas de negocio

- No se puede **publicar** un producto sin imagen principal, precio mayor a 0, categoría y stock definido.
- Al publicar, cada tipo exige sus campos clave: vinilo (artista y formato), CD (artista), merch (tipo de merch) y accesorio (tipo de accesorio).
- El **precio anterior** solo se guarda si es mayor al precio actual; si no, se descarta.
- **Stock en 0** muestra el producto como agotado.
- Un producto en **borrador** no aparece en la tienda.
- **Destacado** solo aplica a productos publicados; al despublicar o archivar se quita.
- No se puede eliminar una **categoría** que tenga productos.
- Un producto con pedidos se **archiva** en vez de eliminarse, para no romper el historial.
- El stock se descuenta **una sola vez**, al pasar el pedido de `pendiente` a `pagado`.
- Si un pedido se cancela antes de enviarse, el stock se devuelve (solo desde `pagado`).
- Toda acción del admin exige sesión válida.

### Estados del pedido

```
pendiente → pagado → enviado → entregado
     ↓         ↓
  cancelado  cancelado
```

Las transiciones permitidas se validan en el servidor dentro de una transacción de Prisma. Si al pagar no hay stock suficiente para algún artículo, la operación se rechaza completa y el pedido no cambia de estado.

## 7. Flujo de datos

```
Navegador (admin) → Next.js (páginas + server actions) → Prisma → SQLite
                              ↓
                Imágenes en /public/uploads/productos
```

**Guardar un producto:**

1. El admin llena el formulario y envía.
2. La **Server Action** recibe los datos.
3. Se validan con **Zod** (campos, precios y reglas de publicación).
4. Se resuelve un slug único y se comprueba que la categoría exista.
5. **Prisma** crea o actualiza el producto en SQLite.
6. Se refresca la lista con `revalidatePath`.
7. Se redirige al listado o se muestran los errores por campo.

**Subir una imagen:**

1. El archivo se valida por tipo MIME y tamaño (máximo 5 MB).
2. Se guarda en `public/uploads/productos` con un nombre único.
3. La base de datos solo guarda la ruta pública (`/uploads/productos/...`).
4. Formatos permitidos: JPG, PNG, WEBP, AVIF y GIF.

**Cambiar el estado de un pedido:**

1. El formulario envía el nuevo estado.
2. La Server Action valida la sesión, el estado y la transición.
3. En una transacción se actualizan el pedido y el stock (si corresponde).
4. Se imprime el email simulado en la consola.
5. Se revalidan las rutas y se redirige a `/admin/pedidos/[id]?actualizado=1`.

## 8. Detalles de implementación

- **Next.js 16**: el middleware tradicional se llama `proxy.ts`. El admin usa `export const instant = false` para desactivar el prerender parcial en sus rutas.
- **Cache Components**: las lecturas del admin pasan por `io()` de `next/cache` antes de tocar cookies, fechas o la base. Así no se ejecutan durante el build y se resuelven en cada request.
- **Server Actions**: cada acción llama a `requireAdmin()` al inicio, incluso si el proxy ya la protegió.
- **Stock transaccional**: pagar y cancelar se hacen con `prisma.$transaction`; el descuento usa una condición `stock >= cantidad` para evitar sobreventa.
- **Redirección tras cambiar el estado**: la acción de pedido redirige en caso de éxito en lugar de devolver estado. Así se evita que Next.js re-renderice la página dentro de la misma respuesta mientras la transacción de SQLite todavía mantiene el lock.
- **Validación**: Zod valida los campos. La regla de publicación se vuelve a comprobar al publicar desde el listado, no solo al guardar el formulario.
- **UI**: componentes de **shadcn/ui** (estilo `base-nova` sobre `@base-ui/react`), iconos de `lucide-react` y Tailwind CSS.
- **Seed**: crea 4 categorías y un producto de ejemplo por tipo. No crea pedidos. Las imágenes viven en `public/images/seed` y se generan con `pnpm seed:images`.

## 9. Fuera del alcance

- Múltiples usuarios y roles.
- Reportes y gráficas de ventas.
- Cupones y descuentos.
- Importar/exportar CSV.
- Gestión de clientes.
- Emails reales (se simulan en consola).
- Historial de cambios o auditoría.
- Multi-idioma.
