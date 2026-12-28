-- ============================================================
-- Non Stop Madness: escalabilidad multi-bus
--
-- Crea un bus adicional junto con sus 44 asientos (32 piso alto
-- + 12 planta baja), sin tocar ni modificar los asientos/reservas
-- del bus-001. Idempotente: si el bus ya existe, solo garantiza
-- que esté activo y no duplica asientos.
--
-- Uso en Supabase -> SQL Editor -> Run:
--   SELECT public.crear_bus_nonstop('bus-002', 'Bus 2 - Non Stop Madness');
--   SELECT public.crear_bus_nonstop('bus-003', 'Bus 3 - Non Stop Madness');
-- ============================================================

CREATE OR REPLACE FUNCTION public.crear_bus_nonstop(
  p_codigo text,
  p_nombre text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_bus_id uuid;
BEGIN
  INSERT INTO public.buses (codigo, nombre, evento, capacidad, piso_alto, planta_baja, activo)
  VALUES (p_codigo, p_nombre, 'nonstop-madness', 44, 32, 12, true)
  ON CONFLICT (codigo) DO UPDATE
    SET activo = true,
        nombre = EXCLUDED.nombre
  RETURNING id INTO v_bus_id;

  IF NOT EXISTS (SELECT 1 FROM public.asientos WHERE bus_id = v_bus_id) THEN
    INSERT INTO public.asientos (bus_id, piso, fila, letra, codigo, estado)
    -- Piso alto: filas 1-11, lados A y B (22 asientos)
    SELECT v_bus_id, 'alto', g, l, 'PA-' || g || l, 'disponible'
    FROM generate_series(1, 11) AS g
    CROSS JOIN (VALUES ('A'), ('B')) AS letras(l)

    UNION ALL
    -- Piso alto: asiento C en fila 1 y filas 3-11 (fila 2 = escaleras) -> 10 asientos
    SELECT v_bus_id, 'alto', g, 'C', 'PA-' || g || 'C', 'disponible'
    FROM generate_series(1, 11) AS g
    WHERE g <> 2

    UNION ALL
    -- Planta baja: filas 1-4, lados A, B y C (12 asientos)
    SELECT v_bus_id, 'bajo', g, l, 'PB-' || g || l, 'disponible'
    FROM generate_series(1, 4) AS g
    CROSS JOIN (VALUES ('A'), ('B'), ('C')) AS letras(l);
  END IF;

  RETURN v_bus_id;
END;
$$;

-- Ejemplo descomentado para agregar el segundo bus:
-- SELECT public.crear_bus_nonstop('bus-002', 'Bus 2 - Non Stop Madness');

-- Verificación de capacidad por bus:
-- SELECT b.codigo, b.nombre, count(a.id) AS asientos
-- FROM public.buses b
-- LEFT JOIN public.asientos a ON a.bus_id = b.id
-- GROUP BY b.codigo, b.nombre
-- ORDER BY b.codigo;
