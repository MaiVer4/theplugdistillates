# 🔐 Configuración de Google OAuth en Supabase

## ❌ Problema Actual
Cuando haces clic en "Google" para iniciar sesión, se queda cargando porque **Google OAuth no está configurado en Supabase**.

##⚠️ CONFIGURACIÓN IMPORTANTE - NÚMERO DE WHATSAPP

**Debes actualizar tu número de WhatsApp en `/src/app/pages/CheckoutPage.tsx`:**

1. Abre el archivo `/src/app/pages/CheckoutPage.tsx`
2. Busca la línea 126: `const whatsappNumber = '573001234567';`
3. Reemplázalo con tu número en formato internacional (incluye código de país sin +)
   - Ejemplo para Colombia: `'573001234567'` (57 + tu número de 10 dígitos)
   - El número debe ser solo dígitos, sin espacios ni guiones

```typescript
const whatsappNumber = '573XXXXXXXXX'; // Cambia por tu número
```

## ✅ Solución: Configurar Google OAuth

### Paso 1: Obtener Credenciales de Google

1. Ve a [Google Cloud Console](https://console.cloud.google.com/)
2. Crea un nuevo proyecto o selecciona uno existente
3. Ve a **APIs & Services** → **Credentials**
4. Haz clic en **Create Credentials** → **OAuth 2.0 Client ID**
5. Si es tu primera vez, configura la pantalla de consentimiento:
   - **User Type:** External
   - **App name:** Destilados THC Bogotá
   - **User support email:** Tu email
   - **Developer contact information:** Tu email
   - Guarda y continúa

6. Crear OAuth Client ID:
   - **Application type:** Web application
   - **Name:** Destilados THC Bogotá
   - **Authorized JavaScript origins:**
     - `http://localhost:5173` (desarrollo)
     - `https://[TU-PROYECTO].supabase.co` (producción)
   - **Authorized redirect URIs:**
     - `https://[TU-PROYECTO].supabase.co/auth/v1/callback`
   
7. **Copia tu Client ID y Client Secret** (los necesitarás en el siguiente paso)

---

### Paso 2: Configurar en Supabase

1. Ve a tu proyecto de Supabase: https://supabase.com/dashboard
2. Ve a **Authentication** → **Providers**
3. Busca **Google** en la lista
4. Activa el toggle de **Enable Sign in with Google**
5. Pega las credenciales:
   - **Client ID (for OAuth):** El que copiaste de Google Cloud
   - **Client Secret (for OAuth):** El que copiaste de Google Cloud
6. Haz clic en **Save**

---

### Paso 3: Actualizar Redirect URL en Google Cloud

1. Vuelve a [Google Cloud Console](https://console.cloud.google.com/)
2. Ve a tu OAuth Client ID
3. En **Authorized redirect URIs**, agrega la URL exacta que te dio Supabase:
   - Ejemplo: `https://abcdefghijk.supabase.co/auth/v1/callback`
4. Guarda los cambios

---

### Paso 4: Probar la Autenticación

1. Ve a tu aplicación (http://localhost:5173)
2. Haz clic en **Crear Cuenta** o **Iniciar Sesión**
3. Haz clic en el botón de **Google**
4. Deberías ser redirigido a la pantalla de Google para autorizar
5. Después de autorizar, serás redirigido de vuelta a tu aplicación ✅

---

## 📝 Notas Importantes

- **Desarrollo Local:** Si estás en localhost, asegúrate de agregar `http://localhost:5173` en los orígenes autorizados
- **Producción:** Cuando despliegues (Vercel/Netlify), agrega tu dominio de producción en Google Cloud
- **Primera vez:** La primera vez que uses OAuth puede tardar unos minutos en activarse
- **Errores comunes:**
  - ❌ "redirect_uri_mismatch" → Verifica que las URIs en Google Cloud coincidan exactamente
  - ❌ "invalid_client" → Verifica que el Client ID y Secret estén correctos

---

## 🎯 Después de Configurar

Una vez configurado Google OAuth:
- Los usuarios pueden crear cuentas con un solo clic
- No necesitan recordar contraseñas
- La información del perfil se importa automáticamente desde Google
- Se crea automáticamente un perfil en `user_profiles` con rol "customer"

---

## 🔒 Seguridad

- Nunca compartas tu **Client Secret** públicamente
- No lo incluyas en el código fuente
- Solo configúralo en el panel de Supabase
- Mantén actualizadas las URLs autorizadas

---

## 📞 Soporte

Si tienes problemas:
1. Verifica la consola del navegador (F12) para ver errores
2. Revisa los logs en Supabase → Logs
3. Consulta la documentación: https://supabase.com/docs/guides/auth/social-login/auth-google