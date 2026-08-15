/*
  Capa de almacenamiento — MODO PRUEBA (sin conexión a internet).

  Todo el progreso vive en localStorage, en el mismo dispositivo/navegador.
  Esto hace que la app funcione con solo subir la carpeta www/ a GitHub
  (o abrir index.html directamente), sin crear ni configurar nada más.

  LIMITACIÓN a tener presente: como los datos quedan guardados en ESTE
  dispositivo, el organizador solo ve el progreso de los alumnos que se
  hayan registrado en el mismo teléfono/navegador (útil para probar la app
  tú mismo con distintos perfiles). Para que cada alumno use su propio
  teléfono y el organizador vea a todos en tiempo real desde el suyo, más
  adelante hay que migrar esta capa a Firestore — ver "Integración futura
  con Firebase" en README.md. Los archivos js/firebase-config.example.js y
  js/storage.firebase.example.js dejan lista esa versión para cuando
  quieras dar ese paso: tienen exactamente las mismas funciones
  (getStudent, saveStudent, listStudentSlugs) así que migrar es reemplazar
  este archivo por esos dos, sin tocar curriculum.js, fundamentals.js ni
  app.js.
*/

const DEVICE_PROFILE_KEY = "proyecto-m:device-profile";
const STUDENT_INDEX_KEY = "proyecto-m:student-index";
const STUDENT_PREFIX = "proyecto-m:student:";

function loadProfile(){
  try{
    const raw = localStorage.getItem(DEVICE_PROFILE_KEY);
    return raw ? JSON.parse(raw) : null;
  }catch(e){ return null; }
}
function saveProfile(profile){
  try{ localStorage.setItem(DEVICE_PROFILE_KEY, JSON.stringify(profile)); }catch(e){}
}

function _readIndex(){
  try{
    const raw = localStorage.getItem(STUDENT_INDEX_KEY);
    return raw ? JSON.parse(raw) : [];
  }catch(e){ return []; }
}
function _writeIndex(list){
  try{ localStorage.setItem(STUDENT_INDEX_KEY, JSON.stringify(list)); }catch(e){}
}

async function getStudent(slug){
  try{
    const raw = localStorage.getItem(STUDENT_PREFIX + slug);
    return raw ? JSON.parse(raw) : null;
  }catch(e){
    console.error("getStudent error", e);
    return null;
  }
}

async function saveStudent(slug, data){
  try{
    localStorage.setItem(STUDENT_PREFIX + slug, JSON.stringify(data));
    const idx = _readIndex();
    if(!idx.includes(slug)){
      idx.push(slug);
      _writeIndex(idx);
    }
    return true;
  }catch(e){
    console.error("saveStudent error", e);
    return false;
  }
}

async function listStudentSlugs(){
  return _readIndex();
}
