-- =====================================================
-- PASO 1: Ver todos los usuarios en auth.users
-- =====================================================
-- Encuentra tu email y COPIA el ID (UUID)

SELECT 
  id,
  email,
  created_at
FROM auth.users
ORDER BY created_at DESC;

-- =====================================================
-- PASO 2: Crea tu perfil manualmente
-- =====================================================
-- IMPORTANTE: Reemplaza los valores entre comillas:
-- - 'COPIA-EL-UUID-AQUI' → El UUID del paso 1
-- - 'tu-email@ejemplo.com' → Tu email real

INSERT INTO public.user_profiles (id, email, role)
VALUES (
  'COPIA-EL-UUID-AQUI',     -- UUID del paso 1
  'tu-email@ejemplo.com',    -- Tu email
  'admin'                    -- Rol admin
)
ON CONFLICT (id) 
DO UPDATE SET role = 'admin';

-- =====================================================
-- PASO 3: Verificar que se creó correctamente
-- =====================================================

SELECT 
  id,
  email,
  role,
  created_at
FROM public.user_profiles;

-- =====================================================
-- INSTRUCCIONES:
-- 1. Ejecuta solo el PASO 1 primero
-- 2. Copia el UUID de tu usuario
-- 3. Reemplaza 'COPIA-EL-UUID-AQUI' y 'tu-email@ejemplo.com' en el PASO 2
-- 4. Ejecuta el PASO 2 y 3
-- =====================================================
