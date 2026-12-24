# Activar la lista compartida

Se hace una sola vez, en https://console.firebase.google.com. El plan gratuito (Spark) basta.

1. **Crear proyecto.** Puedes desactivar Google Analytics.
2. **Authentication → Comenzar → Correo electrónico/contraseña → Habilitar.**
3. **Authentication → Users → Agregar usuario.**
   - Correo: `invitados@sitting-plan.boda` (no hace falta que exista).
   - Contraseña: **esta es la clave** que compartirás. Que sea larga, por ejemplo tres o cuatro palabras.
4. **Authentication → Settings → User actions:** desmarca **Enable create (sign-up)**.
5. **Firestore Database → Crear base de datos** (modo producción, ubicación en Europa).
6. **Firestore Database → Reglas:** borra lo que haya, pega el contenido de `firestore.rules` y **Publicar**.
7. **Configuración del proyecto (⚙) → Tus apps → Web (`</>`)**, registra la app y copia el objeto `firebaseConfig`.
8. Pégalo en `config.js` en lugar de `null`:

   ```js
   window.FIREBASE_CONFIG = {
     apiKey: "…",
     authDomain: "…",
     projectId: "…",
     appId: "…"
   };
   ```

Para cambiar la clave: Authentication → Users, borra el usuario y créalo de nuevo con el mismo correo.

Quien tenga la clave puede ver, cambiar y borrar toda la lista. De vez en cuando usa
**Exportar → Descargar copia de seguridad**.
