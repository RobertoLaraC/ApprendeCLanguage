// data/levels.js
// Exporta un array de niveles para la app
const levels = [
  // Principiante
  { id: '1', title: 'Introducción a C', description: 'Aprende los conceptos básicos del lenguaje C.', category: 'principiante' },
  { id: '2', title: 'Variables y Tipos', description: 'Descubre cómo declarar variables y tipos de datos en C.', category: 'principiante' },
  { id: '3', title: 'Estructuras de Control', description: 'Controla el flujo de tu programa con if, else y bucles.', category: 'principiante' },
  { id: '4', title: 'Funciones y Ámbito', description: 'Aprende a crear y usar funciones, y comprende el alcance de las variables.', category: 'principiante' },
  { id: '5', title: 'Arreglos y Cadenas', description: 'Trabaja con arreglos y cadenas de caracteres en C.', category: 'principiante' },
  { id: '6', title: 'Punteros Básicos', description: 'Comprende los punteros y su uso fundamental en C.', category: 'principiante' },
  { id: '20', title: 'Funciones', description: 'Crea y utiliza funciones para organizar tu código en C.', category: 'principiante' },
  { id: '21', title: 'Entrada y Salida', description: 'Trabaja con la entrada y salida estándar usando printf y scanf.', category: 'principiante' },

  // Intermedio
  { id: '7', title: 'Estructuras y Uniones', description: 'Agrupa datos con estructuras y uniones.', category: 'intermedio' },
  { id: '8', title: 'Memoria Dinámica', description: 'Gestiona memoria con malloc, free y punteros avanzados.', category: 'intermedio' },
  { id: '9', title: 'Archivos en C', description: 'Lee y escribe archivos desde tus programas.', category: 'intermedio' },
  { id: '19', title: 'Punteros', description: 'Aprende a usar punteros para manipular direcciones de memoria en C.', category: 'intermedio' },
  { id: '22', title: 'Alcance de las variables', description: 'Comprende el alcance local y global de las variables en C.', category: 'intermedio' },
  { id: '23', title: 'Variables estáticas', description: 'Descubre cómo funcionan las variables estáticas en C.', category: 'intermedio' },
  { id: '24', title: 'Variables globales', description: 'Aprende a declarar y usar variables globales en tus programas.', category: 'intermedio' },
  { id: '27', title: 'Estructuras', description: 'Agrupa datos relacionados usando struct en C.', category: 'intermedio' },

  // Avanzado
  { id: '10', title: 'Preprocesador y Macros', description: 'Utiliza directivas del preprocesador y macros para código más flexible.', category: 'avanzado' },
  { id: '11', title: 'Programación Modular', description: 'Organiza tu código en múltiples archivos y módulos.', category: 'avanzado' },
  { id: '12', title: 'Buenas Prácticas y Depuración', description: 'Aprende técnicas para depurar y escribir código C de calidad.', category: 'avanzado' },
  { id: '13', title: 'Constantes', description: 'Aprende a definir y usar constantes en C.', category: 'avanzado' },
  { id: '14', title: 'Operadores', description: 'Conoce los operadores aritméticos y lógicos en C.', category: 'avanzado' },
  { id: '15', title: 'Condicionales', description: 'Controla el flujo de tu programa con if, else y switch.', category: 'avanzado' },
  { id: '16', title: 'Bucles', description: 'Repite acciones con for, while y do-while.', category: 'avanzado' },
  { id: '17', title: 'Arreglos', description: 'Trabaja con colecciones de datos en C.', category: 'avanzado' },
  { id: '18', title: 'Strings', description: 'Manipula cadenas de caracteres en C.', category: 'avanzado' },
  { id: '25', title: 'Definiciones de tipos', description: 'Aprende a crear nuevos tipos de datos con typedef en C.', category: 'avanzado' },
  { id: '26', title: 'Tipos enumerados', description: 'Utiliza enum para definir conjuntos de constantes con nombre.', category: 'avanzado' },
  { id: '28', title: 'Parámetros de línea de comandos', description: 'Procesa argumentos pasados al programa desde la línea de comandos.', category: 'avanzado' },
  { id: '29', title: 'Archivos de Cabecera', description: 'Organiza y reutiliza código con archivos .h en C.', category: 'avanzado' },
  { id: '30', title: 'Preprocesador', description: 'Domina las directivas del preprocesador para código flexible y seguro.', category: 'avanzado' }
];

export default levels;
