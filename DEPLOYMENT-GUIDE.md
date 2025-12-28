# 🌐 Guía de Despliegue - Destilados THC Bogotá

Esta guía te ayudará a desplegar tu aplicación de e-commerce en producción usando Vercel o Netlify.

## 📋 Índice
1. [Preparación Pre-Despliegue](#preparación-pre-despliegue)
2. [Despliegue en Vercel (Recomendado)](#despliegue-en-vercel)
3. [Despliegue en Netlify](#despliegue-en-netlify)
4. [Configuración Post-Despliegue](#configuración-post-despliegue)
5. [Variables de Entorno](#variables-de-entorno)

---

## ✅ Preparación Pre-Despliegue

### 1. Verificar que Todo Funciona Localmente

Antes de desplegar, asegúrate de que:

- ✅ La aplicación corre sin errores: `npm run dev`
- ✅ Supabase está configurado (ver `SUPABASE-SETUP-GUIDE.md`)
- ✅ Tienes un usuario administrador creado
- ✅ Los productos se muestran correctamente
- ✅ El carrito de compras funciona
- ✅ La autenticación funciona (login/registro)

### 2. Actualizar Configuración de Producción

#### Configurar URLs de Redirección en Supabase

1. Ve a tu proyecto en Supabase: https://supabase.com/dashboard/project/xcdpobgkguknryhblhms
2. Ve a **Authentication** → **URL Configuration**
3. Agrega tu URL de producción a:
   - **Site URL:** `https://tu-dominio.com`
   - **Redirect URLs:** 
     ```
     https://tu-dominio.com
     https://tu-dominio.com/**
     https://tu-dominio.vercel.app
     https://tu-dominio.vercel.app/**
     ```

### 3. Revisar el Código

Asegúrate de que no hay:
- ❌ `console.log` innecesarios (ya limpiamos esto)
- ❌ API keys hardcodeadas
- ❌ URLs localhost hardcodeadas
- ❌ Rutas temporales como `/makeadmin` (eliminar después de crear admin)

---

## 🚀 Despliegue en Vercel

Vercel es la opción recomendada para aplicaciones React + Vite.

### Opción A: Despliegue desde GitHub (Recomendado)

#### Paso 1: Subir a GitHub

Si aún no has subido tu código a GitHub:

```bash
# Inicializar git (si no lo has hecho)
git init

# Agregar todos los archivos
git add .

# Hacer commit
git commit -m "Initial commit - Destilados THC Bogotá"

# Crear repositorio en GitHub y conectarlo
git remote add origin https://github.com/tu-usuario/tu-repo.git
git branch -M main
git push -u origin main
```

#### Paso 2: Importar en Vercel

1. Ve a https://vercel.com y crea una cuenta (o inicia sesión)
2. Haz clic en **"Add New..."** → **"Project"**
3. Importa tu repositorio de GitHub
4. Configura el proyecto:
   - **Framework Preset:** Vite
   - **Root Directory:** ./
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Install Command:** `npm install`

#### Paso 3: Variables de Entorno

En la sección **Environment Variables**, no necesitas agregar nada porque las credenciales de Supabase ya están en el código (son públicas y seguras).

#### Paso 4: Deploy

1. Haz clic en **"Deploy"**
2. Espera 2-3 minutos
3. ¡Tu sitio estará en vivo! 🎉

### Opción B: Despliegue desde CLI

```bash
# Instalar Vercel CLI
npm i -g vercel

# Iniciar sesión
vercel login

# Desplegar
vercel

# Para producción
vercel --prod
```

### Configuración de Dominio Personalizado (Opcional)

1. En tu proyecto de Vercel, ve a **Settings** → **Domains**
2. Agrega tu dominio personalizado
3. Sigue las instrucciones para configurar DNS
4. Actualiza las URLs en Supabase (paso 2 de preparación)

---

## 🔷 Despliegue en Netlify

### Opción A: Despliegue Drag & Drop

#### Paso 1: Build Local

```bash
npm run build
```

Esto creará una carpeta `dist/` con tu aplicación optimizada.

#### Paso 2: Arrastrar y Soltar

1. Ve a https://app.netlify.com
2. Arrastra la carpeta `dist/` al área de drop
3. ¡Listo! Tu sitio está en vivo

### Opción B: Despliegue desde GitHub

#### Paso 1: Subir a GitHub (si no lo has hecho)

Ver instrucciones en la sección de Vercel arriba.

#### Paso 2: Conectar con Netlify

1. Ve a https://app.netlify.com
2. Haz clic en **"Add new site"** → **"Import an existing project"**
3. Conecta con GitHub y selecciona tu repositorio
4. Configura:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Base directory:** (dejar vacío)

#### Paso 3: Deploy

Haz clic en **"Deploy site"** y espera 2-3 minutos.

### Configuración Adicional para Netlify

Crea un archivo `netlify.toml` en la raíz del proyecto:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

Esto asegura que el enrutamiento SPA funcione correctamente.

### Opción C: Netlify CLI

```bash
# Instalar Netlify CLI
npm install -g netlify-cli

# Iniciar sesión
netlify login

# Build
npm run build

# Deploy
netlify deploy

# Deploy a producción
netlify deploy --prod
```

---

## 🔧 Configuración Post-Despliegue

### 1. Actualizar URLs en Supabase

Ya lo mencionamos arriba, pero es crucial:

1. Ve a **Authentication** → **URL Configuration** en Supabase
2. Agrega tu URL de producción
3. Configura las redirect URLs correctamente

### 2. Probar Funcionalidad Completa

Visita tu sitio en producción y prueba:

- ✅ Registro de usuario
- ✅ Login
- ✅ Ver productos
- ✅ Agregar al carrito
- ✅ Checkout (si está implementado)
- ✅ Panel de admin (si eres admin)
- ✅ Crear/editar productos

### 3. Eliminar Rutas Temporales

Si dejaste la ruta `/makeadmin`, ahora es el momento de eliminarla:

```typescript
// En App.tsx, eliminar:
case 'makeadmin':
  return <MakeAdminPage onNavigate={handleNavigate} />;
```

Y hacer commit + push para redesplegar.

### 4. Configurar Analytics (Opcional)

#### Google Analytics

1. Crea una propiedad en Google Analytics
2. Agrega el script de tracking al `index.html`:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

---

## 🔐 Variables de Entorno

### Variables Necesarias

Tu aplicación usa estas variables y deben configurarse en las variables de entorno (no en el repositorio):

```env
VITE_SUPABASE_URL=https://<tu-proyecto>.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-publica-anonima
ALLOWED_ORIGINS=https://tu-dominio.com
```

**Nota importante:** No comites claves ni archivos `.env`. Aunque la clave pública (anon) es menos sensible, sigue buenas prácticas: rota claves si sospechas que se filtraron y añade `ALLOWED_ORIGINS` en producción para restringir CORS.

### Si Necesitas Variables de Entorno Adicionales

#### En Vercel:

1. Ve a tu proyecto → **Settings** → **Environment Variables**
2. Agrega variables:
   ```
   VITE_SUPABASE_URL=https://xcdpobgkguknryhblhms.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave
   ```

#### En Netlify:

1. Ve a **Site settings** → **Environment variables**
2. Agrega las mismas variables

**Importante:** Las variables deben empezar con `VITE_` para que Vite las reconozca.

---

## 📊 Monitoreo y Mantenimiento

### 1. Monitorear Errores

#### Vercel
- Ve a tu proyecto → **Analytics** para ver métricas
- Revisa los logs en **Deployments** → selecciona un deployment → **Function Logs**

#### Netlify
- Ve a **Analytics** para métricas de tráfico
- Revisa **Deploys** → selecciona uno → **Deploy log** para logs de build

### 2. Actualizaciones Automáticas

Ambas plataformas redesplegarán automáticamente cuando hagas push a GitHub:

```bash
# Hacer cambios en tu código
git add .
git commit -m "Descripción de los cambios"
git push origin main

# El despliegue se inicia automáticamente
```

### 3. Rollback (Volver a Versión Anterior)

#### Vercel:
1. Ve a **Deployments**
2. Encuentra el deployment anterior que funcionaba
3. Haz clic en **"..."** → **"Promote to Production"**

#### Netlify:
1. Ve a **Deploys**
2. Encuentra el deploy anterior
3. Haz clic en **"Publish deploy"**

---

## 🚨 Solución de Problemas Comunes

### Error: "Failed to fetch" en producción

**Causa:** Supabase no está configurado correctamente.

**Solución:**
1. Verifica que las URLs de redirect en Supabase incluyan tu dominio de producción
2. Revisa que las credenciales en `/utils/supabase/info.ts` sean correctas
3. Abre la consola del navegador para ver el error específico

### Página en blanco después del deploy

**Causa:** Problema con el enrutamiento o build.

**Solución para Netlify:**
- Asegúrate de tener el archivo `netlify.toml` con las redirects
- O crea un archivo `_redirects` en la carpeta `public/`:
  ```
  /*    /index.html   200
  ```

**Solución para Vercel:**
- Crea un archivo `vercel.json` en la raíz:
  ```json
  {
    "rewrites": [{ "source": "/(.*)", "destination": "/" }]
  }
  ```

### La autenticación no funciona en producción

**Solución:**
1. Verifica las URLs en **Supabase** → **Authentication** → **URL Configuration**
2. Asegúrate de incluir:
   ```
   https://tu-dominio.com
   https://tu-dominio.com/**
   ```
3. Limpia cookies y caché del navegador
4. Prueba en modo incógnito

### Build falla con errores de TypeScript

**Solución:**
```bash
# Verificar errores localmente
npm run build

# Arreglar errores de TypeScript
# Luego hacer commit y push
```

---

## 📈 Optimizaciones Post-Despliegue

### 1. Performance

- ✅ Ya estás usando Vite (muy rápido)
- ✅ Las imágenes deberían estar optimizadas
- ✅ Considera usar un CDN para imágenes grandes

### 2. SEO

Agrega meta tags al `index.html`:

```html
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="description" content="Destilados THC de alta calidad en Bogotá. Los mejores productos premium importados y nacionales." />
  <meta name="keywords" content="THC, destilados, vape, Bogotá, cannabis" />
  <meta property="og:title" content="Destilados THC Bogotá" />
  <meta property="og:description" content="Los mejores destilados THC en Bogotá" />
  <meta property="og:type" content="website" />
  <title>Destilados THC Bogotá</title>
</head>
```

### 3. Seguridad

- ✅ Row Level Security ya está configurado en Supabase
- ✅ Las credenciales públicas son seguras de exponer
- ✅ Considera agregar un CAPTCHA en el registro si hay spam

---

## ✅ Checklist Final

Antes de considerar el despliegue completo:

- [ ] Build local exitoso: `npm run build`
- [ ] Todas las funcionalidades probadas localmente
- [ ] Supabase configurado con las tablas
- [ ] Usuario administrador creado
- [ ] Código subido a GitHub
- [ ] Proyecto desplegado en Vercel/Netlify
- [ ] URLs de producción agregadas en Supabase
- [ ] Ruta `/makeadmin` eliminada (por seguridad)
- [ ] Funcionalidades probadas en producción
- [ ] Analytics configurado (opcional)
- [ ] Dominio personalizado configurado (opcional)

---

## 🎉 ¡Felicidades!

Tu aplicación de e-commerce está en vivo y funcionando. Ahora puedes:

- 🛍️ Vender productos
- 👥 Gestionar clientes
- 📦 Administrar pedidos
- 📊 Ver estadísticas
- 🔐 Control total con roles de admin

---

## 📞 URLs Útiles

- **Supabase Dashboard:** https://supabase.com/dashboard/project/xcdpobgkguknryhblhms
- **Vercel Dashboard:** https://vercel.com/dashboard
- **Netlify Dashboard:** https://app.netlify.com

---

## 🔄 Próximas Actualizaciones

Considera implementar en el futuro:

- 💳 Integración de pagos (Stripe, PayPal, etc.)
- 📧 Emails de confirmación de pedidos
- 📱 App móvil con React Native
- 🔔 Notificaciones push
- 📊 Dashboard de analytics más avanzado
- 🎨 Personalización de tema
- 🌍 Multi-idioma
- ⭐ Sistema de reviews y calificaciones

¡Buena suerte con tu proyecto! 🚀
