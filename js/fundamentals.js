/*
  Contenido del curso "Aprendizaje Fundamental": musicalidad para
  bailadores de salsa. Mismo patrón que curriculum.js: datos aquí,
  render y lógica en app.js.
*/

const FUNDAMENTALS_MODULES = [
  {
    name: "¿Qué es la musicalidad?",
    sub: "La diferencia entre \u201csaber pasos\u201d y \u201cbailar la música\u201d",
    body: `
      <p>La musicalidad es la capacidad de escuchar los elementos de una canción —tiempo,
      estructura, dinámica, instrumentación— e interpretarlos con el cuerpo. No se trata de
      conocer más pasos, sino de saber <strong>cuándo y por qué</strong> usar cada uno.</p>
      <table class="ftable">
        <tr><th>Pilar</th><th>Qué te permite hacer</th></tr>
        <tr><td>Ritmo</td><td>Mantenerte "en el 1" sin contar mentalmente</td></tr>
        <tr><td>Estructura</td><td>Anticipar cambios de sección antes de que ocurran</td></tr>
        <tr><td>Expresión</td><td>Comunicar emoción y contraste, no solo repetir</td></tr>
      </table>
      <div class="ftip"><div class="fbox-label">Idea clave</div>Bailar "los pasos" es ejecutar una secuencia. Bailar "la música" es tomar decisiones en tiempo real basadas en lo que escuchas.</div>
      <div class="fexercise"><div class="fbox-label">Mini reto</div>Escucha 30 segundos de un tema sin bailar. Anota tres cosas que cambian (instrumento, frase del coro, intensidad).</div>`
  },
  {
    name: "Anatomía de un tema de salsa",
    sub: "Reconocer las secciones para saber siempre \u201cdónde estás\u201d",
    body: `
      <p>Casi todo tema de salsa sigue una forma reconocible. Aprenderla es el atajo más
      efectivo hacia la musicalidad.</p>
      <table class="ftable">
        <tr><th>Sección</th><th>Al bailar</th></tr>
        <tr><td>Intro</td><td>Engancharte al tiempo antes de moverte con fuerza</td></tr>
        <tr><td>Verso</td><td>Movimiento contenido, dejar espacio a la narrativa</td></tr>
        <tr><td>Coro-Pregón</td><td>Sincronizar figuras con la repetición del coro</td></tr>
        <tr><td>Mambo/Moña</td><td>Subir intensidad: shines, mayor amplitud</td></tr>
        <tr><td>Diablo/Breaks</td><td>Marcar el corte: pausa o cambio de nivel</td></tr>
        <tr><td>Cierre</td><td>Preparar un remate sincronizado</td></tr>
      </table>
      <div class="ftip"><div class="fbox-label">Por qué importa</div>Si sabes que tras el coro-pregón suele venir un mambo, puedes <strong>anticipar</strong> el aumento de energía en vez de reaccionar tarde.</div>
      <div class="fexercise"><div class="fbox-label">Ejercicio</div>Escucha un tema completo y anota el minuto:segundo donde comienza cada sección.</div>`
  },
  {
    name: "La clave y el \u201c1\u201d",
    sub: "Encontrar el tiempo sin contar con los dedos",
    body: `
      <p>La <strong>clave</strong> (2-3 o 3-2) organiza toda la música afrocubana. El
      <strong>"1"</strong> es el primer tiempo del compás de baile. La forma más confiable de
      encontrarlo no es contar, sino anclarte a un instrumento estable.</p>
      <ul>
        <li><strong>Bajo (tumbao):</strong> ancla más estable, patrón sincopado y repetitivo</li>
        <li><strong>Piano (montuno):</strong> patrón repetido organizado alrededor del mismo punto</li>
        <li><strong>Percusión base:</strong> conga y timbal como metrónomo natural</li>
      </ul>
      <div class="ftip"><div class="fbox-label">Truco práctico</div>Elige un instrumento (ej. el bajo) y repite en voz baja su patrón hasta que se vuelva automático.</div>
      <div class="fexercise"><div class="fbox-label">Ejercicio</div>En tres canciones distintas, identifica el bajo y marca el "1" con una palmada suave.</div>`
  },
  {
    name: "Instrumentos guía",
    sub: "Qué escuchar en cada capa de la orquesta",
    body: `
      <table class="ftable">
        <tr><th>Instrumento</th><th>Te avisa</th></tr>
        <tr><td>Piano</td><td>Cuando cambia el patrón, suele venir un cambio de sección</td></tr>
        <tr><td>Bajo</td><td>El pulso más confiable para no perder el "1"</td></tr>
        <tr><td>Campana</td><td>Entrada = casi siempre sube la intensidad</td></tr>
        <tr><td>Metales</td><td>Anuncian el mambo/moña, el pasaje más potente</td></tr>
        <tr><td>Coro/sonero</td><td>El coro repetido es tu "gancho" para sincronizar</td></tr>
      </table>
      <div class="ftip"><div class="fbox-label">Idea clave</div>Entrena tu oído instrumento por instrumento: una escucha completa siguiendo solo el piano, otra solo el bajo, otra solo la percusión.</div>
      <div class="fexercise"><div class="fbox-label">Ejercicio</div>Haz tres escuchas separadas de una misma canción, cada una siguiendo un instrumento distinto.</div>`
  },
  {
    name: "Del oído al cuerpo",
    sub: "Interpretación, dinámica y styling con intención",
    body: `
      <p>Escuchar bien es la mitad del camino; la otra mitad es traducirlo en decisiones de
      movimiento.</p>
      <ul>
        <li><strong>Marcar los breaks:</strong> responde a los cortes con pausa, acento o cambio de nivel</li>
        <li><strong>Gestionar la dinámica:</strong> guarda energía en el verso para liberarla en el mambo</li>
        <li><strong>Anticipar, no reaccionar:</strong> prepara el movimiento un instante antes del cambio</li>
      </ul>
      <div class="ftip"><div class="fbox-label">Idea clave</div>La musicalidad se nota más en los <strong>contrastes</strong> que en la cantidad de movimiento.</div>
      <div class="fexercise"><div class="fbox-label">Ejercicio</div>Baila solo/a una canción con un único objetivo: que se note el momento exacto del mambo y de cada break.</div>`
  },
  {
    name: "Práctica integrada",
    sub: "Tres retos de escucha activa para consolidar el curso",
    body: `
      <div class="fexercise"><div class="fbox-label">Reto 1 · Mapa de la canción</div>Escucha un tema nuevo completo y registra el minuto:segundo de cada sección.</div>
      <div class="fexercise"><div class="fbox-label">Reto 2 · Baile en solitario</div>Con tu mapa en mano, baila la canción cambiando claramente energía en cada transición.</div>
      <div class="fexercise"><div class="fbox-label">Reto 3 · Autograbación</div>Grábate haciendo el Reto 2 y revisa tus reacciones frente a tu propio mapa.</div>
      <div class="ftip"><div class="fbox-label">Siguiente paso</div>Baja a "Evaluación" para responder el quiz y marcar tu rúbrica práctica del Reto 3.</div>`
  },
];

