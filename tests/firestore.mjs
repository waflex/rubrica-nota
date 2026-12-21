// Ejecutar con node tests/firestore.mjs y el emulador local en el puerto 8187.
import assert from "node:assert/strict";
import { initializeApp, deleteApp } from "firebase/app";
import { connectFirestoreEmulator, getFirestore, doc, setDoc, getDoc,
  updateDoc, deleteDoc, getDocs, collection } from "firebase/firestore";

const port = Number(process.env.EMULATOR_PORT || 8187);
const timeout = setTimeout(() => {
  console.error("El emulador no respondió en 30 segundos.");
  process.exit(1);
}, 30000);
const apps = [];
function client(uid) {
  const app = initializeApp({ projectId: "demo-mirubrica" }, uid || "anonymous");
  apps.push(app);
  const db = getFirestore(app);
  connectFirestoreEmulator(db, "127.0.0.1", port, uid ? { mockUserToken: { sub: uid } } : {});
  return db;
}

const owner = client("docente");
const path = "users/docente/evaluaciones";
const ref = doc(collection(owner, path));
const data = {
  nombre: "Ejemplo", alumnos: [], criterios: [],
  escala: { nMin: 1, nMax: 7, nApr: 4, exigencia: 60 },
};
const denied = promise => assert.rejects(promise, { code: "permission-denied" });

try {
  await setDoc(ref, data);
  await updateDoc(ref, { criterios: Array(50).fill({ nombre: "C" }) });
  assert.equal((await getDoc(ref)).data().criterios.length, 50);
  await getDocs(collection(owner, path));
  await denied(updateDoc(ref, { criterios: Array(51).fill({}) }));
  await denied(updateDoc(ref, { alumnos: "incorrecto" }));
  await denied(setDoc(doc(collection(owner, path)), { ...data, escala: {} }));
  await denied(setDoc(doc(owner, "users/docente/otra/privada"), data));
  for (const db of [client("otro"), client(null)]) {
    const other = doc(db, ref.path);
    await denied(getDoc(other));
    await denied(getDocs(collection(db, path)));
    await denied(setDoc(doc(collection(db, path)), data));
    await denied(updateDoc(other, { nombre: "Cambio" }));
    await denied(deleteDoc(other));
  }
  await deleteDoc(ref);
  console.log("Reglas verificadas en el emulador");
} finally {
  clearTimeout(timeout);
  await Promise.all(apps.map(app => deleteApp(app)));
}
