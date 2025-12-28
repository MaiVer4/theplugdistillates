-- =====================================================
-- DESTILADOS THC BOGOTÁ - CONFIGURACIÓN DE BASE DE DATOS
-- =====================================================
-- Este script configura todas las tablas necesarias para la aplicación
-- Ejecuta este código en el SQL Editor de Supabase

-- =====================================================
-- 1. TABLA DE PERFILES DE USUARIO
-- =====================================================
-- Extiende la información de auth.users con datos adicionales
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  role TEXT DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone TEXT,
  address TEXT,
  city TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad para user_profiles
CREATE POLICY "Los usuarios pueden ver su propio perfil"
  ON public.user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Los usuarios pueden actualizar su propio perfil"
  ON public.user_profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Los admins pueden ver todos los perfiles"
  ON public.user_profiles FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

-- Función para crear perfil automáticamente cuando se registra un usuario
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'customer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil automáticamente
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- 2. TABLA DE PRODUCTOS
-- =====================================================
CREATE TABLE IF NOT EXISTS public.products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL CHECK (price >= 0),
  image TEXT NOT NULL,
  description TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  featured BOOLEAN DEFAULT FALSE,
  rating DECIMAL(3, 2) DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  reviews INTEGER DEFAULT 0 CHECK (reviews >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(featured);

-- Habilitar Row Level Security
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad para products
CREATE POLICY "Todos pueden ver productos"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "Solo admins pueden crear productos"
  ON public.products FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

CREATE POLICY "Solo admins pueden actualizar productos"
  ON public.products FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

CREATE POLICY "Solo admins pueden eliminar productos"
  ON public.products FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar updated_at en products
DROP TRIGGER IF EXISTS update_products_updated_at ON public.products;
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 3. TABLA DE PEDIDOS
-- =====================================================
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email TEXT NOT NULL,
  user_name TEXT,
  user_phone TEXT,
  user_address TEXT,
  user_city TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'shipped', 'delivered', 'cancelled')),
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  shipping_cost DECIMAL(10, 2) DEFAULT 0 CHECK (shipping_cost >= 0),
  tax DECIMAL(10, 2) DEFAULT 0 CHECK (tax >= 0),
  total DECIMAL(10, 2) NOT NULL CHECK (total >= 0),
  payment_method TEXT,
  payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded')),
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);

-- Habilitar Row Level Security
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad para orders
CREATE POLICY "Los usuarios pueden ver sus propios pedidos"
  ON public.orders FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Los usuarios pueden crear sus propios pedidos"
  ON public.orders FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Los admins pueden ver todos los pedidos"
  ON public.orders FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

CREATE POLICY "Los admins pueden actualizar todos los pedidos"
  ON public.orders FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

-- Trigger para actualizar updated_at en orders
DROP TRIGGER IF EXISTS update_orders_updated_at ON public.orders;
CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- 4. TABLA DE ITEMS DE PEDIDOS
-- =====================================================
CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  product_id TEXT REFERENCES public.products(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  product_category TEXT,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  unit_price DECIMAL(10, 2) NOT NULL CHECK (unit_price >= 0),
  subtotal DECIMAL(10, 2) NOT NULL CHECK (subtotal >= 0),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

-- Habilitar Row Level Security
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad para order_items
CREATE POLICY "Los usuarios pueden ver los items de sus propios pedidos"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE public.orders.id = order_items.order_id
      AND public.orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Los usuarios pueden crear items en sus propios pedidos"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE public.orders.id = order_items.order_id
      AND public.orders.user_id = auth.uid()
    )
  );

CREATE POLICY "Los admins pueden ver todos los items de pedidos"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND (auth.users.raw_user_meta_data->>'role')::text = 'admin'
    )
  );

