# Guía para entender el código del panel admin

Esta guía sirve para leer el panel sin perderte. La idea es entender **cómo fluye una acción** desde la URL hasta la base de datos, no memorizar archivos.

> El panel vive en `my-app/`. Los documentos de referencia están en `../docs/`.

## 1. Mapa mental

El admin tiene cuatro capas:

| Capa | Qué hace | Archivos clave |
|---|---|---|
| Protección | Decide si alguien puede entrar al panel | `my-app/proxy.ts`, `my-app/lib/admin/auth.ts`, `my-app/lib/admin/session-token.ts` |
| Pantallas | Muestran datos y formularios | `my-app/app/admin/**/page.tsx`, `my-app/app/admin/(panel)/layout.tsx` |
| Acciones | Reciben formularios, validan y guardan cambios | `my-app/app/admin/**/actions.ts` |
| Soporte | Reglas, consultas, uploads y utilidades | `my-app/lib/admin/*.ts`, `my-app/prisma/schema.prisma` |

Regla práctica:

- Una `page.tsx` suele **leer** datos.
- Un `actions.ts` suele **modificar** datos.
- Un archivo en `components/admin/` suele manejar interacción en el navegador (`"use client"`).

## 2. Orden recomendado de lectura

### Paso 1: rutas

Empieza por la estructura, no por la lógica interna.

- `my-app/app/admin/login/page.tsx`: pantalla de login.
- `my-app/app/admin/(panel)/layout.tsx`: marco común del panel (menú y logout).
- `my-app/app/admin/(panel)/page.tsx`: dashboard.
- `my-app/app/admin/(panel)/productos/page.tsx`: listado con filtros.
- `my-app/app/admin/(panel)/pedidos/[id]/page.tsx`: detalle de pedido.

Objetivo: reconocer qué ruta dibuja cada pantalla.

### Paso 2: autenticación

- `my-app/proxy.ts`: primera barrera para rutas `/admin`.
- `my-app/lib/admin/session-token.ts`: crea y verifica el token firmado.
- `my-app/lib/admin/auth.ts`: crea/borra cookie y obliga a estar autenticado.
- `my-app/app/admin/login/actions.ts`: valida la contraseña.
- `my-app/app/admin/login/login-form.tsx`: formulario cliente que muestra el error.

Objetivo: responder “¿cómo sabe el servidor que este usuario es admin?”.

### Paso 3: datos

- `my-app/prisma/schema.prisma`: tablas y campos reales.
- `my-app/lib/admin/validation.ts`: reglas de producto/categoría con Zod.
- `my-app/lib/admin/queries.ts`: consultas usadas por las pantallas.
- `my-app/lib/admin/pedidos.ts`: estados y transiciones permitidas.

Objetivo: entender la forma de los datos antes de leer formularios complejos.

### Paso 4: productos

- `my-app/app/admin/(panel)/productos/page.tsx`
- `my-app/components/admin/producto-filtros.tsx`
- `my-app/components/admin/producto-form.tsx`
- `my-app/app/admin/(panel)/productos/actions.ts`
- `my-app/lib/admin/uploads.ts`
- `my-app/lib/admin/slugs.ts`

Objetivo: ver un CRUD completo con validación, archivos e imágenes.

### Paso 5: pedidos

- `my-app/app/admin/(panel)/pedidos/[id]/page.tsx`
- `my-app/components/admin/pedido-estado-form.tsx`
- `my-app/app/admin/(panel)/pedidos/actions.ts`

Objetivo: entender la lógica más sensible: transiciones y stock.

## 3. Recorridos completos

### A. Login

1. El usuario abre `/admin/login`.
2. `app/admin/login/page.tsx` muestra `LoginForm`.
3. `LoginForm` envía el formulario a `loginAction`.
4. `loginAction` compara la contraseña con `ADMIN_PASSWORD`.
5. Si es correcta, `createAdminSession()` guarda la cookie `admin_session`.
6. `redirect("/admin")` lleva al dashboard.
7. En requests siguientes, `proxy.ts` y `requireAdmin()` validan la cookie.

Qué mirar:

- Dónde se guarda la cookie: `lib/admin/auth.ts`.
- Dónde se firma el token: `lib/admin/session-token.ts`.
- Dónde aparece el mensaje de error: `login-form.tsx` + estado de `loginAction`.

### B. Listado de productos

1. El navegador entra a `/admin/productos?q=...&tipo=...`.
2. `productos/page.tsx` lee `searchParams`.
3. Llama a `getProductos()` y `getCategoriasOpciones()` en `lib/admin/queries.ts`.
4. Renderiza filtros, tabla, badges y paginación.
5. Los botones de acción llaman Server Actions desde `productos/actions.ts`.

Qué mirar:

