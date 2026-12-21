// src/services/storage.js
import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  writeBatch,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

const COLLECTION_NAME = "evaluaciones";

/**
 * Servicio de almacenamiento local (localStorage)
 */
class LocalStorage {
  constructor() {
    this.prefix = "rubrica_eval_";
    this.listeners = new Set(); // ✅ Lista de callbacks suscritos
  }

  getAll() {
    try {
      const keys = Object.keys(localStorage)
        .filter(key => key.startsWith(this.prefix));

      return keys
        .map(key => {
          const item = JSON.parse(localStorage.getItem(key));
          return { id: key.replace(this.prefix, ""), ...item };
        })
        .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } catch (error) {
      console.error("Error al leer localStorage:", error);
      return [];
    }
  }

  async get(id) {
    try {
      const key = this.prefix + id;
      const item = localStorage.getItem(key);
      if (!item) return null;
      return { id, ...JSON.parse(item) };
    } catch (error) {
      console.error("Error al leer evaluación de localStorage:", error);
      return null;
    }
  }

  async create(data) {
    try {
      const id = `eval_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const item = {
        ...data,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      localStorage.setItem(this.prefix + id, JSON.stringify(item));
      this.notifyListeners(); // ✅ Notificar cambios
      return id;
    } catch (error) {
      console.error("Error al guardar en localStorage:", error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      const key = this.prefix + id;
      const existing = JSON.parse(localStorage.getItem(key));

      if (!existing) throw new Error("Evaluación no encontrada");

      const updated = {
        ...existing,
        ...data,
        updatedAt: Date.now(),
      };

      localStorage.setItem(key, JSON.stringify(updated));
      this.notifyListeners(); // ✅ Notificar cambios
    } catch (error) {
      console.error("Error al actualizar en localStorage:", error);
      throw error;
    }
  }

  async delete(id) {
    try {
      localStorage.removeItem(this.prefix + id);
      this.notifyListeners(); // ✅ Notificar cambios
    } catch (error) {
      console.error("Error al eliminar de localStorage:", error);
      throw error;
    }
  }

  // ✅ Suscribirse a cambios (para uso en useEvaluations)
  subscribe(callback) {
    this.listeners.add(callback);

    // Llamar inmediatamente con los datos actuales
    callback(this.getAll());

    // Escuchar cambios en otras pestañas
    const storageHandler = () => {
      callback(this.getAll());
    };
    window.addEventListener("storage", storageHandler);

    // Devolver función para cancelar suscripción
    return () => {
      this.listeners.delete(callback);
      window.removeEventListener("storage", storageHandler);
    };
  }

  /**
   * Exporta TODOS los datos del usuario (Portabilidad ARCOP)
   * @returns {Object} { perfil, evaluaciones, metadata }
   */
  async exportAll(userInfo = {}) {
    const evaluaciones = this.getAll();
    return {
      perfil: {
        nombre: userInfo.displayName || "",
        email: userInfo.email || "",
        uid: userInfo.uid || "local",
        tipo: "anónimo",
      },
      evaluaciones: evaluaciones.map((e) => ({
        id: e.id,
        nombre: e.nombre,
        escala: e.escala,
        criterios: e.criterios,
        alumnos: e.alumnos,
        createdAt: e.createdAt,
        updatedAt: e.updatedAt,
      })),
      metadata: {
        exportadoEn: new Date().toISOString(),
        versionApp: "1.0",
        formato: "json-arcop-v1",
        totalEvaluaciones: evaluaciones.length,
      },
    };
  }

  /**
   * Elimina TODOS los datos del usuario (Derecho de Cancelación ARCOP)
   */
  async deleteAll() {
    try {
      const keys = Object.keys(localStorage).filter((key) =>
        key.startsWith(this.prefix)
      );
      keys.forEach((key) => localStorage.removeItem(key));
      this.notifyListeners();
      return true;
    } catch (error) {
      console.error("Error al eliminar todos los datos:", error);
      throw error;
    }
  }

  // ✅ Notificar a todos los suscriptores
  notifyListeners() {
    const data = this.getAll();
    this.listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error("Error en listener de LocalStorage:", error);
      }
    });
  }
}

/**
 * Servicio de almacenamiento en Firebase
 */
class FirebaseStorage {
  constructor(uid) {
    this.uid = uid;
    this.colRef = collection(db, "users", uid, COLLECTION_NAME);
  }

  async get(id) {
    try {
      const docRef = doc(db, "users", this.uid, COLLECTION_NAME, id);
      const snap = await getDoc(docRef);
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() };
    } catch (error) {
      console.error("Error al leer evaluación de Firebase:", error);
      return null;
    }
  }

  async create(data) {
    const docRef = await addDoc(this.colRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  }

  async update(id, data) {
    const docRef = doc(db, "users", this.uid, COLLECTION_NAME, id);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  }

  async delete(id) {
    const docRef = doc(db, "users", this.uid, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  }

  /**
   * Exporta TODOS los datos del usuario desde Firestore
   */
  async exportAll(userInfo = {}) {
    try {
      const q = collection(db, "users", this.uid, COLLECTION_NAME);
      const snapshot = await getDocs(q);
      const evaluaciones = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      return {
        perfil: {
          nombre: userInfo.displayName || "",
          email: userInfo.email || "",
          uid: this.uid,
          tipo: "google",
        },
        evaluaciones: evaluaciones.map((e) => ({
          id: e.id,
          nombre: e.nombre,
          escala: e.escala,
          criterios: e.criterios,
          alumnos: e.alumnos,
          createdAt: e.createdAt,
          updatedAt: e.updatedAt,
        })),
        metadata: {
          exportadoEn: new Date().toISOString(),
          versionApp: "1.0",
          formato: "json-arcop-v1",
          totalEvaluaciones: evaluaciones.length,
        },
      };
    } catch (error) {
      console.error("Error al exportar datos desde Firebase:", error);
      throw error;
    }
  }

  /**
   * Elimina TODAS las evaluaciones del usuario en Firestore
   */
  async deleteAll() {
    try {
      const q = collection(db, "users", this.uid, COLLECTION_NAME);
      const snapshot = await getDocs(q);

      if (snapshot.empty) return true;

      // Usar batch para eliminar en una sola operación
      const batch = writeBatch(db);
      snapshot.docs.forEach((docSnap) => {
        batch.delete(docSnap.ref);
      });
      await batch.commit();
      return true;
    } catch (error) {
      console.error("Error al eliminar datos de Firebase:", error);
      throw error;
    }
  }

  subscribe(callback) {
    const q = collection(db, "users", this.uid, COLLECTION_NAME);

    return onSnapshot(q, (snapshot) => {
      const evaluations = snapshot.docs
        .map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }))
        .sort((a, b) => (b.updatedAt?.seconds ?? 0) - (a.updatedAt?.seconds ?? 0));

      callback(evaluations);
    }, (error) => {
      console.error("Error en suscripción Firebase:", error);
      // Un fallo de lectura no significa que se hayan eliminado los documentos.
    });
  }
}

/**
 * Factory para obtener el servicio de almacenamiento adecuado
 */
export function getStorageService(user) {
  if (user?.isAnonymous || !db) {
    return new LocalStorage();
  }

  return new FirebaseStorage(user.uid);
}

export { LocalStorage, FirebaseStorage };