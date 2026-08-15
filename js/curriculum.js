/*
  Pensum de Proyecto M, agrupado en 3 macro-niveles (Básico, Intermedio,
  Avanzado), cada uno con sus sub-niveles. Se mantiene un índice plano
  (CURRICULUM) IDÉNTICO al orden original para no romper el progreso ya
  guardado en Firestore (las claves de paso son "{globalIndex}-{stepIndex}").
*/

const CURRICULUM_GROUPS = [
  { key:"basico", name:"Básico", subLevels:[
    {name:"Básico I", steps:["Ángulos (arriba, lado a lado, paralelo adelante/atrás, cruzado adelante/atrás, diagonales, básico, talón, punta talón, giro, sandunga, shangay, susykiu, cruzados, la clave)","Al Centro","(Jocosidades)","Arriba","Pégale un Cacho","Cacho doble y triple","Cacho de Jamón","Cachito hasta la tuya / hasta el tuyo","Cachito Complicado","Cacho con lager","Para abajo","Exhíbela","Exhíbela (Doble y N...)"]},
    {name:"Básico II", steps:["El espejo (Guapea)","Enchufla (doble y triple)","El Siete","Enchufla y pa'rriba","Dile que no","Yogurt","Dame una","Dame dos","Enchufla y dame una","La prima","Prima con la hermana","Prima con la tía","Prima con toda la familia","Sombrero","Sombrero con una","Torniquete","Torniquete con túnel","New York","New York Complicado","Strike","Métele el dedo"]},
    {name:"Básico III", steps:["Sesenta y nueve","Setenta","Enchufla y Cásate Con la Suegra","Abrázala","El Uno","El dos","Vacilala","Vacilala con ella","Vacilala y dame una","Cadeneta","Evelyn al centro","La flor","Carrusel","Llévala al cielo","Va y Ven","Ochenta y cuatro","Pelota 1, 2 y 3","Doble play","Cuatro por Cuatro","Despréciala","Balsero","Paséala","Tres pulpitos","Croqueta","Una para abajo y una para arriba"]},
    {name:"Básico IV", steps:["Montaña","Enchufla con raulín","Vacila con engaño","Ochenta y cuatro con escalera","Setenta y uno","El dedo con una","Abanico","Evelyn","Enchufla con el trompo","Exhíbela hasta afuera","Coca Cola","Setenta y dos","Montaña rusa","Dame una con una, con dos","Setenta pa'ti","Ruleta / Ruleta rusa","Brazalete","Molinete","Arco"]},
  ]},
  { key:"intermedio", name:"Intermedio", subLevels:[
    {name:"Intermedio I", steps:["El Beso","Setenta y cuatro","Enchufla con engaño","Combo 1","La tralla","Sombréala","Setenta y cinco","Dedo, guarapo y bota","Dame una con Raulín","Enchufla arriba","Prima arriba","Exhíbela con el cero","Setenta y cinco con engaño","Siete setenta","Torniquete con túnel y alarde","Esmeralda","Kentucky","Siete moderno","Dame una y no le llegues","Dame una y paséala","Pásatela por el filo"]},
    {name:"Intermedio II", steps:["Juana la cubana","Sombrero doble","Arco Doble","Las jimaguas","Coca-cola por detrás","Enchufla y escóndela","Zambuca","Mimi-Mimi","El doce (12)","Dame dos tías","Tropicana","Tornillo","Cun Cun","Vacila y florea","Dedo por debajo","Sombrero de mami","Paséala y complícate","82"]},
    {name:"Intermedio III", steps:["El bébe","Ponle sabor","El dedo saboreado","Tirabuzón","Arco triple","El Muñequito","Setenta y tres (73)","El lazo","Pelota loca","Doble play con adorno","Avioneta","70 complicado","Pedrito","Croqueta con Vuelta","Siete loco","Paséala por el parque","Exhíbela como yo","75 con gancho complicado","Damela por las manos"]},
  ]},
  { key:"avanzado", name:"Avanzado", subLevels:[
    {name:"Avanzado I", steps:["84 Complicado","La habana","Titanic","Noventa (90)","Para arriba invertido","Rubenada","Siete loco complicado","Adalberto al centro","Exhíbete","Three way stop","Enchufla moderno","La cuadra","Setenta nuevo","Abanico complicado","La Jenny","Vacílate","70 por las manos","Molinete Complicado","Casino en línea (1ra parte)"]},
    {name:"Avanzado II", steps:["Casino en línea (2da parte)","Quiébrala","Agamenón","Enchufla y bikini","La holandesa","Sombrero al centro","El Terminal","Consorte","Limón","Melao","La ensambladora","Sabrosura","Copelia","Sombrero largo por debajo","Micaela","Peluquero","Medio sombrero"]},
    {name:"Avanzado III", steps:["Sombrero doble complicado","Azuquita","Bacardi limón","El kiwi","Cuba libre","La mariposa","Media noche","Enredadera","Remolino","Fernando","Sabrosura","La Julie","Copelia complicada","Sombrero por debajo complicado"]},
    {name:"Avanzado IV", steps:["Limón Doble","7 unisex / 7 unisex complicado","Leoncio","Sabadazo","Candado / Candado complicado","Ajiaco 2000","Chequendengue","Cun Cun cubano","Carnaval","Melón","Las tijeras"]},
    {name:"Avanzado V", steps:["Sabor y caché","Episodio III","Niágara","Serpiente","La Francesa","Saoco","Sabor unisex","La presa","La tuya","Mascarita","Setenta de Yanae","Setenta y pescao","Bacardi complicado"]},
    {name:"Avanzado VI", steps:["La estrella","Leoncio complicado","Prismas","Pedro navaja","La presa complicada","Durdo el loco","Carnaval unisex","Micaela Complicada","Bayamo en coche"]},
  ]},
];

