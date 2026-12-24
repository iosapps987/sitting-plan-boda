// Lista compartida con Firebase. Ofrece a la web las mismas operaciones de base de datos que usa dentro de Claude.
// La clave es la contraseña de una única cuenta, la que se crea en la consola de Firebase (ver FIREBASE.md).
const CUENTA = 'invitados@sitting-plan.boda';
const SDK = 'https://www.gstatic.com/firebasejs/13.4.0/';

window.connectFirebase = async function (config) {
  const [{ initializeApp }, A, F] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(`${SDK}firebase-${m}.js`)));
  const app = initializeApp(config), auth = A.getAuth(app), store = F.getFirestore(app);
  if (config.emulator) {
    A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    F.connectFirestoreEmulator(store, '127.0.0.1', 8080);
  }
  await auth.authStateReady();
  if (auth.currentUser?.email !== CUENTA) await pedirClave(key => A.signInWithEmailAndPassword(auth, CUENTA, key));

  const codes = { 'permission-denied': 'invalid_argument', 'resource-exhausted': 'resource_exhausted', unavailable: 'unavailable' };
  const run = p => p.catch(e => { throw { code: codes[e.code] || e.code }; });
  const one = (s, m) => ({ id: s.id, exists: s.exists(), data: () => s.data(), metadata: m || s.metadata });
  const opts = { includeMetadataChanges: true };
  return {
    doc: path => ({
      set: data => run(F.setDoc(F.doc(store, path), data)),
      delete: () => run(F.deleteDoc(F.doc(store, path))),
      onSnapshot: (next, fail) => F.onSnapshot(F.doc(store, path), opts, s => next(one(s)), fail)
    }),
    collection: path => ({
      onSnapshot: (next, fail) => F.onSnapshot(F.collection(store, path), opts, q => next({ docs: q.docs.map(d => one(d)), metadata: q.metadata }), fail)
    })
  };
};

function pedirClave(entrar) {
  return new Promise(done => {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:40;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:16px';
    box.innerHTML = `<form style="display:grid;gap:12px;width:min(320px,100%)">
      <h1 style="font:italic 500 28px var(--display);margin:0">Sitting plan de boda</h1>
      <label>Clave<input id="clave" type="password" required autocomplete="current-password"></label>
      <p role="alert" style="margin:0;color:var(--warn)"></p>
      <button class="primary">Entrar</button></form>`;
    document.body.append(box);
    const form = box.querySelector('form'), input = box.querySelector('input'), msg = box.querySelector('p'), btn = box.querySelector('button');
    input.focus();
    form.onsubmit = async e => {
      e.preventDefault(); btn.disabled = true; msg.textContent = '';
      try { await entrar(input.value); box.remove(); done(); }
      catch (err) {
        btn.disabled = false;
        msg.textContent = err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' ? 'La clave no es correcta.'
          : err.code === 'auth/too-many-requests' ? 'Demasiados intentos. Espera unos minutos.'
          : 'No se ha podido entrar. Revisa la conexión y la configuración de Firebase.';
      }
    };
  });
}
