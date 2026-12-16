CREATE TABLE public.sale_payments(
	id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
	sale_id INTEGER REFERENCES public.sales(id) NOT NULL,
	payment_type TEXT NOT NULL,
	amount NUMERIC NOT NULL,
	created_at TIMESTAMPTZ DEFAULT now() NOT NULL,

	CONSTRAINT ck_sale_payments_payment_type_valid
		CHECK(payment_type IN ('efectivo', 'transferencia')),
	CONSTRAINT ck_sale_payments_amount_positive
		CHECK(amount > 0)
);

CREATE INDEX idx_sale_payments_sale_id ON public.sale_payments(sale_id);

ALTER TABLE public.sale_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sale_payments_select_authenticated" ON public.sale_payments;

CREATE POLICY "sale_payments_select_authenticated"
ON public.sale_payments
FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "sale_payments_insert_authenticated" ON public.sale_payments;

CREATE POLICY "sale_payments_insert_authenticated"
ON public.sale_payments
FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "sale_payments_update_authenticated" ON public.sale_payments;

CREATE POLICY "sale_payments_update_authenticated"
ON public.sale_payments
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

DROP POLICY IF EXISTS "sale_payments_delete_authenticated" ON public.sale_payments;

CREATE POLICY "sale_payments_delete_authenticated"
ON public.sale_payments
FOR DELETE
TO authenticated
USING (true);