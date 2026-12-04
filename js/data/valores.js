/* =========================================================
   STOA — valores.js
   Las cuatro virtudes cardinales, principios y el ejercicio
   de la dicotomía del control
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA = window.STOA || {};

  STOA.virtudes = [
    {
      id: 'sabiduria', n: 'I', name: 'Sabiduría', greek: 'σοφία', translit: 'sophía',
      def: 'Saber qué es bueno, qué es malo y qué es indiferente. Es el conocimiento que permite juzgar con acierto cada situación y actuar en consecuencia.',
      parts: ['Buen juicio', 'Discernimiento', 'Deliberación', 'Agudeza'],
      vice: 'Necedad: confundir lo indiferente (fama, dinero, placer) con el bien.',
      practice: 'Antes de reaccionar hoy, pregúntate tres veces: ¿qué está pasando realmente?, ¿depende de mí?, ¿qué haría aquí una persona sabia?',
      quote: 'Busco la verdad, que nunca dañó a nadie.', ref: 'Marco Aurelio, Meditaciones VI.21'
    },
    {
      id: 'justicia', n: 'II', name: 'Justicia', greek: 'δικαιοσύνη', translit: 'dikaiosýne',
      def: 'Dar a cada uno lo que le corresponde y actuar por el bien común. Para los estoicos somos ciudadanos del cosmos: miembros de un mismo cuerpo.',
      parts: ['Equidad', 'Honestidad', 'Benevolencia', 'Sociabilidad'],
      vice: 'Injusticia: servirse de los demás o ignorar el daño propio sobre ellos.',
      practice: 'Haz hoy algo útil por alguien sin que lo sepa ni lo agradezca.',
      quote: 'Lo que no es útil a la colmena tampoco es útil a la abeja.', ref: 'Marco Aurelio, Meditaciones VI.54'
    },
    {
      id: 'coraje', n: 'III', name: 'Coraje', greek: 'ἀνδρεία', translit: 'andreía',
      def: 'Saber qué debe temerse y qué no. Es firmeza ante el dolor, el miedo y la incertidumbre, y también el valor de decir la verdad.',
      parts: ['Resistencia', 'Confianza', 'Magnanimidad', 'Constancia'],
      vice: 'Cobardía por defecto y temeridad por exceso.',
      practice: 'Haz hoy una cosa correcta que llevas tiempo evitando por miedo.',
      quote: 'El fuego prueba el oro; la desgracia, a los hombres fuertes.', ref: 'Séneca, Sobre la providencia V.10'
    },
    {
      id: 'templanza', n: 'IV', name: 'Templanza', greek: 'σωφροσύνη', translit: 'sophrosýne',
      def: 'Orden y medida en los deseos. Elegir lo justo y suficiente, no por represión, sino porque la razón gobierna sobre el impulso.',
      parts: ['Autodominio', 'Moderación', 'Modestia', 'Orden'],
      vice: 'Intemperancia: dejarse llevar por el apetito y la comodidad.',
      practice: 'Renuncia voluntariamente a una pequeña comodidad hoy y observa que no la necesitabas.',
      quote: 'No es pobre el que tiene poco, sino el que desea más.', ref: 'Séneca, Cartas a Lucilio II.6'
    }
  ];

  /* Ejercicio: ¿depende de mí? */
  STOA.control = [
    { t: 'Mis juicios', mine: true, why: 'Cómo interpreto lo que ocurre es siempre obra mía.' },
    { t: 'Lo que otros piensan de mí', mine: false, why: 'La opinión ajena vive en otra mente, no en la mía.' },
    { t: 'Mi esfuerzo', mine: true, why: 'Puedo decidir cuánto y cómo me empleo.' },
    { t: 'El clima', mine: false, why: 'Puedo llevar paraguas, no detener la lluvia.' },
    { t: 'Mi respuesta a un insulto', mine: true, why: 'El insulto es suyo; la respuesta es mía.' },
    { t: 'Mi reputación', mine: false, why: 'Puedo actuar bien; la fama la reparten otros.' },
    { t: 'Mis deseos', mine: true, why: 'Puedo examinarlos, moderarlos y elegirlos.' },
    { t: 'El pasado', mine: false, why: 'Ya no puede ser distinto; solo cabe aprender de él.' },
    { t: 'Mis intenciones', mine: true, why: 'Lo que me propongo nace de mi elección.' },
    { t: 'Mi salud', mine: false, why: 'Puedo cuidarla, pero el cuerpo, dice Epicteto, no depende de nosotros.' },
    { t: 'Mis valores', mine: true, why: 'Elegir qué considero bueno es mi tarea propia.' },
    { t: 'El resultado final', mine: false, why: 'El arquero controla el tiro, no el viento.' }
  ];

  STOA.principios = [
    {
      id: 'dicotomia', term: 'Dicotomía del control', latin: 'τὰ ἐφ’ ἡμῖν', icon: 'split',
      def: 'Distinguir lo que depende de nosotros (juicios, intenciones, acciones) de lo que no (cuerpo, bienes, reputación, resultados). La serenidad nace de poner el esfuerzo en lo primero y aceptar lo segundo.',
      practice: 'Ante cada preocupación, pregunta: ¿depende de mí? Si sí, actúa. Si no, suéltala.',
      ref: 'Epicteto, Enquiridión 1'
    },
    {
      id: 'amorfati', term: 'Amor al destino', latin: 'amor fati', icon: 'loop',
      def: 'No solo aceptar lo que sucede, sino quererlo como el material con el que practicar la virtud. La fórmula latina es de Nietzsche; la idea, plenamente estoica.',
      practice: 'Ante un imprevisto, di: «esto es exactamente lo que necesito para ejercitarme».',
      ref: 'Epicteto, Enquiridión 8; Marco Aurelio IV.23'
    },
    {
      id: 'memento', term: 'Recuerda que morirás', latin: 'memento mori', icon: 'hourglass',
      def: 'Tener presente la muerte no para entristecerse, sino para dar valor y urgencia a cada día, y para no aplazar lo importante.',
      practice: 'Al acostarte, piensa: «quizá no despierte». Al despertar: «quizá no vuelva a dormir».',
      ref: 'Séneca, Cartas XII y XLIX; Marco Aurelio IV.17'
    },
    {
      id: 'premeditatio', term: 'Previsión de los males', latin: 'praemeditatio malorum', icon: 'storm',
      def: 'Imaginar de antemano los contratiempos posibles para que no nos tomen por sorpresa y para recordar que, si llegan, podremos soportarlos.',
      practice: 'Por la mañana, repasa qué puede salir mal hoy y cómo responderías con virtud.',
      ref: 'Séneca, Cartas XCI; Marco Aurelio II.1'
    },
    {
      id: 'vista', term: 'La mirada desde lo alto', latin: 'ἄνωθεν', icon: 'orbit',
      def: 'Ampliar la perspectiva hasta ver la propia vida como un punto en la inmensidad del tiempo y del espacio. Los problemas recuperan su tamaño real.',
      practice: 'Imagina que te elevas sobre tu casa, tu ciudad, el planeta. Mira desde allí tu preocupación.',
      ref: 'Marco Aurelio, Meditaciones IX.30'
    },
    {
      id: 'oikeiosis', term: 'Apropiación', latin: 'οἰκείωσις', icon: 'circles',
      def: 'Nuestro afecto natural empieza por uno mismo y se extiende en círculos: familia, ciudad, humanidad. El ejercicio consiste en acercar los círculos exteriores hacia el centro.',
      practice: 'Trata hoy a un desconocido como tratarías a alguien de tu familia.',
      ref: 'Hierocles, Elementos de ética (en Estobeo)'
    },
    {
      id: 'naturaleza', term: 'Vivir según la naturaleza', latin: 'ὁμολογουμένως τῇ φύσει', icon: 'wave',
      def: 'El fin de la vida para Zenón: vivir en acuerdo con la naturaleza del cosmos y con nuestra propia naturaleza, que es racional y social.',
      practice: 'Pregúntate: ¿esto que hago es propio de un ser racional y social?',
      ref: 'Diógenes Laercio VII.87'
    },
    {
      id: 'prosoche', term: 'Atención', latin: 'προσοχή', icon: 'eye',
      def: 'Vigilancia constante sobre los propios juicios e impulsos. Es la actitud de fondo del estoico: estar despierto ante lo que pasa por la mente.',
      practice: 'Pon tres alarmas hoy. Cuando suenen, anota qué estabas juzgando en ese momento.',
      ref: 'Epicteto, Discursos IV.12'
    }
  ];
})();
