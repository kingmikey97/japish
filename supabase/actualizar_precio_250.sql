-- ============================================================
-- Non Stop Madness: precio oficial Bs. 250 por asiento
-- Ejecutar una vez en Supabase -> SQL Editor -> Run
-- ============================================================

UPDATE public.configuracion
SET valor = '250',
    descripcion = 'Precio por asiento en Bs. (solo ida)',
    updated_at = now()
WHERE clave = 'precio_asiento';

-- Si por algún motivo la fila no existiera, se crea
INSERT INTO public.configuracion (clave, valor, descripcion)
SELECT 'precio_asiento', '250', 'Precio por asiento en Bs. (solo ida)'
WHERE NOT EXISTS (SELECT 1 FROM public.configuracion WHERE clave = 'precio_asiento');

SELECT clave, valor FROM public.configuracion ORDER BY clave;
