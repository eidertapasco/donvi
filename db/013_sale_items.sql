CREATE TABLE public.sale_items(
	id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	sale_id INTEGER REFERENCES public.sales(id) NOT NULL,
	product_id INTEGER REFERENCES public.products(id) NOT NULL,
	quantity NUMERIC NOT NULL,
	unit_price NUMERIC NOT NULL,
	note TEXT,

	CONSTRAINT ck_sale_items_quantity_positive
		CHECK(quantity > 0),
	CONSTRAINT ck_sale_items_quantity_whole
		CHECK(quantity = trunc(quantity)),
	CONSTRAINT ck_sale_items_unit_price_positive
		CHECK(unit_price > 0),
	CONSTRAINT ck_sale_items_note_format
		CHECK(note IS NULL OR (
			note = btrim(note)
			AND LENGTH(btrim(note)) > 0))
);

CREATE INDEX idx_sale_items_sale_id ON public.sale_items(sale_id);
CREATE INDEX idx_sale_items_product_id ON public.sale_items(product_id);

ALTER TABLE public.sale_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sale_items_select_authenticated" ON public.sale_items;

CREATE POLICY "sale_items_select_authenticated"
ON public.sale_items
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "sale_items_insert_authenticated" ON public.sale_items;

CREATE POLICY "sale_items_insert_authenticated"
ON public.sale_items
FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "sale_items_update_authenticated" ON public.sale_items;

CREATE POLICY "sale_items_update_authenticated"
ON public.sale_items
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "sale_items_delete_authenticated" ON public.sale_items;

CREATE POLICY "sale_items_delete_authenticated"
ON public.sale_items
FOR DELETE
TO authenticated
USING (true);