const FUNDAMENTALS_QUIZ = [
  {q:"La musicalidad se define principalmente como:", opts:["Conocer la mayor cantidad posible de pasos","La capacidad de escuchar e interpretar la música con el cuerpo","Bailar siempre con la máxima energía posible","Contar los ocho tiempos en voz alta"], c:1},
  {q:"¿Cuál NO es uno de los tres pilares de la musicalidad?", opts:["Ritmo","Estructura","Expresión","Vestuario"], c:3},
  {q:"El coro-pregón (montuno) se caracteriza por:", opts:["Llamado y respuesta entre coro fijo y sonero","Ser la parte solo de metales","El corte abrupto y silencios","La presentación instrumental inicial"], c:0},
  {q:"El mambo o moña es principalmente:", opts:["El primer verso cantado","Una sección instrumental de metales, de alta energía","El cierre melódico final","La introducción sin coro"], c:1},
  {q:"Un diablo o break se identifica por:", opts:["Un aumento gradual de volumen","Un corte rítmico abrupto o silencio repentino","La entrada del sonero","El patrón repetido del piano"], c:1},
  {q:"La forma más confiable de encontrar el \u201c1\u201d es:", opts:["Contar mentalmente desde el inicio","Anclarse a un instrumento estable, como el bajo","Esperar a que entre el coro","Mirar a la pareja de baile"], c:1},
  {q:"El patrón que organiza toda la música afrocubana se llama:", opts:["Tumbao","Clave","Montuno","Moña"], c:1},
  {q:"La entrada de la campana suele avisar que:", opts:["La canción está por terminar","Sube la intensidad, probablemente hacia el mambo","Comienza el verso","El bajo va a detenerse"], c:1},
  {q:"\u201cAnticipar en vez de reaccionar\u201d significa:", opts:["Bailar más rápido que la música","Preparar el movimiento un instante antes del cambio","Ignorar los cambios de sección","Seguir siempre a la pareja"], c:1},
  {q:"Guardar energía en el verso para liberarla en el mambo es:", opts:["Gestión de la dinámica","Marcar un break","Encontrar la clave","Identificar el tumbao"], c:0},
  {q:"El \u201cmapa de la canción\u201d (Reto 1) consiste en:", opts:["Dibujar los pasos a bailar","Registrar el minuto:segundo de cada sección","Escribir la letra completa","Anotar el nombre de los músicos"], c:1},
  {q:"La musicalidad se nota especialmente en:", opts:["La cantidad total de movimiento","El contraste entre pasajes contenidos y de alta energía","La velocidad de los giros","El número de figuras usadas"], c:1},
];

const FUNDAMENTALS_CHECKLIST = [
  "Encontré el \u201c1\u201d en los primeros 10-15 segundos de la canción.",
  "Cambié claramente mi energía entre el verso y el coro-pregón.",
  "Marqué con el cuerpo al menos un break o corte rítmico.",
  "Aumenté visiblemente la intensidad al llegar el mambo/moña.",
  "Preparé un remate reconocible en el cierre del tema.",
  "Un espectador podría \u201cadivinar\u201d la estructura de la canción viéndome bailar.",
];

const FUNDAMENTALS_MAX_SCORE = FUNDAMENTALS_QUIZ.length + FUNDAMENTALS_CHECKLIST.length;
