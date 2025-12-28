# 🎨 Cómo Agregar Tu Logo Personalizado

## 📍 Ubicación del Logo

He configurado el Header para usar un logo personalizado. Ya existe un logo placeholder en:

```
/public/logo.svg   ← Logo SVG placeholder (actualmente activo)
/public/logo.png   ← Coloca aquí tu logo PNG
```

## ✅ Logo Actual

Ya hay un logo SVG temporal con:
- Círculo verde con gradiente
- Texto "THC" en el centro
- Hoja de cannabis estilizada

**Puedes reemplazarlo con tu propio logo.**

## 📋 Pasos para Agregar Tu Logo

### 1. Preparar tu Imagen

**Recomendaciones:**
- **Formato:** PNG con fondo transparente (ideal) o JPG
- **Tamaño:** 200x200 píxeles o mayor (se escalará automáticamente a 40x40px)
- **Relación de aspecto:** Cuadrado (1:1) o rectangular horizontal
- **Peso:** Máximo 500KB (para carga rápida)

### 2. Guardar el Archivo

1. Renombra tu logo a `logo.png`
2. Colócalo en la carpeta `public` de tu proyecto:

```
tu-proyecto/
├── public/
│   └── logo.png          ← Tu logo aquí
├── src/
├── package.json
└── ...
```

### 3. ¡Listo!

El logo se mostrará automáticamente en el Header. Si no carga, se mostrará el diseño de gradiente verde como respaldo.

---

## 🎨 Formatos Soportados

Puedes usar cualquiera de estos formatos:

### PNG (Recomendado)
```
/public/logo.png
```
- Soporta transparencia
- Ideal para logos con fondo transparente
- Mejor calidad

### JPG
```
/public/logo.jpg
```
- Más liviano
- No soporta transparencia
- Bueno para logos con fondo sólido

### SVG (Avanzado)
```
/public/logo.svg
```
- Escalable sin pérdida de calidad
- Muy liviano
- Ideal para logos vectoriales

---

## 🔧 Cambiar el Nombre del Archivo

Si quieres usar un nombre diferente a `logo.png`:

1. Abre `/src/app/components/Header.tsx`
2. Busca la línea 59:
   ```tsx
   <img 
     src="/logo.png"    ← Cambia aquí
   ```
3. Reemplaza con tu nombre:
   ```tsx
   <img 
     src="/mi-logo-personalizado.png"
   ```

---

## 📐 Ajustar Tamaño del Logo

Si tu logo se ve muy grande o pequeño:

1. Abre `/src/app/components/Header.tsx`
2. Busca la línea con `className="h-10 w-10"`
3. Cambia los valores:

```tsx
// Logo pequeño (32x32px)
className="h-8 w-8 object-contain"

// Logo mediano (40x40px) - Actual
className="h-10 w-10 object-contain"

// Logo grande (48x48px)
className="h-12 w-12 object-contain"

// Logo rectangular (altura 40px, ancho automático)
className="h-10 w-auto object-contain"
```

---

## 🎯 Ejemplos de Configuración

### Logo Cuadrado
```tsx
<img 
  src="/logo.png" 
  alt="Destilados THC Bogotá" 
  className="h-10 w-10 object-contain"
/>
```

### Logo Rectangular Horizontal
```tsx
<img 
  src="/logo.png" 
  alt="Destilados THC Bogotá" 
  className="h-10 w-auto object-contain max-w-[150px]"
/>
```

### Logo Rectangular Vertical
```tsx
<img 
  src="/logo.png" 
  alt="Destilados THC Bogotá" 
  className="h-12 w-auto object-contain"
/>
```

---

## 🔄 Modo Oscuro/Claro

Si quieres diferentes logos para tema oscuro y claro:

```tsx
{theme === 'dark' ? (
  <img src="/logo-dark.png" alt="Logo" className="h-10 w-10" />
) : (
  <img src="/logo-light.png" alt="Logo" className="h-10 w-10" />
)}
```

---

## ⚠️ Solución de Problemas

### El logo no aparece
1. ✅ Verifica que el archivo esté en `/public/` (no en `/src/`)
2. ✅ Verifica que el nombre sea exactamente `logo.png`
3. ✅ Recarga la página con Ctrl + F5 (recarga forzada)
4. ✅ Verifica la consola del navegador (F12) para errores

### El logo se ve pixelado
- Usa una imagen de mayor resolución (mínimo 200x200px)
- Preferiblemente usa PNG o SVG

### El logo se ve distorsionado
- Asegúrate de usar `object-contain` en lugar de `object-cover`
- Verifica que la relación de aspecto de tu imagen sea correcta

---

## 📸 Ejemplo Visual

```
Antes (Gradiente):  🟢 Destilados THC
Después (Tu Logo):  [🏺] Destilados THC
```

El logo aparece junto al nombre de la marca en la esquina superior izquierda del Header.