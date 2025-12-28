-- =====================================================
-- SOLUCIÓN TEMPORAL: Desactivar RLS en products
-- =====================================================
-- ADVERTENCIA: Esto permite que cualquiera cree productos.
-- Solo para desarrollo. NO usar en producción.

-- Desactivar RLS en products
ALTER TABLE public.products DISABLE ROW LEVEL SECURITY;

-- Verificar que se desactivó
SELECT 
  relname as tabla,
  relrowsecurity as rls_habilitado
FROM pg_class 
WHERE relname = 'products';

-- =====================================================
-- Para RE-ACTIVAR RLS más tarde (cuando lo arreglemos):
-- ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
-- =====================================================
