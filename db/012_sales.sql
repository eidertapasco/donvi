CREATE TABLE public.sales(
	id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	sale_date DATE NOT NULL,
	customer_name TEXT,
	notes TEXT,
	created_at TIMESTAMPTZ DEFAULT now() NOT NULL,

	CONSTRAINT ck_sales_customer_name_format
		CHECK(customer_name IS NULL OR (
			customer_name = btrim(customer_name)
			AND LENGTH(btrim(customer_name)) > 0)),
	CONSTRAINT ck_sales_notes_format
		CHECK(notes IS NULL OR (
			notes = btrim(notes)
			AND LENGTH(btrim(notes)) > 0))
);

ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sales_select_authenticated" ON public.sales;

CREATE POLICY "sales_select_authenticated"
ON public.sales
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "sales_insert_authenticated" ON public.sales;

CREATE POLICY "sales_insert_authenticated"
ON public.sales
FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "sales_update_authenticated" ON public.sales;

CREATE POLICY "sales_update_authenticated"
ON public.sales
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);