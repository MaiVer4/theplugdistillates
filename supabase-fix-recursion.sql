-- =====================================================
-- FIX: Eliminar recursión infinita en las políticas
-- =====================================================

-- PASO 1: Eliminar TODAS las políticas actuales para empezar limpio
DROP POLICY IF EXISTS "Todos pueden ver productos" ON public.products;
DROP POLICY IF EXISTS "Solo admins pueden crear productos" ON public.products;
DROP POLICY IF EXISTS "Solo admins pueden actualizar productos" ON public.products;
DROP POLICY IF EXISTS "Solo admins pueden eliminar productos" ON public.products;

DROP POLICY IF EXISTS "Los usuarios pueden ver su propio perfil" ON public.user_profiles;
DROP POLICY IF EXISTS "Los admins pueden ver todos los perfiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Los usuarios pueden actualizar su propio perfil" ON public.user_profiles;

DROP POLICY IF EXISTS "Los usuarios pueden ver sus propios pedidos" ON public.orders;
DROP POLICY IF EXISTS "Los admins pueden ver todos los pedidos" ON public.orders;
DROP POLICY IF EXISTS "Los usuarios pueden crear sus propios pedidos" ON public.orders;
DROP POLICY IF EXISTS "Los admins pueden actualizar todos los pedidos" ON public.orders;

DROP POLICY IF EXISTS "Los usuarios pueden ver los items de sus pedidos" ON public.order_items;
DROP POLICY IF EXISTS "Los admins pueden ver todos los items de pedidos" ON public.order_items;
DROP POLICY IF EXISTS "Los usuarios pueden crear items en sus pedidos" ON public.order_items;

-- PASO 2: Crear una función segura para verificar si un usuario es admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PASO 3: Políticas para PRODUCTS (sin recursión)
CREATE POLICY "Todos pueden ver productos"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "Solo admins pueden crear productos"
  ON public.products FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "Solo admins pueden actualizar productos"
  ON public.products FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "Solo admins pueden eliminar productos"
  ON public.products FOR DELETE
  USING (public.is_admin());

-- PASO 4: Políticas para USER_PROFILES (sin recursión - usa auth.uid() directo)
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON public.user_profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON public.user_profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Los usuarios pueden insertar su propio perfil"
  ON public.user_profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- Política especial para que admins vean todos los perfiles
-- (La función is_admin() ya incluye SELECT en user_profiles, así que no hay recursión)
CREATE POLICY "Los admins pueden ver todos los perfiles"
  ON public.user_profiles FOR SELECT
  USING (public.is_admin());

-- PASO 5: Políticas para ORDERS
CREATE POLICY "Los usuarios pueden ver sus propios pedidos"
  ON public.orders FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Los usuarios pueden crear sus propios pedidos"
  ON public.orders FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Los admins pueden actualizar pedidos"
  ON public.orders FOR UPDATE
  USING (public.is_admin());

-- PASO 6: Políticas para ORDER_ITEMS
CREATE POLICY "Los usuarios pueden ver items de sus pedidos"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
    OR public.is_admin()
  );

CREATE POLICY "Los usuarios pueden crear items en sus pedidos"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- =====================================================
-- VERIFICACIÓN
-- =====================================================
-- Verificar que las políticas se crearon correctamente
SELECT 
  schemaname,
  tablename,
  policyname,
  cmd
FROM pg_policies 
WHERE tablename IN ('products', 'user_profiles', 'orders', 'order_items')
ORDER BY tablename, policyname;

-- Verificar que la función se creó
SELECT proname, prosrc 
FROM pg_proc 
WHERE proname = 'is_admin';
