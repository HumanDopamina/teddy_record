# Modelo de datos

Plano de la base de datos de la v1: qué se guarda, con qué campos y cómo se relacionan las entidades. La tienda y el admin usan esta misma base.

> Reglas del catálogo en [catalogo.md](catalogo.md) y pantallas del admin en [admin.md](admin.md).
> **Estado:** el esquema ya está implementado con Prisma 7 + SQLite y migraciones aplicadas. Las secciones 1 a 5 describen el diseño; la sección 7 resume la implementación real.

## Contenido

1. Entidades
2. Relaciones
3. Campos
4. Reglas
5. Decisiones de la v1
6. Ejemplo en Prisma
7. Implementación

---

## 1. Entidades

| Entidad | Qué guarda |
|---|---|
| **Categoría** | Agrupación del catálogo (Vinilos, CDs, Merch, Accesorios) |
| **Producto** | Artículo a la venta, con sus datos comunes y específicos |
| **Pedido** | Compra de un cliente: datos, totales, estado y fecha |
| **PedidoItem** | Cada línea del pedido: producto, cantidad y precio del momento |

No hay entidad **Cliente** en la v1: el checkout es como invitado y los datos del comprador viven en el pedido.

## 2. Relaciones

```
Categoría 1 ──── N Producto
Producto  1 ──── N PedidoItem
Pedido    1 ──── N PedidoItem
```

- Una categoría tiene muchos productos; un producto pertenece a una categoría.
- Un pedido tiene muchas líneas; cada línea pertenece a un pedido.
- Cada línea apunta a un producto, pero guarda su propio nombre y precio como copia.

## 3. Campos

### 3.1 Categoría

| Campo | Tipo | Regla |
|---|---|---|
| id | Entero | Autoincremental |
| nombre | Texto | Obligatorio |
| slug | Texto | Obligatorio y único (ej. `vinilos`) |
| descripcion | Texto | Opcional |

### 3.2 Producto

**Campos comunes**

| Campo | Tipo | Regla |
|---|---|---|
| id | Entero | Autoincremental |
| nombre | Texto | Obligatorio |
| slug | Texto | Obligatorio y único |
| tipo | Texto | `vinilo`, `cd`, `merch` o `accesorio` |
| precioCentavos | Entero | Mayor a 0 al publicar; se guarda en centavos |
| precioAnteriorCentavos | Entero | Opcional; solo si es mayor al precio actual |
| descripcionCorta | Texto | Obligatorio |
| descripcionLarga | Texto | Opcional |
| imagenPrincipal | Texto | Ruta de la imagen; puede ser `""` en un borrador, pero es obligatoria para publicar |
| galeria | Texto | Rutas separadas por coma (v1); opcional |
| categoriaId | Entero | Obligatorio; apunta a Categoría |
| stock | Entero | Mayor o igual a 0 |
| estado | Texto | `borrador`, `publicado` o `archivado` |
| sku | Texto | Opcional y único |
| destacado | Booleano | Por defecto falso; solo se mantiene si está publicado |
| createdAt | Fecha | Se asigna al crear |
| updatedAt | Fecha | Se actualiza automáticamente |

**Campos específicos** (todos opcionales en la base; el admin los exige al publicar según el tipo)

| Grupo | Campos |
|---|---|
| Vinilo | artista, género, sello, año, formato, velocidad, peso, número de discos, color/edición, tracklist |
| CD | artista, género, sello, año, número de discos, edición, tracklist |
| Merch | artista o diseño, tipo de merch, talla, color, material, dimensiones |
| Accesorio | tipo de accesorio, marca, compatibilidad, material, dimensiones |

### 3.3 Pedido

| Campo | Tipo | Regla |
|---|---|---|
| id | Entero | Autoincremental |
| nombreCliente | Texto | Obligatorio |
| email | Texto | Obligatorio |
| telefono | Texto | Opcional |
| direccion | Texto | Obligatorio |
| ciudad | Texto | Obligatorio |
| codigoPostal | Texto | Obligatorio |
| pais | Texto | Obligatorio |
| subtotalCentavos | Entero | Suma de las líneas |
| envioCentavos | Entero | Puede ser 0; por defecto 0 |
| totalCentavos | Entero | Subtotal + envío |
| estado | Texto | `pendiente`, `pagado`, `enviado`, `entregado` o `cancelado` |
| notas | Texto | Opcional |
| createdAt | Fecha | Se asigna al crear |
| updatedAt | Fecha | Se actualiza automáticamente |

### 3.4 PedidoItem

| Campo | Tipo | Regla |
|---|---|---|
| id | Entero | Autoincremental |
| pedidoId | Entero | Obligatorio; apunta a Pedido |
| productoId | Entero | Obligatorio; apunta a Producto |
| nombreProducto | Texto | Copia del nombre al momento de la compra |
| precioUnitarioCentavos | Entero | Copia del precio al momento de la compra |
| cantidad | Entero | Mayor a 0 |
| subtotalCentavos | Entero | Precio unitario × cantidad |

## 4. Reglas

