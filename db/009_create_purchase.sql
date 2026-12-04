CREATE OR REPLACE FUNCTION public.create_purchase(
    p_purchase_date DATE,
    p_invoice_code  TEXT,
    p_notes         TEXT,
    p_items         JSONB
)
RETURNS INTEGER
LANGUAGE plpgsql
AS $$
DECLARE
    v_purchase_id INTEGER;
BEGIN
    -- Validación del arreglo JSONB
    IF p_items IS NULL 
        OR jsonb_typeof(p_items) <> 'array' 
        OR jsonb_array_length(p_items) = 0 
    THEN
        RAISE EXCEPTION 'La factura debe contener al menos un ítem';
    END IF;

    -- Inserción de la cabecera de la compra
    INSERT INTO public.purchases (
        purchase_date,
        invoice_code,
        notes
    )
    VALUES (
        p_purchase_date,
        NULLIF(p_invoice_code, ''),
        NULLIF(p_notes, '')
    )
    RETURNING id INTO v_purchase_id;

    -- Inserción de los ítems desde el JSONB
    INSERT INTO public.purchase_items (
        purchase_id,
        supply_id,
        unit_id,
        quantity,
        total_price,
        actual_yield
    )
    SELECT
        v_purchase_id,
        item.supply_id,
        item.unit_id,
        item.quantity,
        item.total_price,
        item.actual_yield
    FROM jsonb_to_recordset(p_items) AS item (
        supply_id    INTEGER,
        unit_id      INTEGER,
        quantity     NUMERIC,
        total_price  NUMERIC,
        actual_yield NUMERIC
    );

    RETURN v_purchase_id;
END;
$$;

-- Gestión de permisos (usando la firma de la función)
REVOKE EXECUTE ON FUNCTION public.create_purchase(DATE, TEXT, TEXT, JSONB)
    FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.create_purchase(DATE, TEXT, TEXT, JSONB)
    TO authenticated;
