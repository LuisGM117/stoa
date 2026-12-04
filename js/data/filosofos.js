/* =========================================================
   STOA — filosofos.js
   Fechas aproximadas (a. C. negativas). Fuentes: Diógenes
   Laercio, libro VII; obras conservadas de cada autor.
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA = window.STOA || {};

  STOA.periodos = [
    { id: 'antigua', name: 'Stoa Antigua', from: -301, to: -129 },
    { id: 'media', name: 'Stoa Media', from: -129, to: -50 },
    { id: 'imperial', name: 'Stoa Imperial', from: -50, to: 180 }
  ];

  STOA.filosofos = [
    {
      id: 'zenon', name: 'Zenón de Citio', initial: 'Z', legend: 'ΖΗΝΩΝ · ΚΙΤΙΕΥΣ',
      born: -334, died: -262, approx: true, periodo: 'antigua',
      face: { hair: 'short', beard: 'short', shape: { w: .88, jaw: .9, chin: 5 }, tilt: -6, nose: 'long', eyes: 'deep', brows: 'knit', mouth: 'thin', cheeks: 'hollow', age: 2, frown: true, dress: 'tribon' },
      origin: 'Citio, Chipre', role: 'Fundador',
      works: 'República; Sobre la vida según la naturaleza (perdidas)',
      idea: 'Funda la escuela hacia el 300 a. C. Enseña que la felicidad consiste en vivir de acuerdo con la naturaleza, y que la virtud es el único bien verdadero.',
      fact: 'Comerciante de púrpura, naufragó cerca del Pireo. En una librería de Atenas leyó a Jenofonte sobre Sócrates y preguntó dónde encontrar hombres así. Le señalaron al cínico Crates.',
      quote: 'Tenemos dos oídos y una sola boca para escuchar más y hablar menos.',
      ref: 'Diógenes Laercio VII.23'
    },
    {
      id: 'cleantes', name: 'Cleantes de Aso', initial: 'C', legend: 'ΚΛΕΑΝΘΗΣ · ΑΣΣΙΟΣ',
      born: -330, died: -230, approx: true, periodo: 'antigua',
      face: { hair: 'curly', beard: 'curly', shape: { w: 1.1, jaw: 1.14 }, nose: 'broken', eyes: 'narrow', brows: 'heavy', mouth: 'full', neck: 'thick', age: 1, dress: 'exomis' },
      origin: 'Aso, Tróade', role: 'Segundo escolarca',
      works: 'Himno a Zeus (conservado)',
      idea: 'Sucede a Zenón al frente de la Stoa. Pone el acento en el lógos como fuego divino que ordena el cosmos y en la aceptación serena del destino.',
      fact: 'Había sido púgil. Para pagar sus estudios sacaba agua de los pozos por la noche, de modo que le llamaban «el segundo Heracles».',
      quote: 'Guíame, oh Zeus, y tú, Destino, adonde quiera que me hayáis destinado.',
      ref: 'Himno, en Epicteto, Enquiridión 53'
    },
    {
      id: 'crisipo', name: 'Crisipo de Solos', initial: 'C', legend: 'ΧΡΥΣΙΠΠΟΣ · ΣΟΛΕΥΣ',
      born: -279, died: -206, approx: true, periodo: 'antigua',
      face: { hair: 'bald', beard: 'long', shape: { w: .94, jaw: .94, chin: 2, fore: 5 }, nose: 'aquiline', eyes: 'deep', brows: 'raised', mouth: 'down', cheeks: 'hollow', age: 3, frown: true, dress: 'himation' },
      origin: 'Solos, Cilicia', role: 'Tercer escolarca · sistematizador',
      works: 'Más de 700 tratados (solo fragmentos)',
      idea: 'Da al estoicismo su forma sistemática. Desarrolla una lógica proposicional notable y defiende la compatibilidad entre destino y responsabilidad.',
      fact: 'Se decía en la Antigüedad: «Si no hubiera existido Crisipo, no habría existido la Stoa».',
      quote: 'Vivir según la experiencia de lo que sucede por naturaleza.',
      ref: 'Definición del fin, en Diógenes Laercio VII.87'
    },
    {
      id: 'panecio', name: 'Panecio de Rodas', initial: 'P', legend: 'ΠΑΝΑΙΤΙΟΣ · ΡΟΔΙΟΣ',
      born: -185, died: -110, approx: true, periodo: 'media',
      face: { hair: 'wavy', beard: 'short', shape: { w: 1, jaw: .98 }, nose: 'straight', eyes: 'normal', brows: 'normal', mouth: 'full', age: 1, band: true, dress: 'border' },
      origin: 'Rodas', role: 'Introductor en Roma',
      works: 'Sobre los deberes (perdida; base del De officiis de Cicerón)',
      idea: 'Suaviza el rigor de la Stoa Antigua y se fija en el que progresa más que en el sabio ideal. Habla de los deberes según el papel de cada persona.',
      fact: 'Formó parte del círculo de Escipión Emiliano y llevó la filosofía estoica a la aristocracia romana.',
      quote: 'Cada uno debe atenerse a lo que le es propio, siempre que no sea vicioso.',
      ref: 'Doctrina transmitida por Cicerón, De officiis I.110'
    },
    {
      id: 'posidonio', name: 'Posidonio de Apamea', initial: 'P', legend: 'ΠΟΣΕΙΔΩΝΙΟΣ · ΑΠΑΜΕΥΣ',
      born: -135, died: -51, approx: true, periodo: 'media',
      face: { hair: 'receding', beard: 'short', shape: { w: 1.05, jaw: 1.02, fore: 7 }, nose: 'broad', eyes: 'normal', brows: 'knit', mouth: 'thin', age: 2, frown: true, dress: 'chiton' },
      origin: 'Apamea, Siria', role: 'Polímata',
      works: 'Obras de física, historia, geografía y ética (fragmentos)',
      idea: 'Une filosofía y ciencia natural. Estudia las mareas y su relación con la Luna, y estima la circunferencia de la Tierra.',
      fact: 'Dirigió una escuela en Rodas, a la que acudieron Cicerón y Pompeyo.',
      quote: 'Todo está unido por una simpatía cósmica: lo que ocurre en una parte afecta al conjunto.',
      ref: 'Síntesis de su doctrina de la sympatheia (no es cita literal)',
      paraphrase: true
    },
    {
      id: 'seneca', name: 'Lucio Anneo Séneca', initial: 'S', legend: 'L · ANNAEVS · SENECA',
      born: -4, died: 65, approx: true, periodo: 'imperial',
      face: { hair: 'receding', shape: { w: 1.12, jaw: 1.2, chin: 2 }, nose: 'aquiline', eyes: 'heavy', brows: 'raised', mouth: 'down', cheeks: 'full', jowl: true, age: 2, dress: 'toga' },
      origin: 'Corduba (Córdoba), Hispania', role: 'Escritor y consejero de Nerón',
      works: 'Cartas a Lucilio; Sobre la brevedad de la vida; Sobre la ira; tragedias',
      idea: 'Escribe la prosa estoica más viva y personal. La filosofía como medicina del alma y ejercicio diario, sobre todo frente al uso del tiempo y la muerte.',
      fact: 'Tutor y luego consejero del emperador Nerón, quien acabó ordenándole quitarse la vida en el año 65.',
      quote: 'No es que tengamos poco tiempo, sino que perdemos mucho.',
      ref: 'Sobre la brevedad de la vida I.3'
    },
    {
      id: 'musonio', name: 'Cayo Musonio Rufo', initial: 'M', legend: 'C · MVSONIVS · RVFVS',
      born: 30, died: 100, approx: true, periodo: 'imperial',
      face: { hair: 'cropped', beard: 'curly', shape: { w: 1.02, jaw: 1.12 }, nose: 'normal', eyes: 'normal', brows: 'heavy', mouth: 'thin', age: 1, dress: 'paenula' },
      origin: 'Volsinii, Etruria', role: 'El «Sócrates romano»',
      works: 'Disertaciones (recogidas por sus alumnos)',
      idea: 'La filosofía es práctica o no es nada. Defendió que las mujeres debían estudiar filosofía igual que los hombres, y una vida sencilla en la comida y el vestido.',
      fact: 'Fue maestro de Epicteto. Nerón lo desterró a la árida isla de Gíaros.',
      quote: 'Si haces algo bueno con esfuerzo, el esfuerzo pasa y el bien permanece.',
      ref: 'Fragmento 51, en Aulo Gelio'
    },
    {
      id: 'epicteto', name: 'Epicteto', initial: 'E', legend: 'ΕΠΙΚΤΗΤΟΣ · ΙΕΡΑΠΟΛΙΤΗΣ',
      born: 50, died: 135, approx: true, periodo: 'imperial',
      face: { hair: 'wavy', beard: 'pointed', shape: { w: .88, jaw: .88, chin: 4 }, nose: 'long', eyes: 'wide', brows: 'raised', mouth: 'normal', cheeks: 'hollow', age: 2, dress: 'patched' },
      origin: 'Hierápolis, Frigia', role: 'Maestro en Nicópolis',
      works: 'Discursos y Enquiridión (transcritos por Arriano)',
      idea: 'Todo empieza en distinguir lo que depende de nosotros de lo que no. Nuestro único dominio verdadero es la prohairesis: la facultad de elegir y juzgar.',
      fact: 'Nació esclavo y era cojo. Tras ser liberado y expulsado de Roma por Domiciano, abrió una escuela en Nicópolis (Epiro).',
      quote: 'No son las cosas las que perturban a los hombres, sino sus juicios sobre las cosas.',
      ref: 'Enquiridión 5'
    },
    {
      id: 'marco', name: 'Marco Aurelio', initial: 'M', legend: 'M · AVRELIVS · ANTONINVS',
      born: 121, died: 180, approx: false, periodo: 'imperial',
      face: { hair: 'curly', beard: 'curly', shape: { w: .96, jaw: .98, chin: 3 }, nose: 'straight', eyes: 'heavy', brows: 'normal', mouth: 'normal', age: 1, wreath: true, dress: 'paludamentum' },
      origin: 'Roma', role: 'Emperador (161–180)',
      works: 'Meditaciones (Τὰ εἰς ἑαυτόν, «para sí mismo»)',
      idea: 'Escribe para sí mismo, en campaña y de noche, ejercicios para mantener el juicio recto: la brevedad de la vida, el deber hacia los demás, la mirada desde lo alto.',
      fact: 'Gobernó durante una peste y largas guerras en la frontera del Danubio. Nunca pensó que sus notas se publicarían.',
      quote: 'Lo que se interpone en el camino se convierte en el camino.',
      ref: 'Meditaciones V.20'
    }
  ];

  STOA.herederos = [
    { name: 'Justo Lipsio', years: '1547–1606', note: 'Con «De Constantia» funda el neoestoicismo del Renacimiento.' },
    { name: 'Michel de Montaigne', years: '1533–1592', note: 'Sus «Ensayos» beben de Séneca: «filosofar es aprender a morir».' },
    { name: 'Albert Ellis', years: '1913–2007', note: 'Su terapia racional emotiva parte de la idea de Epicteto sobre los juicios.' },
    { name: 'Aaron T. Beck', years: '1921–2021', note: 'Situó los orígenes filosóficos de la terapia cognitiva en los estoicos.' },
    { name: 'James Stockdale', years: '1923–2005', note: 'Piloto prisionero siete años en Vietnam; se sostuvo con el Enquiridión.' },
    { name: 'Pierre Hadot', years: '1922–2010', note: 'Leyó la filosofía antigua como «ejercicios espirituales» y forma de vida.' }
  ];
})();