- La URL es la fuente del filtro.
- `ProductoFiltros` usa un formulario GET.
- `ActionButton` confirma, ejecuta la acción y hace `router.refresh()` o navega.

### C. Crear o editar un producto

1. `ProductoForm` reúne los campos del formulario.
2. Al enviar, llama a `crearProducto` o `actualizarProducto`.
3. La acción valida con `productoSchema.safeParse(...)`.
4. Resuelve el slug con `slugUnicoProducto()`.
5. Si hay imagen nueva, `guardarImagen()` la escribe en `public/uploads/productos`.
6. Prisma guarda el producto.
7. `revalidatePath()` refresca listado/dashboard/detalle.
8. La acción termina con `redirect("/admin/productos")`.

Qué mirar:

- Validación de campos: `lib/admin/validation.ts`.
- Conversión de precio de texto a centavos: `precioRequerido`/`precioOpcional`.
- Publicación: exige imagen y campos según tipo.
- Borrado: si hay pedidos, se archiva; si no, se elimina.

### D. Cambiar el estado de un pedido

1. `PedidoEstadoForm` envía el nuevo estado.
2. `actualizarEstadoPedido` recibe `FormData`.
3. `cambiarEstadoPedido` valida sesión y estado.
4. Abre una transacción Prisma.
5. Comprueba que la transición sea válida.
6. Si pasa a `pagado`, descuenta stock con una condición `stock >= cantidad`.
7. Si pasa de `pagado` a `cancelado`, devuelve stock.
8. Actualiza el pedido.
9. Imprime un email simulado en consola.
10. Revalida rutas y redirige a `/admin/pedidos/[id]?actualizado=1`.

Qué mirar:

- El stock se toca dentro de `prisma.$transaction`.
- El descuento usa `updateMany` con condición para evitar sobreventa.
- La redirección evita un re-render problemático dentro de la misma respuesta.

## 4. Cómo leer un archivo sin trabarte

Para cada archivo, responde estas 5 preguntas:

1. **¿Corre en servidor o cliente?** (`"use server"`, `"use client"` o Server Component por defecto).
2. **¿Qué entra?** props, `params`, `searchParams`, `FormData`, id.
3. **¿Qué valida?** sesión, Zod, estado del pedido, existencia del registro.
4. **¿Qué cambia?** base de datos, cookie, archivos, rutas revalidadas.
5. **¿Qué sale?** JSX, `redirect()`, `{ ok, message }` o errores por campo.

Si una parte no se entiende, baja un nivel: de la página al componente, del componente a la acción, de la acción al helper.

## 5. Conceptos de Next.js que aparecen aquí

- **App Router**: las carpetas dentro de `app/` definen rutas.
- **Server Component**: puede ser `async` y leer la DB directo.
- **Client Component**: necesario para estado local, `useActionState`, `useRouter`, selectores interactivos.
- **Server Action**: función que corre en servidor y puede llamarse desde un `<form>`.
- **`revalidatePath()`**: invalida caché para que la pantalla muestre datos frescos.
- **`redirect()`**: corta el flujo y navega.
- **`proxy.ts`**: en Next 16 reemplaza el middleware clásico para esta protección de rutas.
- **`io()`**: marca acceso dependiente del request antes de usar cookies/fecha/DB en este setup con Cache Components.

## 6. Archivos “puente” que conviene conocer

Estos archivos aparecen en muchas pantallas:

- `lib/admin/format.ts`: precios, fechas y número de pedido.
- `lib/admin/action-result.ts`: forma común de respuestas `{ ok, message, errors }`.
- `lib/admin/form-data.ts`: lee valores de `FormData`.
- `components/admin/page-header.tsx`: encabezado de cada pantalla.
- `components/admin/status-badge.tsx`: badges de estado.
- `components/admin/action-button.tsx`: botones de acción con confirmación.
- `components/ui/*`: piezas base de shadcn/ui.

## 7. Ejercicios para comprobar que lo entendiste

1. Encuentra dónde se bloquea publicar un producto sin imagen.
2. Sigue el camino de “Archivar producto” y explica por qué no siempre se borra.
3. Ubica qué archivo decide que `pendiente` solo puede pasar a `pagado` o `cancelado`.
4. Explica por qué `requireAdmin()` existe aunque `proxy.ts` ya proteja `/admin`.
5. Cambia mentalmente el límite de paginación: ¿qué archivo tocarías?
6. Busca dónde se convierte `29.99` a centavos.

## 8. Siguiente paso sugerido

Haz un recorrido en vivo con este orden:

1. Login.
2. Dashboard.
3. Crear categoría.
4. Crear producto con imagen.
5. Cambiar estado de pedido.

En cada uno, abre solo 3 archivos: la `page.tsx`, el componente del formulario/botón y el `actions.ts` correspondiente.
