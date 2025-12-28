-- =====================================================
-- VERIFICAR Y CORREGIR EL PERFIL DE USUARIO
-- =====================================================

-- PASO 1: Ver tu usuario actual
SELECT 
  id,
  email,
  raw_user_meta_data->>'role' as metadata_role,
  created_at
FROM auth.users
WHERE email = 'veramichael617@gmail.com';  -- REEMPLAZA CON TU EMAIL

-- PASO 2: Ver si tienes un perfil en user_profiles
SELECT 
  id,
  email,
  role,
  created_at
FROM public.user_profiles
WHERE email = 'veramichael617@gmail.com';  -- REEMPLAZA CON TU EMAIL

-- PASO 3: Si el paso 2 no devolvió nada, CREA tu perfil manualmente
-- (Copia el ID del paso 1 y reemplázalo aquí)
INSERT INTO public.user_profiles (id, email, role)
VALUES (
  'COPIA-EL-ID-DE-PASO-1-AQUI',  -- UUID del usuario
  'TU-EMAIL-AQUI@ejemplo.com',    -- Tu email
  'admin'                          -- Rol admin
)
ON CONFLICT (id) 
DO UPDATE SET role = 'admin';

-- PASO 4: Verificar que ahora tienes el perfil con rol admin
SELECT 
  id,
  email,
  role
FROM public.user_profiles
WHERE email = 'veramichael617@gmail.com';

-- =====================================================
-- RESULTADO ESPERADO:
-- Paso 1: Debes ver tu usuario con un ID (UUID)
-- Paso 2: Puede estar vacío (ese es el problema)
-- Paso 3: Crea el perfil
-- Paso 4: Debes ver tu perfil con role = 'admin'
-- =====================================================
