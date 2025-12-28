-- =====================================================
-- DEBUG COMPLETO: Verificar configuración de RLS
-- =====================================================

-- 1. Verificar tu usuario actual (copia el ID)
SELECT 
  'Tu usuario actual:' as paso,
  id as user_id,
  email,
  created_at
FROM auth.users
WHERE id = auth.uid();

-- 2. Verificar tu perfil en user_profiles
SELECT 
  'Tu perfil en user_profiles:' as paso,
  id,
  email,
  role,
  created_at
FROM public.user_profiles
WHERE id = auth.uid();

-- 3. Verificar si la función is_admin() funciona
SELECT 
  'Resultado de is_admin():' as paso,
  public.is_admin() as soy_admin;

-- 4. Ver las políticas actuales de products
SELECT 
  'Políticas de products:' as paso,
  policyname,
  cmd,
  qual,
  with_check
FROM pg_policies 
WHERE tablename = 'products';

-- 5. Verificar que RLS está habilitado en products
SELECT 
  'RLS habilitado en products:' as paso,
  relname as tabla,
  relrowsecurity as rls_habilitado
FROM pg_class 
WHERE relname = 'products';

-- =====================================================
-- SI LA FUNCIÓN is_admin() DEVUELVE FALSE:
-- Ejecuta esto para crear tu perfil manualmente
-- =====================================================

-- Primero obtén tu user_id del paso 1, luego ejecuta:
/*
INSERT INTO public.user_profiles (id, email, role)
SELECT 
  auth.uid(),
  (SELECT email FROM auth.users WHERE id = auth.uid()),
  'admin'
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_profiles WHERE id = auth.uid()
);
*/

-- Después verifica de nuevo:
/*
SELECT public.is_admin();
*/
