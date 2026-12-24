-- ============================================================
-- Non Stop Madness: arreglar detalle de pasajeros en el panel admin
--
-- Causa: public.pasajeros tiene RLS activo y solo política de INSERT.
-- Al consultar con la anon key, SELECT devuelve 200 OK pero 0 filas,
-- por eso el panel muestra "No se encontraron datos de pasajeros".
--
-- Ejecutar una vez en Supabase -> SQL Editor -> Run
-- ============================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'pasajeros'
      AND policyname = 'Lectura de pasajeros para panel admin'
  ) THEN
    CREATE POLICY "Lectura de pasajeros para panel admin"
      ON public.pasajeros
      FOR SELECT
      TO anon, authenticated
      USING (true);
  END IF;
END $$;

-- Verificación: debe aparecer la política recién creada
SELECT policyname, cmd, roles
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'pasajeros';
