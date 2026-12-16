CREATE OR REPLACE FUNCTION public.create_sale(
    p_sale_date    DATE,
    p_customer_name TEXT,
    p_notes        TEXT,
    p_items        JSONB,
    p_payments     JSONB
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_sale_id       INTEGER;
    v_items_total   NUMERIC;
    v_payments_total NUMERIC;
BEGIN
    IF p_items IS NULL
        OR jsonb_typeof(p_items) <> 'array'
        OR jsonb_array_length(p_items) = 0
    THEN
        RAISE EXCEPTION 'La venta debe contener al menos un ítem';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements(p_items) AS item
        WHERE jsonb_typeof(item.value) <> 'object'
            OR NOT item.value ? 'product_id'
            OR NOT item.value ? 'quantity'
            OR EXISTS (
                SELECT 1
                FROM jsonb_object_keys(item.value) AS key
                WHERE key NOT IN ('product_id', 'quantity', 'note')
            )
            OR jsonb_typeof(item.value -> 'product_id') <> 'number'
            OR jsonb_typeof(item.value -> 'quantity') <> 'number'
            OR (item.value ->> 'product_id')::NUMERIC <> trunc((item.value ->> 'product_id')::NUMERIC)
            OR (
                item.value ? 'note'
                AND jsonb_typeof(item.value -> 'note') NOT IN ('string', 'null')
            )
    ) THEN
        RAISE EXCEPTION 'Cada línea solo puede contener product_id, quantity y note';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM jsonb_to_recordset(p_items) AS item (
            product_id INTEGER,
            quantity NUMERIC,
            note TEXT
        )
        WHERE item.quantity <= 0
            OR item.quantity <> trunc(item.quantity)
            OR NOT EXISTS (
                SELECT 1
                FROM public.products AS product
                WHERE product.id = item.product_id
                    AND product.is_active
            )
    ) THEN
        RAISE EXCEPTION 'Hay una línea con cantidad inválida o producto inexistente/inactivo';
    END IF;

    IF p_payments IS NULL
        OR jsonb_typeof(p_payments) <> 'array'
        OR jsonb_array_length(p_payments) = 0
    THEN
        RAISE EXCEPTION 'La venta debe contener al menos un pago';
    END IF;

    SELECT COALESCE(SUM(item.quantity * product.price), 0)
    INTO v_items_total
    FROM jsonb_to_recordset(p_items) AS item (
        product_id INTEGER,
        quantity NUMERIC,
        note TEXT
    )
    JOIN public.products AS product
        ON product.id = item.product_id
        AND product.is_active;

    SELECT COALESCE(SUM(payment.amount), 0)
    INTO v_payments_total
    FROM jsonb_to_recordset(p_payments) AS payment (
        payment_type TEXT,
        amount NUMERIC
    );

    IF v_payments_total <> v_items_total THEN
        RAISE EXCEPTION 'El total de los pagos no coincide con el total de la venta';
    END IF;

    INSERT INTO public.sales (
        sale_date,
        customer_name,
        notes
    )
    VALUES (
        p_sale_date,
        NULLIF(btrim(p_customer_name), ''),
        NULLIF(btrim(p_notes), '')
    )
    RETURNING id INTO v_sale_id;

    INSERT INTO public.sale_items (
        sale_id,
        product_id,
        quantity,
        unit_price,
        note
    )
    SELECT
        v_sale_id,
        item.product_id,
        item.quantity,
        product.price,
        NULLIF(btrim(item.note), '')
    FROM jsonb_to_recordset(p_items) AS item (
        product_id INTEGER,
        quantity NUMERIC,
        note TEXT
    )
    JOIN public.products AS product
        ON product.id = item.product_id
        AND product.is_active;

    INSERT INTO public.sale_payments (
        sale_id,
        payment_type,
        amount
    )
    SELECT
        v_sale_id,
        payment.payment_type,
        payment.amount
    FROM jsonb_to_recordset(p_payments) AS payment (
        payment_type TEXT,
        amount NUMERIC
    );

    RETURN v_sale_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_sale(
    DATE,
    TEXT,
    TEXT,
    JSONB,
    JSONB
) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_sale(
    DATE,
    TEXT,
    TEXT,
    JSONB,
    JSONB
) TO authenticated;
