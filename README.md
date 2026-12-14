# Kapi English · v0.2

Prototipo educativo de Daniel González Roca. Abre `index.html` para probarlo sin instalar nada. El estilo local está en `style.css`, las funciones en `app.js` y la mascota original en `kapi.svg`.

## Tailwind y DaisyUI
La configuración está en `input.css` y `package.json`. Para compilar en VS Code, abre una terminal en esta carpeta y ejecuta:

```bash
npm install
npm run dev
```

El archivo `output.css` inicial es una hoja vacía de vista previa; no se ha podido generar la compilación real porque este entorno no tiene acceso al registro npm. `style.css` proporciona los estilos necesarios para usar la aplicación mientras tanto.

## Cómo funciona
- Perfil local, nivel autodeclarado o test orientativo de seis preguntas (A1–B1), objetivo, tiempo diario aproximado y acento.
- Clase diaria de cinco ejercicios, con vocabulario según nivel, y palabras adicionales para viajes o trabajo.
- Juego de unir cinco parejas y práctica oral de repetición de frases. El reconocimiento depende del navegador, permisos y, en ocasiones, Internet. Usa Chrome/Edge y HTTPS o localhost para la demo de voz; también se puede escribir.
- XP, actividad diaria, racha y palabras practicadas en localStorage. Se registra una clase, una partida de parejas y cada frase oral diferente una vez al día; repetir esas mismas actividades no suma XP extra. El tiempo diario es una estimación por número de actividades, no un cronómetro.

## Limitaciones de la demo local (sin configurar Supabase)
No hay autenticación real ni sincronización entre dispositivos en la demo local. No hay IA conversacional en ninguna modalidad. No se evalúa fonética, solo se compara la transcripción con una frase objetivo. No es un examen oficial de nivel. No se envían datos a un servidor propio; el servicio de reconocimiento de voz del navegador puede procesar audio en línea. El prototipo tiene un perfil por navegador. El vocabulario inicial es reducido. Las funciones de voz dependen de la compatibilidad del navegador.

## Próximos pasos
Activar y comprobar las cuentas reales con un proyecto Supabase, ruta de aprendizaje más extensa, repaso espaciado, nuevos minijuegos, conversación con IA y evaluación de pronunciación especializada.

## Versión 0.2 — Activar las cuentas reales

La versión 0.2 mantiene los ejercicios de la 0.1. Si `config.js` está vacío, funciona como demo local y conserva el progreso anterior en el mismo origen de Live Server. Si configuras Supabase, el acceso requiere iniciar sesión y los perfiles se guardan por usuario en PostgreSQL.

1. Entra en https://supabase.com/dashboard y crea un proyecto.
2. En SQL Editor, crea una consulta, pega todo el contenido de `supabase.sql` y pulsa Run. Crea la tabla y habilita Row Level Security (RLS) para que cada usuario acceda únicamente a su fila.
3. En Connect (o Project Settings / API Keys), copia Project URL y Publishable key. Escribe ambos valores en `config.js`. También admite la clave antigua `anon` pública. **Nunca uses `service_role`, `sb_secret_...`, contraseñas de base de datos ni claves privadas en el frontend.**
4. En Authentication, comprueba que Email esté habilitado. En URL Configuration, configura Site URL y Redirect URLs con la dirección exacta de tu app, por ejemplo `http://127.0.0.1:5500/index.html` (ajusta la ruta y el puerto a Live Server). Al publicar, añade también la URL HTTPS de producción. Mantén activada la confirmación de correo; el correo de prueba depende de los límites y la configuración SMTP de Supabase.
5. Abre index.html con Live Server. Crea una cuenta, confirma el correo si se solicita e inicia sesión. Completa el perfil y test. Desde Mi perfil puedes importar el progreso local si la cuenta está vacía (opcional).
6. Comprueba que al cerrar sesión y entrar desde otro navegador con la misma cuenta recuperas el perfil. Crea una segunda cuenta de prueba y verifica que no ve los datos de la primera.

La integración utiliza Supabase JS v2 desde jsDelivr únicamente cuando la configuración está completa. Necesita conexión a Internet. Las contraseñas se gestionan mediante Supabase Auth; el código no las guarda en localStorage ni en la tabla de progreso. La sesión se conserva según el SDK. En modo cuenta se sincroniza el documento de aprendizaje completo, con revisión para detectar escrituras concurrentes; no mezcla cambios de dos dispositivos automáticamente. Si no hay Internet, los cambios pendientes permanecen en memoria y se pueden reintentar desde Mi perfil; no cierres la pestaña sin comprobar el aviso de guardado. La demo y las cuentas son independientes; la importación requiere confirmación explícita. Los datos se sincronizan al guardar o completar ejercicios, no en tiempo real entre pestañas.

Para pruebas de producción: verifica registro y confirmación de correo, inicio/cierre de sesión, aislamiento RLS con dos cuentas, restauración de progreso, errores de red y recuperación de contraseña (esta última aún no tiene interfaz). No se ha conectado un proyecto Supabase real desde este entorno. El test de nivel sigue siendo orientativo y la voz aún no usa IA conversacional. El SDK se carga desde CDN; para producción conviene fijar versión y empaquetarlo como dependencia local.

Documentación: https://supabase.com/docs/reference/javascript/auth-signup ; https://supabase.com/docs/reference/javascript/auth-signinwithpassword ; https://supabase.com/docs/guides/database/postgres/row-level-security

### Pruebas de esta versión
Se ha comprobado la sintaxis JavaScript con Node y la interfaz a 390 px en Chromium, sin desbordamiento horizontal en las pantallas probadas. La política del navegador de pruebas bloquea la navegación HTTP local, así que se cargó el HTML, CSS y JavaScript en una página de prueba. Se verificó el guardado local con almacenamiento simulado y el cambio entre dos usuarios y la restauración del perfil mediante un doble de prueba del SDK Supabase. Esto no demuestra el funcionamiento real de la red, el almacenamiento persistente del navegador ni las reglas RLS en un proyecto desplegado.
