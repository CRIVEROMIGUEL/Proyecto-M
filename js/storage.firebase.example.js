/*
  VERSIÓN FUTURA CON FIREBASE (no está activa).

  Cuando quieras que el progreso se sincronice entre el teléfono de cada
  alumno y el del organizador, sigue estos pasos:
  1. Completa la configuración de Firebase en firebase-config.example.js
     y renómbralo a firebase-config.js.
  2. Renombra este archivo a storage.js (reemplazando al de localStorage).
  3. En index.html, agrega antes de firebase-config.js los <script> del
     SDK de Firebase (ver comentario dentro de firebase-config.example.js
     o la guía README.md, sección "Integración futura con Firebase").
  Nada más cambia: curriculum.js, fundamentals.js y app.js usan las mismas
  funciones (getStudent, saveStudent, listStudentSlugs) sin importar si
  guardan en localStorage o en Firestore.

  Capa de almacenamiento de la app.
  - El perfil del dispositivo (rol + nombre con el que entraste en ESTE
    teléfono) se guarda local con localStorage: no necesita estar en la nube.
  - El progreso de cada alumno se guarda en Firestore (colección "students")
    para que el organizador pueda verlo desde cualquier teléfono.
*/

const DEVICE_PROFILE_KEY = "proyecto-m:device-profile";

function loadProfile(){
  try{
    const raw = localStorage.getItem(DEVICE_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}
function saveProfile(profile){
  try{ localStorage.setItem(DEVICE_PROFILE_KEY, JSON.stringify(profile)); }catch(e){}
}

async function getStudent(slug){
  try{
    const doc = await db.collection("students").doc(slug).get();
    return doc.exists ? doc.data() : null;
  }catch(e){
    console.error("getStudent error", e);
    return null;
  }
}

async function saveStudent(slug, data){
  try{
    await db.collection("students").doc(slug).set(data);
    return true;
  }catch(e){
    console.error("saveStudent error", e);
    return false;
  }
}

async function listStudentSlugs(){
  try{
    const snap = await db.collection("students").get();
    return snap.docs.map(d => d.id);
  }catch(e){
    console.error("listStudentSlugs error", e);
    return [];
  }
}
