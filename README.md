# 🛍️ Destilados THC Bogotá - Plataforma E-Commerce

Una plataforma completa de e-commerce construida con React, TypeScript, Tailwind CSS y Supabase, diseñada para la venta de destilados THC en Bogotá.

![React](https://img.shields.io/badge/react-18.3.1-blue)
![TypeScript](https://img.shields.io/badge/typescript-5.6.2-blue)
![Tailwind CSS](https://img.shields.io/badge/tailwind-4.0-blue)
![Supabase](https://img.shields.io/badge/supabase-latest-green)

## ✨ Características Principales

### 🛒 Para Clientes
- 📱 **Diseño Mobile-First**: Totalmente responsivo y optimizado para dispositivos móviles
- 🔍 **Búsqueda y Filtrado**: Sistema avanzado de búsqueda y filtros por categoría
- 🛒 **Carrito de Compras**: Persistencia en localStorage con sincronización en tiempo real
- 👤 **Autenticación**: Registro e inicio de sesión con soporte para OAuth
- 📦 **Seguimiento de Pedidos**: Historial completo de pedidos con estados
- ⭐ **Productos Destacados**: Sección especial para productos premium
- 🎨 **Interfaz Moderna**: Diseño limpio con animaciones suaves

### 👨‍💼 Para Administradores
- 📊 **Dashboard Completo**: Estadísticas de ventas, productos y pedidos
- ➕ **Gestión de Productos**: Crear, editar y eliminar productos fácilmente
- 📦 **Gestión de Pedidos**: Ver y administrar todos los pedidos
- 👥 **Gestión de Usuarios**: Control de roles (cliente/admin)
- 📈 **Métricas en Tiempo Real**: Total de productos, pedidos e ingresos
- 🔐 **Acceso Seguro**: Protección basada en roles con RLS

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js 18+ instalado
- Cuenta de Supabase (gratis)
- Git

### Instalación

```bash
# Clonar el repositorio
git clone https://github.com/tu-usuario/destilados-thc-bogota.git
cd destilados-thc-bogota

# Instalar dependencias (usar `npm ci` en CI)
npm install

# Iniciar servidor de desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### Integración continua

Este repositorio incluye un workflow de GitHub Actions (`.github/workflows/ci.yml`) que ejecuta instalación, lint, type-check, build y tests en cada push/PR a `main` (o `master`). Asegúrate de que `VITE_SUPABASE_*` esté configurado en tus variables de entorno de CI cuando sea necesario.

### Configuración de Supabase

**📚 Sigue la guía completa:** Ver `SUPABASE-SETUP-GUIDE.md`

**Resumen rápido:**

1. Abre el SQL Editor en tu proyecto de Supabase
2. Copia y ejecuta todo el contenido de `/supabase-setup.sql`
3. Crea tu usuario administrador (ver guía)

### Variables de Entorno

Las credenciales de Supabase deben configurarse mediante variables de entorno. Añade un archivo `.env` con las siguientes variables (ver `.env.example`):

```env
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anonima
ALLOWED_ORIGINS=https://tu-dominio.com
```

No comites el archivo `.env` ni claves privadas en el repositorio; usa las variables de entorno de tu proveedor de despliegue en producción.

## 📁 Estructura del Proyecto

```
destilados-thc-bogota/
├── src/
│   ├── app/
│   │   ├── components/       # Componentes reutilizables
│   │   │   ├── ui/          # Componentes de UI (Button, Card, etc.)
│   │   │   ├── Header.tsx   # Encabezado con navegación
│   │   │   └── Footer.tsx   # Pie de página
│   │   ├── contexts/        # Contextos de React
│   │   │   ├── AuthContext.tsx    # Autenticación
│   │   │   └── CartContext.tsx    # Carrito de compras
│   │   ├── pages/           # Páginas de la aplicación
│   │   │   ├── HomePage.tsx
│   │   │   ├── CatalogPage.tsx
│   │   │   ├── ProductDetailPage.tsx
│   │   │   ├── CartPage.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   ├── OrdersPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── RegisterPage.tsx
│   │   ├── utils/           # Utilidades
│   │   │   └── supabase.ts  # Cliente de Supabase
│   │   └── App.tsx          # Componente principal
│   ├── data/
│   │   └── products.json    # Datos de productos por defecto
│   └── styles/
│       ├── theme.css        # Tema y variables
│       └── fonts.css        # Fuentes personalizadas
├── supabase-setup.sql       # Script de configuración DB
├── SUPABASE-SETUP-GUIDE.md  # Guía de Supabase
├── DEPLOYMENT-GUIDE.md      # Guía de despliegue
└── package.json
```

## 🗄️ Base de Datos

### Tablas

- **`user_profiles`**: Perfiles de usuario extendidos con roles
- **`products`**: Catálogo completo de productos
- **`orders`**: Pedidos de clientes
- **`order_items`**: Items individuales de cada pedido

### Seguridad

- ✅ Row Level Security (RLS) habilitado
- ✅ Políticas específicas para clientes y admins
- ✅ Triggers automáticos para actualización de stock
- ✅ Funciones para estadísticas del dashboard

## 🔐 Autenticación y Roles

### Roles Disponibles

- **`customer`** (por defecto): Acceso a catálogo, carrito y pedidos propios
- **`admin`**: Acceso completo al panel de administración

### Crear Usuario Administrador

**Opción 1 - Página Temporal:**
```
http://localhost:5173/?page=makeadmin
```

**Opción 2 - SQL en Supabase:**
```sql
UPDATE auth.users 
SET raw_user_meta_data = raw_user_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'tu-email@ejemplo.com';
```

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18.3** - Biblioteca de UI
- **TypeScript 5.6** - Tipado estático
- **Vite** - Build tool ultra-rápido
- **Tailwind CSS 4.0** - Framework de CSS utility-first
- **Motion/React** - Animaciones fluidas
- **Lucide React** - Iconos modernos
- **Recharts** - Gráficos y visualizaciones
- **Sonner** - Notificaciones toast

### Backend & Base de Datos
- **Supabase** - Backend as a Service
  - PostgreSQL - Base de datos
  - Auth - Autenticación
  - Row Level Security - Seguridad a nivel de filas
  - Real-time subscriptions (opcional)

### UI Components
- **Radix UI** - Componentes accesibles y no estilizados
  - Dialog, Dropdown, Tabs, Select, etc.
- **shadcn/ui** - Componentes pre-construidos personalizables

## 📦 Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo

# Producción
npm run build        # Construye para producción

# Nota
# Algunos comandos de calidad (preview, lint, type-check) no están configurados por defecto en este repo.
# Añádelos y documenta su uso si los vas a usar en CI.
```

## 🚀 Despliegue

### Vercel (Recomendado)

```bash
npm i -g vercel
vercel login
vercel --prod
```

### Netlify

```bash
npm i -g netlify-cli
netlify login
npm run build
netlify deploy --prod
```

**📚 Ver guía completa:** `DEPLOYMENT-GUIDE.md`

## 📊 Características del Panel de Admin

- 📈 **Dashboard con Estadísticas**
  - Total de productos en stock
  - Cantidad de pedidos
  - Ingresos totales
  
- 🛍️ **Gestión de Productos**
  - Crear productos con imágenes
  - Editar precio, stock, descripción
  - Marcar productos destacados
  - Eliminar productos
  
- 📦 **Gestión de Pedidos**
  - Ver todos los pedidos
  - Detalles completos de cada pedido
  - Estados de pedidos
  - Información de clientes

## 🎨 Personalización

### Tema y Colores

Edita `/src/styles/theme.css`:

```css
@theme {
  --color-primary: oklch(0.5 0.2 250);
  --color-secondary: oklch(0.4 0.15 280);
  /* ... más colores */
}
```

### Tipografía

Edita `/src/styles/fonts.css` para agregar nuevas fuentes.

### Componentes

Todos los componentes UI están en `/src/app/components/ui/` y son completamente personalizables.

## 📱 Funcionalidades Móviles

- ✅ Diseño totalmente responsivo
- ✅ Menú hamburguesa en móvil
- ✅ Touch gestures optimizados
- ✅ Formularios adaptados para móvil
- ✅ Imágenes optimizadas

## 🔄 Sistema de Carrito

- ✅ Persistencia en localStorage
- ✅ Sincronización entre pestañas
- ✅ Actualización en tiempo real
- ✅ Cálculo automático de totales
- ✅ Validación de stock

## 📈 Próximas Características

- [ ] Integración de pagos (Stripe/PayPal)
- [ ] Emails de confirmación
- [ ] Notificaciones push
- [ ] Sistema de cupones/descuentos
- [ ] Reviews y calificaciones
- [ ] Wishlist (lista de deseos)
- [ ] Chat de soporte
- [ ] Multi-idioma

## 🐛 Solución de Problemas

### La aplicación no inicia

```bash
# Limpiar cache y reinstalar
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Error de Supabase

1. Verifica las variables de entorno (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) o que tu archivo `.env` esté correctamente configurado
2. Asegúrate de haber ejecutado el script SQL
3. Revisa la consola del navegador para errores específicos

### Los productos no se muestran

1. Verifica que ejecutaste `/supabase-setup.sql` completo
2. Revisa que tienes productos en la tabla `products`
3. Si eres admin, verifica tu rol en la base de datos

Ver más en: `SUPABASE-SETUP-GUIDE.md` → Solución de Problemas

## 📄 Licencia

Este proyecto es privado y confidencial.

## 👥 Equipo

- **Desarrollo:** [Tu Nombre]
- **Diseño:** [Diseñador]
- **Backend:** Supabase

## 📞 Contacto

Para soporte o consultas:
- Email: soporte@destiladosthc.com
- WhatsApp: +57 XXX XXX XXXX

---

## 🙏 Agradecimientos

- [Supabase](https://supabase.com) - Backend as a Service
- [Vercel](https://vercel.com) - Hosting y deployment
- [Tailwind CSS](https://tailwindcss.com) - Framework CSS
- [Radix UI](https://radix-ui.com) - Componentes accesibles
- [Unsplash](https://unsplash.com) - Imágenes de alta calidad

---

**Hecho con ❤️ en Bogotá, Colombia** 🇨🇴

---

## 🔗 Enlaces Rápidos

- 📚 [Guía de Configuración de Supabase](./SUPABASE-SETUP-GUIDE.md)
- 🚀 [Guía de Despliegue](./DEPLOYMENT-GUIDE.md)
- 🗄️ [Script SQL](./supabase-setup.sql)
- 📊 [Dashboard de Supabase](https://supabase.com/dashboard/project/xcdpobgkguknryhblhms)
