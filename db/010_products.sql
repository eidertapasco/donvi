CREATE TABLE public.products(
	id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	name TEXT NOT NULL,
	price NUMERIC NOT NULL,
	product_type TEXT NOT NULL,
	is_active BOOLEAN DEFAULT TRUE NOT NULL,
	created_at TIMESTAMPTZ DEFAULT now() NOT NULL,

	CONSTRAINT ck_products_name_format
		CHECK(
			name = btrim(name)
			AND LENGTH(btrim(name)) > 0
			AND name = LOWER(name)),
	CONSTRAINT ck_products_price_positive
		CHECK(price > 0),
	CONSTRAINT ck_products_product_type_valid
		CHECK(product_type IN ('principal', 'adicional'))
);

CREATE UNIQUE INDEX uq_products_name ON public.products(LOWER(name));

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Creación de politicas para el acceso restringido a products
DROP POLICY IF EXISTS "products_select_authenticated" ON public.products;

CREATE POLICY "products_select_authenticated"
ON public.products
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "products_insert_authenticated" ON public.products;

CREATE POLICY "products_insert_authenticated"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "products_update_authenticated" ON public.products;

CREATE POLICY "products_update_authenticated"
ON public.products
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);
