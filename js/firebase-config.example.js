/*
  VERSIÓN FUTURA CON FIREBASE (no está activa).
  Ver storage.firebase.example.js para los pasos completos de migración.

  Antes de renombrar este archivo a firebase-config.js, agrega en
  index.html, justo ANTES de <script src="js/firebase-config.js">, estas
  dos líneas con el SDK de Firebase:

    <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"></script>

  1. Crea un proyecto gratis en https://console.firebase.google.com
  2. Dentro del proyecto, activa "Firestore Database" (modo producción o prueba).
  3. Ve a Configuración del proyecto > tus apps > agregar app "Web" y copia
     los valores que te entrega Firebase aquí abajo.
  4. Este archivo NO debe llevar credenciales secretas de servidor: la
     configuración web de Firebase está pensada para exponerse en el
     cliente, pero de todas formas conviene fijar reglas de seguridad en
     Firestore (ver README.md) para que solo alumnos/organizador puedan
     leer y escribir.
*/
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROYECTO",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:xxxxxxxxxxxxxxxxxxxxxx"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
