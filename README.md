# Donvi

Donvi es un sistema de gestión para un negocio de comidas rápidas de Pijao, Quindío, Colombia. Busca reemplazar las cuentas en papel y las hojas de cálculo por flujos claros para registrar compras y ventas, y preparar el análisis de costos y rentabilidad.

La aplicación está desplegada en [donvi.vercel.app](https://donvi.vercel.app) y continúa en desarrollo.

## Estado del proyecto

### Implementado

- Inicio y cierre de sesión con correo y contraseña mediante Supabase Auth.
- Panel con navegación lateral adaptable a móviles.
- Consulta y creación de categorías, unidades e insumos.
- Registro de compras con varias líneas, validación de unidades compatibles, cálculo del total y una revisión antes de confirmar.
- Listado y detalle de compras.
- Registro de ventas con fecha, cliente opcional, notas y método de pago (`efectivo` o `transferencia`).
- Selección de productos principales y adicionales, cantidades y adicionales asociados a unidades de un producto principal.
- Pantalla de revisión de venta, con opción de quitar productos antes de confirmar.
- Listado y detalle de ventas, incluyendo productos, pagos y totales.
- Validación de formularios con Zod y registro de compras y ventas mediante funciones transaccionales de PostgreSQL.
- Políticas RLS para el acceso autenticado y tipos TypeScript generados desde el esquema de Supabase.

### Pendiente

- Interfaz para administrar el catálogo de productos; actualmente se carga desde los productos activos de la base de datos.
- Proveedores y unicidad de facturas por proveedor.
- Edición y eliminación de insumos y compras, y corrección de renglones históricos de compra.
- Inventario, pedidos y análisis de costos y rentabilidad.

## Tecnologías

Next.js, React, TypeScript, Tailwind CSS, Zod y PostgreSQL en Supabase. Prettier se usa para formatear el código y ordenar imports y clases de Tailwind CSS.

## Cómo levantar el proyecto

1. Clonar el repositorio.
2. Instalar dependencias: `npm install`.
3. Crear `.env.local` en la raíz con las variables configuradas en Supabase (**Project Settings → API**). No subir este archivo a Git:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
4. Iniciar el servidor: `npm run dev`.
5. Abrir `http://localhost:3000`.

## Arquitectura

- `lib/supabase/client.ts` crea el cliente de Supabase para el navegador; `lib/supabase/server.ts` lo crea para componentes y acciones de servidor.
- `proxy.ts` conecta `lib/supabase/proxy.ts` para verificar y renovar la sesión. Las rutas del panel se agrupan bajo `app/(dashboard)/` y comparten su layout.
- Las acciones de servidor validan los datos con esquemas Zod antes de invocar las operaciones de escritura en Supabase.
- `app/(dashboard)/purchases/` contiene el listado, formulario y detalle de compras. `actions/purchases.ts` verifica insumos y compatibilidad de unidades antes de llamar a `create_purchase`.
- `app/(dashboard)/sales/` contiene el listado, formulario y detalle de ventas. `lib/sales/build-sale-items.ts` convierte las configuraciones del formulario y sus adicionales en renglones para la venta; `actions/sales.ts` valida los datos y llama a `create_sale`.
- Las páginas de listado y detalle consultan Supabase desde componentes de servidor usando la sesión autenticada.

## Base de datos

Los archivos SQL de `db/` se ejecutan manualmente y en orden numérico en cada entorno. En Supabase también hay que exponer las tablas necesarias a la API. Las políticas RLS actuales permiten el acceso a usuarios autenticados, pero todavía no aíslan los datos por usuario.

- `001`–`004`: categorías y unidades, con sus datos iniciales.
- `005`–`009`: insumos, compras, renglones, políticas y función `create_purchase`.
- `010`–`011`: catálogo y datos iniciales de productos.
- `012`–`015`: ventas, renglones, pagos y función `create_sale`.
- `lib/supabase/database.types.ts` contiene los tipos generados del esquema.

`actions/purchases.ts` verifica la compatibilidad de las unidades y luego `create_purchase` registra la compra y sus renglones en una transacción. `create_sale` registra el encabezado, sus renglones y pagos en una transacción; comprueba que haya productos y pagos, que los productos estén activos, que las cantidades sean enteros positivos y que los pagos coincidan con el total calculado usando los precios vigentes del catálogo.

Estado de ejecución de migraciones registrado en el proyecto:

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

- Se usa `numeric` en PostgreSQL para dinero y cantidades, en lugar de `float`.
- El precio de cada renglón de venta se toma del catálogo al registrar y se conserva en `sale_items.unit_price` como precio histórico.
- Los adicionales del formulario se guardan como renglones de venta propios; su cantidad se multiplica por la cantidad de unidades a las que se aplican.
- Los pagos de una venta deben sumar el total de sus renglones. El flujo actual registra efectivo o transferencia.
- El cliente y las notas vacías de una venta, y el código de factura y las notas vacías de una compra, se guardan como `NULL`.
- Los productos admiten los tipos `principal` y `adicional`; se desactivan con `is_active` en vez de borrarlos.
- `sale_date` y `created_at` representan momentos distintos: la fecha de la venta y la fecha en que se registró.
- Los nombres únicos se comparan sin distinguir mayúsculas. Las restricciones usan la convención `ck_tabla_columna_regla` y los índices únicos `uq_`.
- En compras, cada renglón conserva su unidad y solo se permiten unidades compatibles con la dimensión del insumo. Los empaques no se convierten entre sí.
