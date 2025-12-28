-- =====================================================
-- REACTIVAR RLS en products (ahora que tienes perfil admin)
-- =====================================================

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Verificar que se reactivó
SELECT 
  relname as tabla,
  relrowsecurity as rls_habilitado
FROM pg_class 
WHERE relname = 'products';

-- Verificar que sigues siendo admin
SELECT public.is_admin() as soy_admin;

-- =====================================================
-- RESULTADO ESPERADO:
-- - rls_habilitado = true
-- - soy_admin = true
-- =====================================================
