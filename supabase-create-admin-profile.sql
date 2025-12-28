-- =====================================================
-- CREAR TU PERFIL DE ADMIN EN user_profiles
-- =====================================================

-- Esto toma tu usuario actual de auth.users y crea el perfil en user_profiles
INSERT INTO public.user_profiles (id, email, role)
SELECT 
  auth.uid(),
  (SELECT email FROM auth.users WHERE id = auth.uid()),
  'admin'
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_profiles WHERE id = auth.uid()
);

-- Verificar que se creó correctamente
SELECT 
  id,
  email,
  role,
  created_at
FROM public.user_profiles
WHERE id = auth.uid();

-- Verificar que is_admin() ahora devuelve TRUE
SELECT public.is_admin() as soy_admin;

-- =====================================================
-- RESULTADO ESPERADO:
-- - Fila 1: Tu perfil con role = 'admin'
-- - Fila 2: soy_admin = true
-- =====================================================
