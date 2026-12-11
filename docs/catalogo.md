# Catálogo

> Tienda de música: **vinilos**, merch, CDs y accesorios. Los **vinilos** son el producto destacado de la tienda.

**V1 (simple):** todos los productos son nuevos, sin variantes, precios en USD y el nombre va separado del artista.

> **Estado:** el modelo de datos y el formulario del admin ya implementan estos campos y reglas. El listado, la página de detalle, las categorías públicas y la búsqueda de la tienda siguen pendientes.

## Contenido

1. Datos del producto (este documento)
2. Listado de productos — pendiente
3. Página de detalle — pendiente
4. Categorías — pendiente
5. Búsqueda — pendiente
6. Admin de catálogo — pendiente

---

## 1. Datos del producto

El campo **Tipo de producto** define qué datos extra se muestran. Así un vinilo puede pedir artista, formato y sello, mientras que un accesorio pide marca y compatibilidad.

### 1.1 Campos comunes (todos los productos)

| Campo | Para qué sirve | Nivel |
|---|---|---|
| Nombre | Título visible en el listado y en el detalle; en vinilos y CDs es el título del álbum | Obligatorio |
| Tipo de producto | Vinilo, CD, Merch o Accesorio; define los campos extra | Obligatorio |
| Precio | Precio de venta en USD | Obligatorio |
| Precio anterior | Mostrar precio tachado cuando hay oferta | Recomendado |
| Descripción corta | Texto breve para las tarjetas del listado | Obligatorio |
| Descripción larga | Detalle completo en la página del producto | Recomendado |
| Imagen principal | Foto que se muestra en el listado | Obligatorio |
| Galería de imágenes | Fotos adicionales del producto | Recomendado |
| Categoría | Ubicación dentro del catálogo | Obligatorio |
| Stock | Unidades disponibles | Obligatorio |
| Estado | Borrador o publicado (lo no publicado no se ve en la tienda) | Obligatorio |
| SKU | Código interno para identificar el producto | Recomendado |
| Destacado | Mostrar en portada; clave para resaltar los vinilos | Recomendado |

**Moneda fija:** todos los precios se guardan y muestran en USD. No hay selector de moneda ni conversión.

### 1.2 Vinilo (producto destacado)

Además de los campos comunes. El campo común **Nombre** es el título del álbum y el artista va en su propio campo.

| Campo | Para qué sirve | Nivel |
|---|---|---|
| Artista | Quién interpreta el álbum | Obligatorio |
| Género | Rock, jazz, pop, etc. | Recomendado |
| Sello discográfico | Discográfica que lo publica | Recomendado |
| Año | Año de lanzamiento o de la edición | Recomendado |
| Formato | 12", 10" o 7" | Obligatorio |
| Velocidad | 33⅓ o 45 RPM | Recomendado |
| Peso | Por ejemplo, 180 g | Opcional |
| Número de discos | Simple, doble, etc. | Recomendado |
| Color / edición | Negro, color, limitado, reedición (descriptivo, sin variantes) | Recomendado |
| Tracklist | Lista de canciones | Opcional |

### 1.3 CD

Además de los campos comunes. El campo común **Nombre** es el título del álbum y el artista va en su propio campo.

| Campo | Para qué sirve | Nivel |
|---|---|---|
| Artista | Quién interpreta el álbum | Obligatorio |
| Género | Rock, jazz, pop, etc. | Recomendado |
| Sello discográfico | Discográfica que lo publica | Recomendado |
| Año | Año de lanzamiento o de la edición | Recomendado |
| Número de discos | Simple, doble, etc. | Recomendado |
| Edición | Estándar, deluxe, limitada | Opcional |
| Tracklist | Lista de canciones | Opcional |

### 1.4 Merch

Además de los campos comunes:

| Campo | Para qué sirve | Nivel |
|---|---|---|
| Artista o diseño | Banda o diseño al que pertenece | Recomendado |
| Tipo de merch | Camiseta, hoodie, gorra, tote, póster, etc. | Obligatorio |
| Talla | XS a XXL, o medida si no es ropa | Recomendado |
| Color | Color del artículo | Recomendado |
| Material | Algodón, poliéster, papel, etc. | Opcional |
| Dimensiones | Para pósters u otros artículos | Opcional |

