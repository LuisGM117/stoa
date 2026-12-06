/* =========================================================
   STOA — herramientas.js
   Las herramientas del oficio: cada principio estoico es una
   pieza de la caja, guardada en una de sus cuatro bandejas
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA = window.STOA || {};

  /* Bandejas de la caja: A y B arriba, C y D debajo */
  STOA.bandejas = [
    { id: 'A', name: 'Juicio', greek: 'κρίσις', side: -1, tier: 2 },
    { id: 'B', name: 'Tiempo', greek: 'χρόνος', side: 1, tier: 2 },
    { id: 'C', name: 'Perspectiva', greek: 'κόσμος', side: -1, tier: 1 },
    { id: 'D', name: 'Forja', greek: 'πόνος', side: 1, tier: 1 }
  ];

  /* Momento del día en que se usa cada herramienta */
  STOA.momentos = {
    manana: { n: 'I', name: 'Al amanecer', short: 'Mañana', verb: 'Preparar' },
    dia: { n: 'II', name: 'Durante el día', short: 'Día', verb: 'Atender' },
    noche: { n: 'III', name: 'Al anochecer', short: 'Noche', verb: 'Revisar' }
  };

  /* Las ocho piezas, en el orden de la caja (dos por bandeja) */
  STOA.principios = [
    {
      id: 'dicotomia', term: 'Dicotomía del control', latin: 'τὰ ἐφ’ ἡμῖν',
      tool: 'tamiz', toolName: 'Tamiz', tray: 'A', when: 'dia',
      def: 'Distinguir lo que depende de nosotros (juicios, intenciones, acciones) de lo que no (cuerpo, bienes, reputación, resultados). La serenidad nace de poner el esfuerzo en lo primero y aceptar lo segundo.',
      practice: 'Ante cada preocupación, pregunta: ¿depende de mí? Si sí, actúa. Si no, suéltala.',
      why: 'Un tamiz no juzga: separa. Por la malla se va lo que no depende de ti; arriba queda lo único que puedes trabajar: tus juicios, tus intenciones y tus actos.',
      ref: 'Epicteto, Enquiridión 1'
    },
    {
      id: 'prosoche', term: 'Atención', latin: 'προσοχή',
      tool: 'lupa', toolName: 'Lupa', tray: 'A', when: 'dia',
      def: 'Vigilancia constante sobre los propios juicios e impulsos. Es la actitud de fondo del estoico: estar despierto ante lo que pasa por la mente.',
      practice: 'Pon tres alarmas hoy. Cuando suenen, anota qué estabas juzgando en ese momento.',
      why: 'La atención es una lente: agranda lo pequeño antes de que crezca. Visto de cerca, «esto es terrible» resulta ser una opinión, no un hecho.',
      ref: 'Epicteto, Discursos IV.12'
    },
    {
      id: 'memento', term: 'Recuerda que morirás', latin: 'memento mori',
      tool: 'reloj', toolName: 'Reloj de arena', tray: 'B', when: 'noche',
      def: 'Tener presente la muerte no para entristecerse, sino para dar valor y urgencia a cada día, y para no aplazar lo importante.',
      practice: 'Al acostarte, piensa: «quizá no despierte». Al despertar: «quizá no vuelva a dormir».',
      why: 'La arena no se detiene ni vuelve a subir. Mirarla no es lúgubre: recuerda que el tiempo es lo único que no se recupera.',
      ref: 'Séneca, Cartas XII y XLIX; Marco Aurelio IV.17'
    },
    {
      id: 'premeditatio', term: 'Previsión de los males', latin: 'praemeditatio malorum',
      tool: 'barometro', toolName: 'Barómetro', tray: 'B', when: 'manana',
      def: 'Imaginar de antemano los contratiempos posibles para que no nos tomen por sorpresa y para recordar que, si llegan, podremos soportarlos.',
      practice: 'Por la mañana, repasa qué puede salir mal hoy y cómo responderías con virtud.',
      why: 'El barómetro anuncia la tormenta antes de que llegue. Quien la ha previsto no se sorprende: ya sabe dónde está el refugio.',
      ref: 'Séneca, Cartas XCI; Marco Aurelio II.1'
    },
    {
      id: 'vista', term: 'La mirada desde lo alto', latin: 'ἄνωθεν',
      tool: 'astrolabio', toolName: 'Astrolabio', tray: 'C', when: 'noche',
      def: 'Ampliar la perspectiva hasta ver la propia vida como un punto en la inmensidad del tiempo y del espacio. Los problemas recuperan su tamaño real.',
      practice: 'Imagina que te elevas sobre tu casa, tu ciudad, el planeta. Mira desde allí tu preocupación.',
      why: 'El astrolabio cabe en una mano y contiene el cielo entero. Sirve para situar tu problema en el mapa del cosmos y devolverle su tamaño.',
      ref: 'Marco Aurelio, Meditaciones IX.30'
    },
    {
      id: 'oikeiosis', term: 'Apropiación', latin: 'οἰκείωσις',
      tool: 'compas', toolName: 'Compás', tray: 'C', when: 'dia',
      def: 'Nuestro afecto natural empieza por uno mismo y se extiende en círculos: familia, ciudad, humanidad. El ejercicio consiste en acercar los círculos exteriores hacia el centro.',
      practice: 'Trata hoy a un desconocido como tratarías a alguien de tu familia.',
      why: 'Con el compás se trazan los círculos de Hierocles —tú, los tuyos, tu ciudad, la humanidad— y, al cerrarlo, se aprende a acercar los de fuera.',
      ref: 'Hierocles, Elementos de ética (en Estobeo)'
    },
    {
      id: 'amorfati', term: 'Amor al destino', latin: 'amor fati',
      tool: 'yunque', toolName: 'Yunque y martillo', tray: 'D', when: 'dia',
      def: 'No solo aceptar lo que sucede, sino quererlo como el material con el que practicar la virtud. La fórmula latina es de Nietzsche; la idea, plenamente estoica.',
      practice: 'Ante un imprevisto, di: «esto es exactamente lo que necesito para ejercitarme».',
      why: 'En el yunque cada golpe da forma. No eliges el martillo, pero sí cómo recibes el golpe: lo que ocurre es el material con el que se forja el carácter.',
      ref: 'Epicteto, Enquiridión 8; Marco Aurelio IV.23'
    },
    {
      id: 'naturaleza', term: 'Vivir según la naturaleza', latin: 'ὁμολογουμένως τῇ φύσει',
      tool: 'plomada', toolName: 'Plomada', tray: 'D', when: 'manana',
      def: 'El fin de la vida para Zenón: vivir en acuerdo con la naturaleza del cosmos y con nuestra propia naturaleza, que es racional y social.',
      practice: 'Pregúntate: ¿esto que hago es propio de un ser racional y social?',
      why: 'La plomada no opina: marca la vertical que da la naturaleza. Basta dejarla caer para ver si lo que haces está a plomo con lo que eres.',
      ref: 'Diógenes Laercio VII.87'
    }
  ];
})();
