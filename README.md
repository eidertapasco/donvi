# Donvi

Donvi es un sistema de gestión para un negocio de comidas rápidas fundado en Pijao, Quindío, Colombia. Fue creado por Eider Tapasco y Fernanda Arango, fundadores de la marca.

Nació para reemplazar las cuentas en papel y en hojas de Excel, que son lentas y propensas a errores. Su objetivo es registrar las compras de insumos, calcular costos de producción y, más adelante, registrar ventas y analizar la rentabilidad de cada producto.

## Aplicación

La versión inicial está desplegada y disponible en [donvi.vercel.app](https://donvi.vercel.app). El proyecto continúa en desarrollo.

## Estado

En desarrollo. Supabase está integrado para autenticación, consultas y registro transaccional.

Implementado:

- Inicio y cierre de sesión con correo y contraseña.
- Navegación lateral compartida y adaptable a móviles para compras, insumos, categorías y unidades; muestra la sesión activa y permite cerrar sesión.
- Rutas del panel agrupadas bajo `app/(dashboard)/` con un layout compartido, sin cambiar las URLs públicas.
- Tema global oscuro con colores reutilizables para superficies, texto, marca y estados.
- Consulta y creación de categorías, unidades e insumos.
- Consulta de compras, registro de nuevas compras y visualización de su detalle.
- Validación de formularios con Zod.
- Registro transaccional de una compra y sus renglones mediante `create_purchase`.
- Validación de que las unidades seleccionadas sean compatibles con la unidad de referencia del insumo.
- Normalización de textos y manejo de nombres y códigos duplicados donde aplica.
- Tipado de las respuestas de Supabase con la salida generada de su esquema.
- Esquema inicial de productos con datos semilla, ventas, renglones de venta y pagos, incluyendo validaciones, índices y políticas RLS; la función `create_sale` registra cada venta y sus pagos de forma transaccional.
- Acción de servidor para registrar ventas: valida los datos con Zod, devuelve errores por campo y llama a `create_sale` con la sesión autenticada de Supabase.

Pendiente:

- Gestión de proveedores y facturas únicas por proveedor.
- Corrección histórica de renglones de compra.
- Mejoras de edición y eliminación en insumos y compras.
- Interfaz del catálogo y flujo de ventas y pagos (formulario, listado y detalle); la acción de servidor para guardar ventas ya está creada y redirige provisionalmente a `/sales`. También faltan inventario, pedidos, contabilidad y análisis de rentabilidad.

## Stack

Next.js, React, TypeScript, Tailwind CSS, Zod y PostgreSQL (alojado en Supabase).

Para el formato del código se usa Prettier con plugins para ordenar imports y clases de Tailwind CSS.

## Supabase en Next.js

Se usa `@supabase/ssr` para trabajar con sesiones y cookies en el navegador y el servidor:

- `lib/supabase/client.ts` crea el cliente de Supabase para el navegador.
- `lib/supabase/server.ts` crea el cliente para páginas y componentes de servidor, usando las cookies de Next.js.
- `lib/supabase/proxy.ts`, conectado desde `proxy.ts` en la raíz, verifica y renueva la sesión sincronizando las cookies de la solicitud y la respuesta.
- Las páginas de categorías y unidades consultan Supabase desde el servidor y se renderizan con datos de la solicitud actual.
- `app/(dashboard)/layout.tsx` comparte la navegación entre las rutas del panel y obtiene el usuario autenticado; `app/(dashboard)/DashboardNavigation.tsx` implementa el menú lateral adaptable y el acceso para cerrar sesión.
- `app/login/page.tsx` ofrece el formulario de inicio de sesión y muestra errores y estado de carga. `actions/auth.ts` valida los datos con Zod, inicia sesión con correo y contraseña mediante Supabase y permite cerrar la sesión.
- Los esquemas Zod se mantienen en `schemas/`: `auth.schema.ts` valida las credenciales de inicio de sesión; `supply.schema.ts` valida los datos del listado y la creación de insumos; `category.schema.ts` y `unit.schema.ts` validan las opciones de categoría y unidad usadas en el formulario.
- Al iniciar sesión, se renueva la caché de rutas y se redirige a `/purchases`; al cerrar sesión, se redirige a `/login`.
- `app/(dashboard)/purchases/page.tsx` muestra el listado de compras, el total calculado de cada factura y enlaces para registrar una compra o ver sus detalles.
- `app/(dashboard)/purchases/new/PurchasesForm.tsx` permite agregar varias líneas con insumo, unidad de compra, cantidad, precio total y rendimiento real opcional. Filtra las unidades compatibles según la dimensión del insumo, evita combinar empaques con unidades distintas y calcula el total de la factura. Antes de guardar, muestra una revisión editable del encabezado y los productos, con la opción de volver al formulario.
- `actions/purchases.ts` valida el JSON enviado por el formulario, verifica insumos y unidades en Supabase y registra la compra mediante la función transaccional `create_purchase`.
- `schemas/sale.schema.ts` valida las fechas, líneas y pagos de una venta; `actions/sales.ts` valida los datos del formulario en el servidor, devuelve errores en español por campo y llama a `create_sale` mediante el cliente de Supabase ligado a la sesión. Cada línea enviada contiene solo `product_id`, `quantity` y `note`; el precio lo obtiene la función SQL. Los errores técnicos del RPC se registran en el servidor y se muestra un mensaje sencillo. Tras guardar, la acción revalida y redirige a `/sales`, ruta provisional hasta que se implemente la interfaz.
- `app/(dashboard)/purchases/[id]/page.tsx` consulta y presenta el encabezado y los renglones de una compra.
- `app/(dashboard)/supplies/page.tsx` consulta los insumos junto con sus categorías y unidades, valida la respuesta y presenta el listado con un enlace para crear insumos.
- `app/(dashboard)/supplies/new/page.tsx` carga las categorías y unidades disponibles para el formulario `SupplyForm.tsx`. La acción `actions/supplies.ts` valida y normaliza los datos, crea el insumo en Supabase, informa si el nombre ya existe y actualiza el listado. La edición de insumos todavía no está implementada.
- `lib/supabase/database.types.ts` contiene el tipado generado del esquema de la base de datos utilizado por el cliente de servidor.

Cuando no hay una sesión, el proxy redirige a `/login`.

## Cómo levantar el proyecto

1. Clonar el repositorio.
2. Instalar dependencias: `npm install`.
3. Crear un archivo `.env.local` en la raíz con estas variables (los valores están en Supabase, Project Settings → API, y nunca se suben a Git):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Arrancar el servidor: `npm run dev` y abrir `http://localhost:3000`.

## Base de datos

La base es PostgreSQL en Supabase, para que sea accesible desde cualquier dispositivo. Se construyó a mano con archivos SQL en `db/`, que se ejecutan en orden numérico. Cada base (local y Supabase) se actualiza manualmente.

Nota: en Supabase hay que exponer las tablas a la API desde el panel. Eso no lo recrean los archivos.

`db/008_policies.sql` define políticas RLS para la lectura de categorías y unidades, y para la lectura, inserción y actualización de insumos y compras. Para los renglones de compra también permite el borrado. Como las bases se actualizan manualmente, hay que ejecutar este script en cada entorno para aplicar las políticas.

`db/009_create_purchase.sql` crea la función `create_purchase`, que recibe la fecha, el código de factura, las notas y los renglones en JSONB. La función valida que exista al menos un ítem, convierte cadenas vacías de factura y notas a `NULL` y registra la compra y sus renglones en una sola transacción. La ejecución queda restringida a usuarios autenticados.

`db/010_products.sql` define el catálogo de productos, sus tipos permitidos, validación de nombres y precios, e índices y políticas RLS. `db/011_seed_products.sql` contiene los datos iniciales de productos. `db/012_sales.sql` define el encabezado de una venta y `db/013_sale_items.sql` sus renglones, con validaciones, índices para sus llaves foráneas y políticas RLS.

`db/014_sale_payments.sql` crea los pagos de cada venta: acepta los medios `efectivo` y `transferencia`, exige montos positivos, añade un índice por venta y aplica políticas RLS para usuarios autenticados. `db/015_create_sale.sql` crea la función transaccional `create_sale`, que registra el encabezado, sus renglones y sus pagos en una sola operación, y limita su ejecución a usuarios autenticados. El JSON de cada renglón acepta únicamente `product_id`, `quantity` y `note`; el precio se obtiene del producto activo en el catálogo, se guarda como `unit_price` histórico en el renglón y se usa para comprobar que la suma de los pagos coincida con el total de la venta. La función exige al menos un renglón y un pago, y valida que las cantidades sean enteros positivos y que los productos existan y estén activos. Las migraciones se deben ejecutar manualmente en cada entorno.

| Archivo | Local | Supabase |
|---|---|---|
| 001_categories | ✅ | ✅ |
| 002_seed_categories | ✅ | ✅ |
| 003_units | ✅ | ✅ |
| 004_seed_units | ✅ | ✅ |
| 005_supplies | ✅ | ✅ |
| 006_purchases | ✅ | ✅ |
| 007_purchase_items | ✅ | ✅ |
| 008_policies | ✅ | ✅ |
| 009_create_purchase | ✅ | ✅ |
| 010_products | ✅ | ✅ |
| 011_seed_products | ✅ | ✅ |
| 012_sales | ✅ | ✅ |
| 013_sale_items | ✅ | ✅ |
| 014_sale_payments | ✅ | ✅ |
| 015_create_sale | ✅ | ✅ |

## Decisiones de diseño

- `numeric` y no `float` para dinero y cantidades, para evitar errores de precisión.
- Los nombres únicos no distinguen mayúsculas (índice sobre `lower()`).
- Cada línea de compra tiene su propia unidad, y la conversión se hace con la tabla `units`.
- Las sentencias SQL van en mayúsculas para distinguir lo de PostgreSQL de los nombres propios.
- Las restricciones siguen la convención `ck_tabla_columna_regla`, y los índices únicos `uq_`.
- RLS está activado. Las políticas de `008_policies.sql` permiten el acceso a cualquier usuario autenticado, pero todavía no aíslan los datos por usuario. Las tablas de productos, ventas y renglones de venta también usan políticas para usuarios autenticados; los productos y las ventas no tienen política de borrado físico.
- Las llaves foráneas impiden borrar una compra con renglones o un insumo con compras, para proteger el historial.
- Los productos admiten los tipos `principal` y `adicional`; se desactivan con `is_active` en vez de borrarlos.
- Las cantidades de los renglones de venta deben ser positivas y enteras, y el precio unitario debe ser mayor que cero.
- El precio de cada renglón de venta se toma del catálogo al registrar la venta y se conserva en `sale_items.unit_price`; los pagos pueden ser en efectivo o transferencia y deben sumar el total de los renglones.
- La categoría vive en el insumo y no en la línea de compra, para que no pueda variar de una compra a otra.
- El rendimiento promedio vive en supplies, y el real de una compra en actual_yield.
- Los empaques (paquete, bloque, caja...) son unidades con factor 1 que no se convierten entre sí.
- total_price no puede ser 0, porque toda línea de factura tiene un valor.
- purchase_date (cuándo se compró) y created_at (cuándo se digitó) son datos distintos.

## Reglas pendientes para la aplicación

- El formulario pasa el nombre del insumo a minúsculas antes de guardar, porque la base rechaza mayúsculas.
- En una compra, el insumo se elige de una lista y no se escribe. Solo se escribe texto libre al crear un insumo nuevo, y ahí se normaliza y se avisa si ya existe uno parecido.
- La unidad de la línea debe ser de la misma dimensión que la unidad de referencia del insumo.
- Corregir líneas de compra (con fecha de edición) se agregará con un archivo SQL posterior.
- Cuando existan proveedores, el código de factura será único por proveedor.

## Fuera del MVP

Inventario, pedidos, pagos, contabilidad, sedes, proveedores, integración con WhatsApp e inteligencia artificial.