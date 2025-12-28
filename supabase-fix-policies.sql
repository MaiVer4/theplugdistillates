-- =====================================================
-- FIX: Políticas RLS para productos
-- =====================================================
-- Este script corrige el error "permission denied for table users"

-- Primero, eliminamos las políticas antiguas que causan el problema
DROP POLICY IF EXISTS "Solo admins pueden crear productos" ON public.products;
DROP POLICY IF EXISTS "Solo admins pueden actualizar productos" ON public.products;
DROP POLICY IF EXISTS "Solo admins pueden eliminar productos" ON public.products;
DROP POLICY IF EXISTS "Los admins pueden ver todos los perfiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Los admins pueden ver todos los pedidos" ON public.orders;
DROP POLICY IF EXISTS "Los admins pueden actualizar todos los pedidos" ON public.orders;
DROP POLICY IF EXISTS "Los admins pueden ver todos los items de pedidos" ON public.order_items;

-- Ahora creamos las políticas correctas usando user_profiles
CREATE POLICY "Solo admins pueden crear productos"
  ON public.products FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Solo admins pueden actualizar productos"
  ON public.products FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Solo admins pueden eliminar productos"
  ON public.products FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Políticas para user_profiles
CREATE POLICY "Los admins pueden ver todos los perfiles"
  ON public.user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles up
      WHERE up.id = auth.uid()
      AND up.role = 'admin'
    )
  );

-- Políticas para orders
CREATE POLICY "Los admins pueden ver todos los pedidos"
  ON public.orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

CREATE POLICY "Los admins pueden actualizar todos los pedidos"
  ON public.orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- Políticas para order_items
CREATE POLICY "Los admins pueden ver todos los items de pedidos"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.role = 'admin'
    )
  );

-- =====================================================
-- VERIFICAR QUE TODO FUNCIONÓ
-- =====================================================
-- Ejecuta esta consulta después para verificar:
-- SELECT tablename, policyname FROM pg_policies WHERE tablename = 'products';