- El precio debe ser mayor a 0 al publicar y el stock nunca puede ser negativo.
- El precio anterior solo existe si es mayor al precio actual.
- `slug` es único en categorías y productos; `sku` es único cuando se usa.
- No se elimina una categoría que tenga productos.
- Un producto con pedidos se archiva; no se elimina.
- Publicar exige imagen principal, precio mayor a 0, stock válido y los campos clave del tipo.
- `destacado` solo se mantiene mientras el producto está publicado.
- El stock se descuenta una sola vez, al pasar el pedido a `pagado`.
- Si un pedido se cancela antes de enviarse, el stock se devuelve.
- El total del pedido es la suma de sus líneas más el envío.
- El nombre y el precio de cada línea quedan guardados como copia histórica.
- La lectura del estado y las escrituras de stock ocurren en la misma transacción para evitar dobles descuentos.

## 5. Decisiones de la v1

| Tema | Decisión | Motivo |
|---|---|---|
| Campos por tipo | Una sola tabla Producto con campos opcionales | Simple y suficiente para la v1 |
| Imágenes | Imagen principal + galería como texto | Evita una tabla extra |
| Cliente | Sin entidad propia | El checkout es como invitado |
| Precios | Se guardan en centavos (entero) | Evita errores de redondeo con decimales |
| Precio histórico | Copiado en PedidoItem | Los pedidos viejos no cambian si cambia el precio |
| Borrado | Archivar productos, restringir categorías | Conserva el historial de pedidos |
| Moneda | USD fija | Definido para la v1 |
| Estados | Texto con valores fijos | SQLite no maneja enums nativos |
| Edición de CD | Campo `edicion` separado de `colorEdicion` | Cada tipo conserva su vocabulario sin campos ambiguos |
| Imagen vacía en borradores | `imagenPrincipal` es `String` y acepta `""` | Permite crear borradores sin subir archivo; publicar lo bloquea |
| Imágenes en disco | Archivos en `public/uploads/productos`; la base guarda rutas | Mantiene la base liviana y portable |

## 6. Ejemplo en Prisma

Esquema implementado. SQLite no soporta enums, por eso los estados y tipos son texto. La URL de conexión vive en `prisma7.config.ts`, no en el bloque `datasource`.

```prisma
model Categoria {
  id          Int        @id @default(autoincrement())
  nombre      String
  slug        String     @unique
  descripcion String?
  productos   Producto[]
}

model Producto {
  id               Int      @id @default(autoincrement())
  nombre           String
  slug             String   @unique
  tipo             String   // vinilo | cd | merch | accesorio
  precioCentavos   Int
  precioAnteriorCentavos Int?
  descripcionCorta String
  descripcionLarga String?
  imagenPrincipal  String
  galeria          String?
  categoriaId      Int
  categoria        Categoria @relation(fields: [categoriaId], references: [id], onDelete: Restrict)
  stock            Int      @default(0)
  estado           String   @default("borrador")
  sku              String?  @unique
  destacado        Boolean  @default(false)

  artista          String?
  genero           String?
  sello            String?
  anio             Int?
  formato          String?
  velocidad        String?
  peso             String?
  numeroDiscos     Int?
  colorEdicion     String?
  edicion          String?
  tracklist        String?
  tipoMerch        String?
  talla            String?
  color            String?
  material         String?
  dimensiones      String?
  tipoAccesorio    String?
  marca            String?
  compatibilidad   String?

  items            PedidoItem[]
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt
}

model Pedido {
  id               Int          @id @default(autoincrement())
  nombreCliente    String
  email            String
  telefono         String?
  direccion        String
  ciudad           String
  codigoPostal     String
  pais             String
  subtotalCentavos Int
  envioCentavos    Int          @default(0)
  totalCentavos    Int
  estado           String       @default("pendiente")
  notas            String?
  items            PedidoItem[]
  createdAt        DateTime     @default(now())
  updatedAt        DateTime     @updatedAt
}

model PedidoItem {
  id                     Int      @id @default(autoincrement())
  pedidoId               Int
  pedido                 Pedido   @relation(fields: [pedidoId], references: [id])
  productoId             Int
  producto               Producto @relation(fields: [productoId], references: [id], onDelete: Restrict)
  nombreProducto         String
  precioUnitarioCentavos Int
  cantidad               Int
  subtotalCentavos       Int
}
```

## 7. Implementación

| Tema | Cómo quedó |
|---|---|
| ORM | Prisma 7 con `@prisma/adapter-better-sqlite3` y cliente generado en `my-app/generated/prisma` |
| Base | SQLite en `my-app/dev.db` (`DATABASE_URL="file:./dev.db"`) |
| Migraciones | `20261207025442_init` y `20261207032243_add_edicion_producto` |
| Seed | 4 categorías y 4 productos publicados (uno por tipo), sin pedidos |
| Imágenes de seed | `public/images/seed`, generadas con `pnpm seed:images` |
| Consultas | Capa de acceso a datos en `lib/admin/queries.ts`; usa `io()` de `next/cache` para resolverse en cada request |
| Stock | Transacciones de Prisma al pagar/cancelar; el descuento exige `stock >= cantidad` |
| Archivo | Eliminar un producto con pedidos cambia su estado a `archivado` en lugar de borrarlo |
| Tipos | Los valores permitidos viven en `lib/admin/validation.ts` y `lib/admin/pedidos.ts` |