/* ---- Índice plano (compatibilidad con progreso ya guardado) ---- */
const CURRICULUM = [];
const SUBLEVEL_META = []; // paralelo a CURRICULUM: {macroIdx, macroKey, macroName, subIdxInMacro, globalIndex, isFirstInMacro, isLastInMacro}
CURRICULUM_GROUPS.forEach((g, macroIdx)=>{
  g.subLevels.forEach((sl, subIdxInMacro)=>{
    const globalIndex = CURRICULUM.length;
    CURRICULUM.push(sl);
    SUBLEVEL_META.push({
      macroIdx, macroKey:g.key, macroName:g.name, subIdxInMacro, globalIndex,
      isFirstInMacro: subIdxInMacro===0,
      isLastInMacro: subIdxInMacro===g.subLevels.length-1
    });
  });
});
const TOTAL_STEPS = CURRICULUM.reduce((a,l)=>a+l.steps.length,0);

/* ---- Generación determinística de exámenes (mismo examen siempre) ---- */
function _hashStr(s){ let h=0; for(let i=0;i<s.length;i++){ h=(h*31+s.charCodeAt(i))|0; } return h>>>0; }
function _mulberry32(seed){
  let a = seed >>> 0;
  return function(){
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function _seededShuffle(arr, seed){
  const rnd = _mulberry32(seed);
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j = Math.floor(rnd()*(i+1));
    [a[i],a[j]] = [a[j],a[i]];
  }
  return a;
}

const EXAM_PASS_RATIO = 0.7;

// Examen para culminar un sub-nivel: reconocer pasos propios entre distractores de otros sub-niveles.
function generateSubLevelExam(globalIndex){
  const sl = CURRICULUM[globalIndex];
  const ownSteps = sl.steps;
  const otherSteps = [];
  CURRICULUM.forEach((lvl, li)=>{ if(li!==globalIndex) otherSteps.push(...lvl.steps); });
  const seedBase = _hashStr("sub:"+globalIndex);
  const qCount = Math.min(6, ownSteps.length);
  const chosenOwn = _seededShuffle(ownSteps, seedBase+1).slice(0, qCount);
  return chosenOwn.map((correct, qi)=>{
    const distractors = _seededShuffle(otherSteps, seedBase+100+qi).slice(0,3);
    const opts = _seededShuffle([correct, ...distractors], seedBase+200+qi);
    return { q: `¿Cuál de estos pasos pertenece a "${sl.name}"?`, opts, c: opts.indexOf(correct) };
  });
}

// Examen para avanzar de macro-nivel: reconocer pasos de todo el macro-nivel entre distractores de otros macro-niveles.
function generateMacroExam(macroKey){
  const group = CURRICULUM_GROUPS.find(g=>g.key===macroKey);
  const ownSteps = [];
  group.subLevels.forEach(sl=>ownSteps.push(...sl.steps));
  const otherSteps = [];
  CURRICULUM_GROUPS.forEach(g=>{ if(g.key!==macroKey) g.subLevels.forEach(sl=>otherSteps.push(...sl.steps)); });
  const seedBase = _hashStr("macro:"+macroKey);
  const qCount = Math.min(10, ownSteps.length);
  const chosenOwn = _seededShuffle(ownSteps, seedBase+1).slice(0, qCount);
  return chosenOwn.map((correct, qi)=>{
    const distractors = _seededShuffle(otherSteps, seedBase+100+qi).slice(0,3);
    const opts = _seededShuffle([correct, ...distractors], seedBase+200+qi);
    return { q: `¿Cuál de estos pasos pertenece al nivel "${group.name}"?`, opts, c: opts.indexOf(correct) };
  });
}

/* ---- Medallas / recompensas ---- */
const BADGES = [];
SUBLEVEL_META.forEach(meta=>{
  BADGES.push({ id:"sub-"+meta.globalIndex, type:"sub", globalIndex:meta.globalIndex, name:CURRICULUM[meta.globalIndex].name, icon:"⭐" });
});
const MACRO_BADGE_ICON = { basico:"🥉", intermedio:"🥈", avanzado:"🏆" };
CURRICULUM_GROUPS.forEach(g=>{
  BADGES.push({ id:"macro-"+g.key, type:"macro", macroKey:g.key, name:g.name, icon: MACRO_BADGE_ICON[g.key] || "🏅" });
});
