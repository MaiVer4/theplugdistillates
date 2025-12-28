# 🚀 Guía de Configuración de Supabase - Destilados THC Bogotá

Esta guía te ayudará a configurar completamente la base de datos en Supabase para tu aplicación de e-commerce.

## 📋 Índice
1. [Prerrequisitos](#prerrequisitos)
2. [Ejecutar el Script SQL](#ejecutar-el-script-sql)
3. [Crear Usuario Administrador](#crear-usuario-administrador)
4. [Verificar la Configuración](#verificar-la-configuración)
5. [Gestión de Productos](#gestión-de-productos)
6. [Solución de Problemas](#solución-de-problemas)

---

## ✅ Prerrequisitos

- Cuenta de Supabase creada
- Proyecto de Supabase activo (ya tienes uno: `xcdpobgkguknryhblhms`)
- Acceso al panel de Supabase

---

## 🗄️ Ejecutar el Script SQL

### Paso 1: Acceder al SQL Editor

1. Ve a tu panel de Supabase: https://supabase.com/dashboard/project/xcdpobgkguknryhblhms
2. En el menú lateral, haz clic en **"SQL Editor"**
3. Haz clic en **"New Query"** (Nueva Consulta)

### Paso 2: Copiar y Ejecutar el Script

1. Abre el archivo `/supabase-setup.sql` en este proyecto
2. Copia TODO el contenido del archivo
3. Pégalo en el editor SQL de Supabase
4. Haz clic en el botón **"Run"** (▶️ Ejecutar) en la esquina inferior derecha

⏱️ **Tiempo estimado:** 2-3 segundos

### Paso 3: Verificar la Ejecución

Deberías ver un mensaje de éxito que dice algo como:
```
Success. No rows returned
```

Esto es normal porque el script crea tablas y configuraciones, no devuelve datos.

---

## 👤 Crear Usuario Administrador

Después de ejecutar el script SQL, necesitas crear tu primer usuario administrador. Tienes **3 opciones**:

### **Opción 1: Usar la Página Temporal (Recomendado para Primera Vez)**

1. En tu aplicación, ve a la página especial escribiendo en la barra de direcciones:
   ```
   http://localhost:5173/?page=makeadmin
   ```
   O modifica la URL actual agregando `?page=makeadmin` al final

2. Sigue las instrucciones en la página:
   - Crea una cuenta o inicia sesión
   - Ingresa tu email en el formulario
   - Haz clic en "Hacerme Administrador"
   - Recarga la página

3. **IMPORTANTE:** Por seguridad, elimina la ruta después de crear tu admin.

### **Opción 2: Desde el Panel de Supabase**

1. Ve a **Authentication** → **Users** en tu panel de Supabase
2. Haz clic en el usuario que quieres hacer administrador
3. En la sección **User Metadata (raw user_meta_data)**, haz clic en editar
4. Agrega o modifica el JSON:
   ```json
   {
     "name": "Tu Nombre",
     "role": "admin"
   }
   ```
5. Guarda los cambios

### **Opción 3: Con SQL**

1. Ve al **SQL Editor** en Supabase
2. Ejecuta este comando (reemplaza el email):
   ```sql
   UPDATE auth.users 
   SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
   WHERE email = 'tu-email@ejemplo.com';
   ```

---

## ✔️ Verificar la Configuración

### 1. Verificar que las Tablas se Crearon

En el SQL Editor, ejecuta:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name IN ('user_profiles', 'products', 'orders', 'order_items');
```

Deberías ver 4 tablas listadas.

### 2. Verificar los Productos Iniciales

```sql
SELECT id, name, category, price, stock 
FROM public.products 
ORDER BY created_at DESC;
```

Deberías ver 8 productos de ejemplo.

### 3. Verificar tu Rol de Admin

```sql
SELECT email, raw_user_meta_data->>'role' as role
FROM auth.users 
WHERE email = 'tu-email@ejemplo.com';
```

Deberías ver tu email con el rol "admin".

---

## 🛍️ Gestión de Productos

### Desde el Panel de Administración

Una vez que tengas tu usuario admin:

1. Inicia sesión en la aplicación
2. Ve al Panel de Administración (debería aparecer en el menú)
3. En la pestaña **"Productos"**:
   - ✅ Ver todos los productos
   - ➕ Crear nuevos productos
   - ✏️ Editar productos existentes
   - 🗑️ Eliminar productos

### Desde SQL (Avanzado)

**Agregar un producto:**
```sql
INSERT INTO public.products (id, name, category, price, image, description, stock, featured)
VALUES (
  'prod-custom-1',
  'Mi Producto',
  'Destilados Importados',
  99000,
  'https://ejemplo.com/imagen.jpg',
  'Descripción del producto',
  10,
  false
);
```

**Actualizar stock:**
```sql
UPDATE public.products 
SET stock = 20 
WHERE id = 'prod-1';
```

**Marcar como destacado:**
```sql
UPDATE public.products 
SET featured = true 
WHERE id = 'prod-1';
```

---

## 🔧 Solución de Problemas

### Error: "permission denied for table products"

**Solución:** Verifica que hayas ejecutado todo el script SQL, incluyendo las políticas RLS (Row Level Security).

```sql
-- Verificar que RLS esté habilitado
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public';
```

### Los productos no aparecen en el Admin Dashboard

**Causas posibles:**

1. **No eres admin:** Verifica tu rol ejecutando:
   ```sql
   SELECT email, raw_user_meta_data->>'role' as role
   FROM auth.users 
   WHERE id = auth.uid();
   ```

2. **Las tablas están vacías:** Ejecuta de nuevo la sección de "INSERTAR PRODUCTOS INICIALES" del script SQL.

3. **Problema de permisos:** Re-ejecuta las políticas RLS del script.

### Los pedidos no se guardan

**Solución:** Asegúrate de que el trigger para crear perfiles de usuario esté activo:

```sql
-- Verificar triggers
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public';
```

Deberías ver:
- `on_auth_user_created` en `auth.users`
- `update_products_updated_at` en `products`
- `update_orders_updated_at` en `orders`
- `update_stock_on_order` en `order_items`

### Error al crear productos: "NetworkError"

Si aún obtienes este error después de configurar Supabase:

1. **Verifica la conexión:** Asegúrate de que las variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) estén configuradas correctamente o que tu archivo `.env` contenga los valores correctos.

2. **Fallback funcional:** La aplicación debería funcionar en modo local guardando en `localStorage` si Supabase no está disponible.

3. **Revisa la consola del navegador:** Busca mensajes de error específicos.

---

## 📊 Estructura de la Base de Datos

### Tablas Principales

| Tabla | Descripción | Relaciones |
|-------|-------------|------------|
| `user_profiles` | Información extendida de usuarios | → `auth.users` |
| `products` | Catálogo de productos | - |
| `orders` | Pedidos de clientes | → `user_profiles` |
| `order_items` | Items individuales de pedidos | → `orders`, `products` |

### Diagrama de Relaciones

```
auth.users (Supabase Auth)
    ↓
user_profiles (id, email, role, name, etc)
    ↓
orders (id, user_id, total, status, etc)
    ↓
order_items (id, order_id, product_id, quantity, etc)
    ↑
products (id, name, price, stock, etc)
```

---

## 🔐 Seguridad (Row Level Security)

El script configura automáticamente políticas de seguridad para:

- ✅ **Clientes pueden:**
  - Ver productos (todos)
  - Ver solo sus propios pedidos
  - Crear sus propios pedidos
  - Ver y actualizar su propio perfil

- ✅ **Administradores pueden:**
  - Ver, crear, actualizar y eliminar productos
  - Ver todos los pedidos
  - Ver todos los perfiles de usuario
  - Actualizar cualquier pedido

---

## 📱 Funciones Automáticas Configuradas

### 1. Creación Automática de Perfiles
Cuando un usuario se registra, automáticamente se crea su perfil en `user_profiles`.

### 2. Actualización Automática de Stock
Cuando se crea un pedido, el stock de productos se reduce automáticamente.

### 3. Timestamps Automáticos
Los campos `updated_at` se actualizan automáticamente en productos y pedidos.

---

## 🎯 Próximos Pasos

1. ✅ Ejecutar el script SQL
2. ✅ Crear usuario administrador
3. ✅ Iniciar sesión como admin
4. ✅ Verificar que puedes ver el Panel de Administración
5. ✅ Crear/editar algunos productos de prueba
6. ✅ Hacer un pedido de prueba como cliente
7. ✅ Verificar que el pedido aparece en el panel de admin

---

## 📞 Soporte

Si tienes problemas:

1. Revisa la sección [Solución de Problemas](#solución-de-problemas)
2. Verifica que ejecutaste TODO el script SQL
3. Asegúrate de tener el rol de admin configurado
4. Revisa la consola del navegador en busca de errores

---

## 🎉 ¡Listo!

Tu base de datos está completamente configurada y lista para usar. Tu aplicación de e-commerce ahora tiene:

- ✅ Gestión completa de productos
- ✅ Sistema de pedidos funcional
- ✅ Autenticación de usuarios
- ✅ Roles de admin y cliente
- ✅ Seguridad con RLS
- ✅ Sincronización automática
- ✅ Fallback a localStorage

¡Disfruta tu plataforma de e-commerce! 🚀