-- =====================================================
-- 5. INSERTAR PRODUCTOS INICIALES
-- =====================================================
-- Productos de ejemplo (puedes modificarlos o eliminarlos después)
INSERT INTO public.products (id, name, category, price, image, description, stock, featured, rating, reviews)
VALUES
  ('prod-1', 'STIIIZY Premium THC Pod', 'Destilados Importados', 89000, 'https://images.unsplash.com/photo-1582719366989-df1a87b0ab99?w=500', 'Pod de THC destilado premium importado de California. Concentración 85% THC.', 15, true, 4.8, 127),
  ('prod-2', 'Raw Garden Live Resin Cart', 'Destilados Importados', 95000, 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=500', 'Cartucho de Live Resin de máxima calidad. Sabor auténtico y potente.', 12, true, 4.9, 203),
  ('prod-3', 'Batería CCELL M3 Plus', 'Baterías', 35000, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500', 'Batería premium con control de voltaje. Compatible con cartuchos 510.', 25, false, 4.7, 89),
  ('prod-4', 'Puff Bar Plus THC', 'Desechables', 45000, 'https://images.unsplash.com/photo-1609682069149-36c3d98d6487?w=500', 'Vape desechable con THC destilado. 800 puffs aproximadamente.', 30, true, 4.5, 156),
  ('prod-5', 'Destilado THC Nacional 1g', 'Destilados Nacionales', 65000, 'https://images.unsplash.com/photo-1585553616435-2dc0a54e271d?w=500', 'Destilado de THC de producción nacional. Pureza 80%.', 20, false, 4.6, 92),
  ('prod-6', 'Friendly Farms Cart', 'Destilados Importados', 110000, 'https://images.unsplash.com/photo-1608889825103-eb5ed706a0b3?w=500', 'Cartucho premium Friendly Farms. Calidad excepcional.', 8, false, 5.0, 178),
  ('prod-7', 'Batería Yocan Uni Pro', 'Baterías', 55000, 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=500', 'Batería ajustable con pantalla OLED. La mejor del mercado.', 18, false, 4.8, 145),
  ('prod-8', 'Cookies Desechable 2g', 'Desechables', 75000, 'https://images.unsplash.com/photo-1582719471384-894fbb16e074?w=500', 'Desechable premium marca Cookies. 2g de THC destilado.', 15, false, 4.7, 234)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- 6. FUNCIONES ÚTILES PARA LA APLICACIÓN
-- =====================================================

-- Función para obtener estadísticas del dashboard
CREATE OR REPLACE FUNCTION public.get_admin_stats()
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'total_products', (SELECT COUNT(*) FROM public.products),
    'total_orders', (SELECT COUNT(*) FROM public.orders),
    'total_revenue', (SELECT COALESCE(SUM(total), 0) FROM public.orders WHERE payment_status = 'paid'),
    'pending_orders', (SELECT COUNT(*) FROM public.orders WHERE status = 'pending'),
    'low_stock_products', (SELECT COUNT(*) FROM public.products WHERE stock < 5)
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para actualizar stock después de un pedido
CREATE OR REPLACE FUNCTION public.update_product_stock()
RETURNS TRIGGER AS $$
BEGIN
  -- Reducir el stock del producto
  UPDATE public.products
  SET stock = stock - NEW.quantity
  WHERE id = NEW.product_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para actualizar stock automáticamente
DROP TRIGGER IF EXISTS update_stock_on_order ON public.order_items;
CREATE TRIGGER update_stock_on_order
  AFTER INSERT ON public.order_items
  FOR EACH ROW EXECUTE FUNCTION public.update_product_stock();

-- =====================================================
-- 7. VISTAS ÚTILES
-- =====================================================

-- Vista para pedidos con detalles completos
CREATE OR REPLACE VIEW public.orders_with_items AS
SELECT 
  o.id,
  o.user_id,
  o.user_email,
  o.user_name,
  o.status,
  o.total,
  o.created_at,
  json_agg(
    json_build_object(
      'product_name', oi.product_name,
      'quantity', oi.quantity,
      'unit_price', oi.unit_price,
      'subtotal', oi.subtotal
    )
  ) as items
FROM public.orders o
LEFT JOIN public.order_items oi ON o.id = oi.order_id
GROUP BY o.id, o.user_id, o.user_email, o.user_name, o.status, o.total, o.created_at;

-- =====================================================
-- CONFIGURACIÓN COMPLETADA
-- =====================================================
-- 
-- ✅ Tablas creadas:
--    - user_profiles: Perfiles de usuario extendidos
--    - products: Catálogo de productos
--    - orders: Pedidos de clientes
--    - order_items: Items individuales de cada pedido
--
-- ✅ Seguridad configurada:
--    - Row Level Security (RLS) habilitado en todas las tablas
--    - Políticas para admins y clientes
--
-- ✅ Funciones automáticas:
--    - Creación automática de perfiles
--    - Actualización automática de timestamps
--    - Actualización automática de stock
--
-- ✅ Productos de ejemplo insertados
--
-- 🔑 PRÓXIMO PASO:
--    Crea tu cuenta de administrador usando:
--    1. La página /makeadmin que ya tienes
--    2. O ejecutando en SQL Editor:
--       UPDATE auth.users 
--       SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
--       WHERE email = 'tu-email@ejemplo.com';
--
-- =====================================================
