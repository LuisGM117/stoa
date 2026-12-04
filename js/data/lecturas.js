/* =========================================================
   STOA — lecturas.js
   nivel: inicial | intermedio | avanzado · tipo: clasico | moderno
   pages: extensión aproximada en una edición común
   ========================================================= */
(function () {
  'use strict';
  var STOA = window.STOA = window.STOA || {};

  STOA.lecturas = [
    {
      id: 'enquiridion', title: 'Enquiridión', subtitle: 'Manual', author: 'Epicteto (recogido por Arriano)',
      date: 'c. 125 d. C.', nivel: 'inicial', tipo: 'clasico', pages: 40,
      why: 'Cincuenta y tantos capítulos breves que condensan todo el método estoico. Es literalmente un «manual»: algo que se lleva a mano.',
      start: 'Lee los capítulos 1, 5 y 8 hoy mismo; el resto, uno al día.'
    },
    {
      id: 'meditaciones', title: 'Meditaciones', subtitle: 'Para sí mismo', author: 'Marco Aurelio',
      date: 'c. 170–180 d. C.', nivel: 'inicial', tipo: 'clasico', pages: 200,
      why: 'El cuaderno privado de un emperador que se exhorta a ser mejor. No hay que leerlo en orden: se abre por cualquier página.',
      start: 'Empieza por el libro II y luego salta al IV. El libro I (agradecimientos) puede dejarse para el final.'
    },
    {
      id: 'brevedad', title: 'Sobre la brevedad de la vida', subtitle: 'De brevitate vitae', author: 'Séneca',
      date: 'c. 49 d. C.', nivel: 'inicial', tipo: 'clasico', pages: 50,
      why: 'Un ensayo corto e incisivo sobre cómo perdemos el tiempo. Se lee en una tarde y deja huella durante años.',
      start: 'Léelo de una sentada; vuelve luego a los capítulos I, III y IX.'
    },
    {
      id: 'tranquilidad', title: 'Sobre la tranquilidad del alma', subtitle: 'De tranquillitate animi', author: 'Séneca',
      date: 'c. 60 d. C.', nivel: 'inicial', tipo: 'clasico', pages: 50,
      why: 'Séneca responde a un amigo inquieto que no está ni bien ni mal. Muy cercano a la ansiedad moderna.',
      start: 'El capítulo I, la carta de Sereno, describe el problema; el resto es la cura.'
    },
    {
      id: 'cartas', title: 'Cartas a Lucilio', subtitle: 'Epistulae morales', author: 'Séneca',
      date: 'c. 62–65 d. C.', nivel: 'intermedio', tipo: 'clasico', pages: 600,
      why: '124 cartas de un maestro a un amigo: sobre el tiempo, la amistad, el miedo, la muerte, el dinero. El estoicismo como conversación.',
      start: 'Las cartas 1, 2, 7, 13, 18 y 28; después, sigue el orden.'
    },
    {
      id: 'discursos', title: 'Discursos', subtitle: 'Diatribas', author: 'Epicteto (recogido por Arriano)',
      date: 'c. 108 d. C.', nivel: 'intermedio', tipo: 'clasico', pages: 400,
      why: 'Las clases de Epicteto tal como sonaban: duras, irónicas y directas. Desarrolla lo que el Enquiridión solo enuncia.',
      start: 'Libro I, discursos 1 y 18; libro III, discurso 24 sobre el apego.'
    },
    {
      id: 'musonio', title: 'Disertaciones', subtitle: 'Lecciones', author: 'Musonio Rufo',
      date: 's. I d. C.', nivel: 'intermedio', tipo: 'clasico', pages: 90,
      why: 'Lecciones prácticas sobre la comida, el vestido, el matrimonio o la educación de las mujeres. El estoicismo en lo cotidiano.',
      start: 'Disertaciones III, IV y VI.'
    },
    {
      id: 'deofficiis', title: 'Sobre los deberes', subtitle: 'De officiis', author: 'Cicerón',
      date: '44 a. C.', nivel: 'avanzado', tipo: 'clasico', pages: 220,
      why: 'Aunque Cicerón no era estoico, el libro I sigue de cerca la obra perdida de Panecio sobre los deberes.',
      start: 'Libro I, sobre lo honesto y las cuatro virtudes.'
    },
    {
      id: 'laercio', title: 'Vidas de los filósofos ilustres, libro VII', subtitle: 'Vitae philosophorum', author: 'Diógenes Laercio',
      date: 's. III d. C.', nivel: 'avanzado', tipo: 'clasico', pages: 120,
      why: 'La fuente principal sobre Zenón, Cleantes y Crisipo, y el mejor resumen antiguo de la doctrina.',
      start: 'Vida de Zenón (VII.1–38) y la exposición de la ética (VII.84–131).'
    },
    {
      id: 'irvine', title: 'El arte de la buena vida', subtitle: 'A Guide to the Good Life', author: 'William B. Irvine',
      date: '2009', nivel: 'inicial', tipo: 'moderno', pages: 320,
      why: 'Un profesor de filosofía explica cómo practicar hoy las técnicas estoicas: visualización negativa, incomodidad voluntaria, dicotomía del control.',
      start: 'La parte II, con las técnicas psicológicas.'
    },
    {
      id: 'pigliucci', title: 'Cómo ser un estoico', subtitle: 'How to Be a Stoic', author: 'Massimo Pigliucci',
      date: '2017', nivel: 'inicial', tipo: 'moderno', pages: 260,
      why: 'Conversaciones imaginarias con Epicteto organizadas según las tres disciplinas: deseo, acción y asentimiento.',
      start: 'Léelo de principio a fin; cada capítulo es una lección.'
    },
    {
      id: 'holiday', title: 'El obstáculo es el camino', subtitle: 'The Obstacle Is the Way', author: 'Ryan Holiday',
      date: '2014', nivel: 'inicial', tipo: 'moderno', pages: 220,
      why: 'Una puerta de entrada ágil y popular, construida sobre Meditaciones V.20. Más inspiración que filosofía, pero útil para empezar.',
      start: 'Capítulos breves; uno por día.'
    },
    {
      id: 'robertson', title: 'Cómo pensar como un emperador romano', subtitle: 'How to Think Like a Roman Emperor', author: 'Donald Robertson',
      date: '2019', nivel: 'intermedio', tipo: 'moderno', pages: 300,
      why: 'Un psicoterapeuta une la biografía de Marco Aurelio con la terapia cognitiva moderna. Riguroso y práctico.',
      start: 'Capítulos 3 y 4, sobre el habla y la ira.'
    },
    {
      id: 'hadot', title: 'La ciudadela interior', subtitle: 'La Citadelle intérieure', author: 'Pierre Hadot',
      date: '1992', nivel: 'avanzado', tipo: 'moderno', pages: 380,
      why: 'El gran estudio sobre las Meditaciones: muestra cómo Marco Aurelio practicaba ejercicios espirituales al escribir.',
      start: 'Lee antes las Meditaciones; luego el capítulo sobre las tres disciplinas.'
    }
  ];

  /* Ruta de lectura recomendada (ids en orden) */
  STOA.ruta = ['enquiridion', 'meditaciones', 'brevedad', 'cartas', 'discursos'];
})();
