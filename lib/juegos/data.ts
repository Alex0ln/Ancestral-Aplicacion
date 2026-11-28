export type Question = {
  id: string;
  text: string;
  image?: string; // emoji or icon
  options: { id: string; label: string; correct?: boolean }[];
  explanation: string;
  plantaId?: string;
};

export type Level = {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  color: string;
  accent: string;
  questions: Question[];
  reward: string;
};

export type World = {
  id: string;
  name: string;
  description: string;
  color: string;
  emoji: string;
  levels: Level[];
};

export const WORLDS: World[] = [
  {
    id: 'w1',
    name: 'Casa del Sabedor',
    description: 'Donde nacen las historias',
    color: '#2e6b38',
    emoji: '🏡',
    levels: [
      {
        id: '1-1',
        title: 'El Baño Fresco',
        subtitle: 'Matarratón',
        emoji: '🛁',
        color: '#9dc9a0',
        accent: '#1e4025',
        questions: [
          {
            id: 'q1-1',
            text: '¿Qué planta se usa en baño de agua fría para bajar la fiebre en niños?',
            image: '🌿',
            options: [
              { id: 'a', label: 'Matarratón', correct: true },
              { id: 'b', label: 'Orégano' },
              { id: 'c', label: 'Jengibre' },
            ],
            explanation: 'El Matarratón (Gliricidia sepium) se macera en agua fría y se baña al niño. ¡Es fresca y no se toma sin supervisión!',
            plantaId: 'planta-06-matarrat-n',
          },
        ],
        reward: '🌟',
      },
      {
        id: '1-2',
        title: 'La Hoja Caliente',
        subtitle: 'Santa María',
        emoji: '🍃',
        color: '#d4edcc',
        accent: '#2e6b38',
        questions: [
          {
            id: 'q1-2',
            text: 'Para dolores menstruales y golpes, calentamos una hoja grande y la ponemos con manteca de cacao. ¿Cuál es?',
            options: [
              { id: 'a', label: 'Santa María', correct: true },
              { id: 'b', label: 'Yarumo' },
              { id: 'c', label: 'Hierbabuena' },
            ],
            explanation: 'Santa María (Piper peltatum) se usa en emplasto calentito. ¡Alivia la inflamación!',
            plantaId: 'planta-07-santa-mar-a',
          },
        ],
        reward: '🍃',
      },
      {
        id: '1-3',
        title: 'El Jarabe Dulce',
        subtitle: 'Sauco',
        emoji: '🫙',
        color: '#f2ead8',
        accent: '#b8922a',
        questions: [
          {
            id: 'q1-3',
            text: '¿Qué flores se cocinan con panela para hacer jarabe para la tos y el asma?',
            options: [
              { id: 'a', label: 'Sauco', correct: true },
              { id: 'b', label: 'Verdolaga' },
              { id: 'c', label: 'Anamú' },
            ],
            explanation: 'Las flores de Sauco (Sambucus nigra) con panela hacen un jarabe espeso para la vía respiratoria.',
            plantaId: 'planta-11-sauco',
          },
        ],
        reward: '⭐',
      },
    ],
  },
  {
    id: 'w2',
    name: 'Río de lo Fresco',
    description: 'Aguas que calman',
    color: '#3a8a5c',
    emoji: '🌊',
    levels: [
      {
        id: '2-1',
        title: 'La Amarga Valiente',
        subtitle: 'Gavilana',
        emoji: '😝',
        color: '#a8d5a8',
        accent: '#1e4025',
        questions: [
          {
            id: 'q2-1',
            text: 'Es extremadamente amarga y se usa para parásitos y fiebres palúdicas. ¿Cuál es?',
            options: [
              { id: 'a', label: 'Gavilana', correct: true },
              { id: 'b', label: 'Limoncillo' },
              { id: 'c', label: 'Guayabo' },
            ],
            explanation: 'Gavilana (Neurolaena lobata) es amarga/caliente, se hierve poquita cantidad.',
            plantaId: 'planta-08-gavilana',
          },
        ],
        reward: '💧',
      },
      {
        id: '2-2',
        title: 'Tres Hojitas',
        subtitle: 'Albahaca Negra',
        emoji: '🌱',
        color: '#d4edcc',
        accent: '#5a9e62',
        questions: [
          {
            id: 'q2-2',
            text: 'Para cólicos estomacales tomamos té de 3 hojitas por taza. ¿Qué planta es?',
            options: [
              { id: 'a', label: 'Albahaca Negra', correct: true },
              { id: 'b', label: 'Pipilongo' },
              { id: 'c', label: 'Ajo' },
            ],
            explanation: 'Albahaca Negra (Ocimum basilicum) dulce/fresca para el estómago y limpias.',
            plantaId: 'planta-09-albahaca-negra',
          },
        ],
        reward: '☕',
      },
      {
        id: '2-3',
        title: 'Aire Fresquito',
        subtitle: 'Hierbabuena',
        emoji: '🌬️',
        color: '#eaf4e5',
        accent: '#2e6b38',
        questions: [
          {
            id: 'q2-3',
            text: '¿Qué hojitas frescas se agregan a agua caliente para gases y malestar digestivo?',
            options: [
              { id: 'a', label: 'Hierbabuena', correct: true },
              { id: 'b', label: 'Anamú' },
              { id: 'c', label: 'Celedonia' },
            ],
            explanation: 'Hierbabuena (Mentha spp.) fresca, se deja reposar y ¡adiós gases!',
            plantaId: 'planta-21-hierbabuena',
          },
        ],
        reward: '🌿',
      },
    ],
  },
  {
    id: 'w3',
    name: 'Montaña Fuerte',
    description: 'Donde crecen los poderosos',
    color: '#1e4025',
    emoji: '⛰️',
    levels: [
      {
        id: '3-1',
        title: 'Olor a Ajo',
        subtitle: 'Anamú',
        emoji: '🧄',
        color: '#c8e6a0',
        accent: '#0e1f10',
        questions: [
          {
            id: 'q3-1',
            text: 'Huele fuerte a ajo y se usa con mucha precaución para el sistema inmune. ¿Cuál es?',
            options: [
              { id: 'a', label: 'Anamú', correct: true },
              { id: 'b', label: 'Moradita' },
              { id: 'c', label: 'Sauco' },
            ],
            explanation: 'Anamú (Petiveria alliacea) fuerte/caliente, no te pases de la dosis.',
            plantaId: 'planta-10-anam',
          },
        ],
        reward: '🛡️',
      },
      {
        id: '3-2',
        title: 'Picante del Amor',
        subtitle: 'Pipilongo',
        emoji: '🌶️',
        color: '#f2d5a8',
        accent: '#b45309',
        questions: [
          {
            id: 'q3-2',
            text: 'Se usa como condimento para pescado y también como afrodisíaco tradicional. ¿Cuál?',
            options: [
              { id: 'a', label: 'Pipilongo', correct: true },
              { id: 'b', label: 'Lulo' },
              { id: 'c', label: 'Escubilla' },
            ],
            explanation: 'Pipilongo (Piper tuberculatum) fuerte/caliente, ¡picantito y poderoso!',
            plantaId: 'planta-16-pipilongo',
          },
        ],
        reward: '❤️',
      },
      {
        id: '3-3',
        title: 'La Cocina Sana',
        subtitle: 'Orégano',
        emoji: '🍕',
        color: '#f8f4ec',
        accent: '#a16207',
        questions: [
          {
            id: 'q3-3',
            text: '¿Qué hojitas usamos en infusión y también para sazonar la comida?',
            options: [
              { id: 'a', label: 'Orégano', correct: true },
              { id: 'b', label: 'Yarumo' },
              { id: 'c', label: 'Bostoncillo' },
            ],
            explanation: 'Orégano (Origanum vulgare) caliente, para digestión, resfriado y ¡para la pizza!',
            plantaId: 'planta-28-or-gano',
          },
        ],
        reward: '🍽️',
      },
    ],
  },
  {
    id: 'w4',
    name: 'Valle Caliente',
    description: 'Tierra de raíces doradas',
    color: '#b8922a',
    emoji: '🌞',
    levels: [
      {
        id: '4-1',
        title: 'Raíz Picante',
        subtitle: 'Jengibre',
        emoji: '🫚',
        color: '#fde68a',
        accent: '#92400e',
        questions: [
          {
            id: 'q4-1',
            text: 'Cortamos el rizoma y lo hervimos para resfriado, tos y dolor. ¿Qué es?',
            options: [
              { id: 'a', label: 'Jengibre', correct: true },
              { id: 'b', label: 'Hierba de sapo' },
              { id: 'c', label: 'Verbena' },
            ],
            explanation: 'Jengibre (Zingiber officinale) caliente, ¡pica rico y cura!',
            plantaId: 'planta-26-jengibre',
          },
        ],
        reward: '🔥',
      },
      {
        id: '4-2',
        title: 'Aroma a Limón',
        subtitle: 'Limoncillo',
        emoji: '🍋',
        color: '#fef3c7',
        accent: '#65a30d',
        questions: [
          {
            id: 'q4-2',
            text: 'Huele a limón, se usa para fiebre y nervios. ¿Cuál es?',
            options: [
              { id: 'a', label: 'Limoncillo', correct: true },
              { id: 'b', label: 'Azafrán' },
              { id: 'c', label: 'Guamo' },
            ],
            explanation: 'Limoncillo / Hierba limón (Cymbopogon citratus) fresca/aromática.',
            plantaId: 'planta-27-limoncillo-hierba-lim-n',
          },
        ],
        reward: '🍃',
      },
      {
        id: '4-3',
        title: 'Oro Amarillo',
        subtitle: 'Cúrcuma',
        emoji: '✨',
        color: '#facc15',
        accent: '#a16207',
        questions: [
          {
            id: 'q4-3',
            text: 'Su rizoma amarillo se usa para inflamación y dolores. ¿Cómo le dicen?',
            options: [
              { id: 'a', label: 'Azafrán / Cúrcuma', correct: true },
              { id: 'b', label: 'Ajo' },
              { id: 'c', label: 'Zaragoza' },
            ],
            explanation: 'Azafrán / Cúrcuma (Curcuma longa) caliente, ¡oro del Pacífico!',
            plantaId: 'planta-38-azafr-n-c-rcuma',
          },
        ],
        reward: '🌟',
      },
    ],
  },
  {
    id: 'w5',
    name: 'Jardín Sagrado',
    description: 'El corazón de la selva',
    color: '#0e1f10',
    emoji: '🌳',
    levels: [
      {
        id: '5-1',
        title: 'Gigante Amigo',
        subtitle: 'Yarumo',
        emoji: '🌲',
        color: '#86efac',
        accent: '#14532d',
        questions: [
          {
            id: 'q5-1',
            text: 'Árbol grande del Pacífico usado para problemas respiratorios. ¿Cuál es?',
            options: [
              { id: 'a', label: 'Yarumo', correct: true },
              { id: 'b', label: 'Lulo' },
              { id: 'c', label: 'Moradita' },
            ],
            explanation: 'Yarumo (Cecropia spp.) fresco, gigante que ayuda a respirar.',
            plantaId: 'planta-31-yarumo',
          },
        ],
        reward: '🌳',
      },
      {
        id: '5-2',
        title: 'Frena la Carrera',
        subtitle: 'Guayabo',
        emoji: '🍈',
        color: '#bbf7d0',
        accent: '#166534',
        questions: [
          {
            id: 'q5-2',
            text: 'Sus hojas astringentes en agua caliente ayudan cuando hay diarrea. ¿Cuál?',
            options: [
              { id: 'a', label: 'Guayabo', correct: true },
              { id: 'b', label: 'Heliotropo' },
              { id: 'c', label: 'Nacedero' },
            ],
            explanation: 'Guayabo (Psidium guajava) astringente, ¡frena y alivia!',
            plantaId: 'planta-34-guayabo',
          },
        ],
        reward: '💚',
      },
      {
        id: '5-3',
        title: 'La que se Come',
        subtitle: 'Verdolaga',
        emoji: '🥗',
        color: '#dcfce7',
        accent: '#15803d',
        questions: [
          {
            id: 'q5-3',
            text: 'Se come en ensalada y también sirve para inflamación. ¿Quién es?',
            options: [
              { id: 'a', label: 'Verdolaga', correct: true },
              { id: 'b', label: 'Descancel' },
              { id: 'c', label: 'Anamú' },
            ],
            explanation: 'Verdolaga (Portulaca oleracea) fresca, ¡ensalada medicinal!',
            plantaId: 'planta-30-verdolaga',
          },
        ],
        reward: '👑',
      },
    ],
  },
];

export const ALL_LEVELS = WORLDS.flatMap((w) => w.levels);
export const LEVELS_COUNT = ALL_LEVELS.length;

export function getLevelById(id: string) {
  return ALL_LEVELS.find((l) => l.id === id);
}
export function getWorldByLevelId(id: string) {
  return WORLDS.find((w) => w.levels.some((l) => l.id === id));
}