**V1 sin variantes:** Talla y Color son texto descriptivo de una sola presentación. Las variantes reales (stock y precio por talla o color) se agregan después.

### 1.5 Accesorio

Además de los campos comunes:

| Campo | Para qué sirve | Nivel |
|---|---|---|
| Tipo de accesorio | Funda, limpiador, tocadiscos, aguja, almacenamiento, etc. | Obligatorio |
| Marca | Fabricante del accesorio | Recomendado |
| Compatibilidad | Con qué formatos o equipos funciona (ej. vinilos de 12") | Recomendado |
| Material | Vinilo, tela, plástico, etc. | Opcional |
| Dimensiones | Tamaño del accesorio | Opcional |

### 1.6 Ejemplos de productos

Casos de cómo se llenan los campos para cada tipo. Todos usan USD, productos nuevos y sin variantes.

#### Vinilo

| Campo | Valor |
|---|---|
| Nombre | Abbey Road |
| Tipo de producto | Vinilo |
| Precio | $29.99 |
| Precio anterior | $34.99 |
| Descripción corta | El clásico de The Beatles en vinilo de 180 g. |
| Artista | The Beatles |
| Género | Rock |
| Sello discográfico | Apple Records |
| Año | 1969 |
| Formato | 12" |
| Velocidad | 33⅓ RPM |
| Peso | 180 g |
| Color / edición | Negro, reedición |
| Stock | 12 |
| Estado | Publicado |
| Destacado | Sí |

#### CD

| Campo | Valor |
|---|---|
| Nombre | Random Access Memories |
| Tipo de producto | CD |
| Precio | $14.99 |
| Precio anterior | — |
| Descripción corta | El álbum de Daft Punk en CD. |
| Artista | Daft Punk |
| Género | Electrónica |
| Sello discográfico | Columbia |
| Año | 2013 |
| Número de discos | 1 |
| Edición | Estándar |
| Stock | 25 |
| Estado | Publicado |
| Destacado | No |

#### Merch

| Campo | Valor |
|---|---|
| Nombre | Camiseta Tour 2024 |
| Tipo de producto | Merch |
| Precio | $25.00 |
| Precio anterior | — |
| Descripción corta | Camiseta oficial de la gira, algodón negro. |
| Artista o diseño | The Midnight |
| Tipo de merch | Camiseta |
| Talla | M (texto descriptivo, sin variantes) |
| Color | Negro |
| Material | Algodón |
| Dimensiones | — |
| Stock | 40 |
| Estado | Publicado |
| Destacado | No |

#### Accesorio

| Campo | Valor |
|---|---|
| Nombre | Funda protectora para vinilos de 12" |
| Tipo de producto | Accesorio |
| Precio | $12.50 |
| Precio anterior | — |
| Descripción corta | Protege tus vinilos de 12 pulgadas del polvo y los golpes. |
| Tipo de accesorio | Funda protectora |
| Marca | Vinyl Guard |
| Compatibilidad | Vinilos de 12" |
| Material | Plástico |
| Dimensiones | 32 × 32 cm |
| Stock | 100 |
| Estado | Publicado |
| Destacado | No |

### 1.7 Funcionalidades que exigen los campos

Cada campo obliga a una funcionalidad o regla; si no, el campo queda decorativo.

| Funcionalidad | Campos que la activan | Qué resuelve | ¿MVP? |
|---|---|---|---|
| Gestión de tipos de producto | Tipo de producto | Mostrar los campos correctos según sea vinilo, CD, merch o accesorio | Sí |
| Publicación y visibilidad | Estado | Un borrador no aparece en la tienda; solo lo publicado es visible | Sí |
| Control de inventario | Stock | Descontar al vender, marcar "agotado" y evitar sobreventa | Sí |
| Gestión de categorías | Categoría | Crear categorías, asignar productos y armar la navegación | Sí |
| Gestión de imágenes | Imagen principal + Galería | Subir, ordenar, eliminar y elegir la principal | Sí |
| Ofertas con vigencia | Precio anterior | Validar que el precio anterior sea mayor, mostrar el badge "Oferta" y ocultarlo cuando no aplique | Sí (básica) |
| Curaduría de destacados | Destacado | Elegir qué vinilos salen en portada (y en qué orden) | Sí |
| Ficha técnica dinámica | Campos por tipo | En el detalle mostrar solo los datos que corresponden (un CD no muestra "peso 180 g") | Sí |
| Búsqueda y filtros | Artista, género, formato, tipo | Que el cliente encuentre un vinilo por artista o género | Fase 2 |
| Artistas y sellos como entidades | Artista, Sello | Evitar duplicados ("The Beatles" vs "the beatles") y crear página de artista | Fase 2 |
| Variantes (color/talla) | Color, Talla | Stock y precio por variante | Fase 2 |
| SKU único | SKU | Evitar códigos repetidos y buscar rápido en el admin | Recomendado |
| URL amigable (slug) | Nombre | Enlaces legibles y buenos para SEO (aunque no figure como campo) | Sí |

### 1.8 Reglas que deben cumplirse

- No se puede **publicar** un producto sin imagen principal, precio mayor a 0, categoría y stock definido.
- Al publicar también se exigen los campos clave del tipo: artista y formato en vinilos, artista en CDs, tipo de merch en merch y tipo de accesorio en accesorios.
- **Precio anterior** solo se guarda y se muestra si es mayor al precio actual; si no hay oferta, se descarta.
- **Stock en 0** → el producto pasa a "agotado" y no se puede agregar al carrito.
- El **stock nunca puede ser negativo**.
- Un producto en **borrador** nunca se ve en la tienda. Puede guardarse sin imagen y con los campos específicos vacíos.
- **Destacado** solo aplica si el producto está publicado; al despublicarlo o archivarlo se quita.
- Todos los productos de la v1 son **nuevos**.

### 1.9 Prioridad

Las dos funcionalidades de mayor impacto que aún no estaban en el alcance son:

1. **Control de inventario**: sin esto el stock no sirve de nada.
2. **Publicación y visibilidad**: sin esto los borradores se filtrarían a la tienda.

### 1.10 Decisiones tomadas para la v1

| Tema | Decisión | Efecto en el catálogo |
|---|---|---|
| Vinilos usados | No; todos los productos son nuevos | No se usa el campo Condición |
| Variantes | Se agregan después | Talla y Color quedan como texto descriptivo, sin stock ni precio propio |
| Nombre y artista | Separados | El Nombre es el título del álbum (o del artículo) y el Artista va en su campo |
| Moneda | USD fija | Sin selector de moneda ni conversión |
| Edición en CD | Campo `edicion` propio | Permite distinguir estándar, deluxe o limitada sin mezclarlo con el color/edición del vinilo |

**Pendiente para la v2:** variantes reales (color de vinilo, talla de merch) con stock y precio por variante.

### 1.11 Implementación en el admin

| Tema | Cómo quedó en la v1 |
|---|---|
| Precios | Se guardan en **centavos** (`precioCentavos`, `precioAnteriorCentavos`) y se muestran en USD |
| Imagen principal | Campo obligatorio en la base, pero puede quedar vacío mientras el producto es borrador; publicar exige una imagen |
| Galería | Rutas separadas por coma en un solo campo de texto (`galeria`) |
| Subida de imágenes | Archivos en `public/uploads/productos`, máximo 5 MB, formatos JPG, PNG, WEBP, AVIF y GIF |
| Slug | Se genera desde el nombre si se deja vacío y se vuelve único con sufijos |
| SKU | Opcional y único; el admin avisa si ya existe |
| Categoría | Obligatoria en la base; el admin no permite guardar sin una categoría válida |
| Stock | Entrada desde el admin; se descuenta al pagar y se devuelve al cancelar un pedido pagado |
| Publicación | Se valida al guardar y también al publicar desde el listado |
| Borrado | Un producto con pedidos se archiva; sin pedidos se elimina junto con sus imágenes |
| Seed | 4 categorías y un producto de ejemplo por tipo; sin pedidos |
