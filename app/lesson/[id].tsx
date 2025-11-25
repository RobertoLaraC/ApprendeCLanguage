import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import levels from '../../data/levels';
import MultipleChoiceExercise from '../../components/MultipleChoiceExercise';
import TrueFalseExercise from '../../components/TrueFalseExercise';
import FillInTheBlankExercise from '../../components/FillInTheBlankExercise';
import OrderCodeExercise from '../../components/OrderCodeExercise';
import ProgressBar from '../../components/ProgressBar';
import { useAuth } from '../../components/AuthContext';
import { useUserProgress } from '../../components/UserProgressContext';

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, backgroundColor: '#f8fafc' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, color: '#2A4D9B' },
  desc: { fontSize: 16, marginBottom: 32, color: '#374151' },
  progressContainer: { marginBottom: 16 },
  progressText: { fontSize: 16, color: '#2A4D9B', fontWeight: 'bold', marginBottom: 4 },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 16,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#e0e7ff',
  },
  backButtonText: {
    color: '#1d4ed8',
    fontWeight: '600',
    fontSize: 14,
  },
  progressValue: {
    fontSize: 15,
    color: '#1f2937',
    marginTop: 4,
  },
  progressStats: {
    fontSize: 14,
    color: '#475569',
    marginTop: 4,
  },
  navContainer: {
    marginTop: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  navButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#1d4ed8',
  },
  navButtonDisabled: {
    backgroundColor: '#cbd5f5',
  },
  navButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  navButtonTextDisabled: {
    color: '#475569',
  },
});

const flattenExercises = (node: React.ReactNode): React.ReactElement[] =>
  React.Children.toArray(node).reduce<React.ReactElement[]>((acc, child) => {
    if (React.isValidElement(child)) {
      const element = child as React.ReactElement<any>;
      if (element.type === React.Fragment) {
        acc.push(...flattenExercises(element.props.children));
      } else {
        acc.push(element);
      }
    }
    return acc;
  }, []);

export default function LessonScreen() {
  const router = useRouter();
  const { user, initializing } = useAuth();
  const {
    answered,
    lessonStats,
    unlockedLevels,
    registerAttempt,
    unlockLevel,
    setCurrentLessonId,
  } = useUserProgress();
  const [responses, setResponses] = useState<Record<number, { correct: boolean; answer: any }>>({});
  let exercises = null;
  // Expo Router puede entregar id como string o número, o incluso como array (si hay parámetros repetidos)
  let { id } = useLocalSearchParams() as Record<string, string | string[]>;
  if (Array.isArray(id)) id = id[0];
  id = String(id);
  const level = levels.find((l: { id: string }) => String(l.id) === id);
  const currentIndex = levels.findIndex((l) => String(l.id) === id);
  const previousLevel = currentIndex > 0 ? levels[currentIndex - 1] : null;
  const nextLevel = currentIndex >= 0 && currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
  const nextUnlocked = nextLevel ? unlockedLevels.includes(String(nextLevel.id)) : false;
  const previousUnlocked = previousLevel ? unlockedLevels.includes(String(previousLevel.id)) : false;

  useEffect(() => {
    if (!initializing && !user) {
      router.replace('/auth');
    }
  }, [initializing, user, router]);

  useEffect(() => {
    if (!user) return;
    setCurrentLessonId(id);
    const restored: Record<number, { correct: boolean; answer: any }> = {};
    Object.entries(answered).forEach(([key, value]) => {
      const [lessonId, exerciseIdx] = key.split(':');
      if (lessonId === id) {
        if (value && typeof value === 'object' && 'correct' in value) {
          restored[Number(exerciseIdx)] = {
            correct: Boolean(value.correct),
            answer: (value as any).answer,
          };
        } else {
          restored[Number(exerciseIdx)] = { correct: Boolean(value), answer: undefined };
        }
      }
    });
    setResponses(restored);
    return () => setCurrentLessonId(null);
  }, [id, user, answered, setCurrentLessonId]);

  const recordResponse = useCallback((index: number, attempt: { correct: boolean; answer: any }) => {
    setResponses((prev) => {
      if (Object.prototype.hasOwnProperty.call(prev, index)) {
        return prev;
      }
      return { ...prev, [index]: attempt };
    });
  }, []);

  const handleBack = useCallback(() => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.replace('/levels');
    }
  }, [router]);

  if (!level) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Lección no encontrada</Text>
      </ScrollView>
    );
  }

  // --- Ejercicios definidos para ids específicos y didácticos para todos los temas ---
  const levelId = id;
  if (id === "1") {
    // Introducción a C
    exercises = <>
      <MultipleChoiceExercise
        question="¿Quién es considerado el creador del lenguaje C?"
        options={['Dennis Ritchie', 'Bjarne Stroustrup', 'James Gosling', 'Guido van Rossum']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Dennis Ritchie creó el lenguaje C.', 'No, él creó C++.', 'No, él creó Java.', 'No, él creó Python.'
        ]}
        levelId={levelId}
        explanation="El lenguaje C fue creado en los años 70 y es la base de muchos lenguajes modernos."
        afterExplanation="Dennis Ritchie desarrolló C en los laboratorios Bell, permitiendo la creación de sistemas operativos como UNIX."
      />
      <TrueFalseExercise
        question="¿C es un lenguaje de bajo nivel?"
        correctAnswer={false}
        levelId={levelId}
        explanation="Piensa en la diferencia entre lenguajes de bajo y alto nivel. ¿Dónde encaja C?"
        afterExplanation="C es considerado un lenguaje de medio nivel: permite manipulación de hardware, pero también tiene abstracciones de alto nivel."
      />
      <FillInTheBlankExercise
        prompt="Completa: El primer programa en C suele imprimir ____ mundo."
        correctAnswer="Hola"
        levelId={levelId}
        explanation="El clásico primer programa en cualquier lenguaje suele mostrar un saludo en pantalla."
        afterExplanation="El famoso 'Hola mundo' es el primer paso para probar que tu entorno de programación funciona."
      />
      <OrderCodeExercise
        fragments={[
          '#include <stdio.h>',
          'int main() {',
          '  printf("Hola mundo!\\n");',
          '  return 0;',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{
          success: '¡Perfecto! Así se estructura un programa en C.',
          fail: 'Revisa el orden de las líneas.'
        }}
        levelId={levelId}
        explanation="Observa cómo se estructura un programa básico en C: incluye cabecera, función principal y salida."
        afterExplanation="El orden correcto asegura que el programa compile y funcione correctamente. ¡Buen trabajo!"
      />
      <MultipleChoiceExercise
        question="¿Cuál es la extensión habitual de los archivos fuente escritos en C?"
        options={['.c', '.h', '.cpp', '.java']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Los archivos fuente usan extensión .c.',
          '.h se usa para cabeceras.',
          '.cpp corresponde a C++.',
          '.java es para Java.'
        ]}
        levelId={levelId}
        explanation="Los archivos .c contienen la implementación de tus programas."
        afterExplanation="Para compilar un programa en C debes pasar el archivo .c al compilador, que genera código máquina ejecutable."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para convertir código C a un programa ejecutable necesitas un ___ como gcc o clang."
        correctAnswer="compilador"
        levelId={levelId}
        explanation="C es un lenguaje compilado, lo que significa que su código debe traducirse antes de ejecutarse."
        afterExplanation="gcc y clang son compiladores populares que transforman el código C en binarios que la computadora entiende."
      />
    </>;
  }
  else if (id === '2') {
    // Variables y Tipos
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cuál es el tipo de dato para números decimales en C?"
        options={['int', 'float', 'char', 'string']}
        correctIndex={1}
        feedbacks={[
          'int es para enteros.', '¡Correcto! float es para decimales.', 'char es para caracteres.', 'string no existe como tipo en C.'
        ]}
        levelId={levelId}
        explanation="En C, los números decimales se representan con el tipo float."
        afterExplanation="float permite almacenar números con parte decimal, a diferencia de int que solo almacena enteros."
      />
      <TrueFalseExercise
        question="¿char almacena un solo carácter?"
        correctAnswer={true}
        levelId={levelId}
        explanation="char se usa para caracteres individuales, no para cadenas."
        afterExplanation="char almacena un solo carácter, mientras que los arreglos de char se usan para cadenas."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para declarar una variable entera llamada edad, escribes: ___ edad;"
        correctAnswer="int"
        levelId={levelId}
        explanation="Recuerda la sintaxis: tipo seguido del nombre de la variable."
        afterExplanation="int es el tipo de dato para enteros en C."
      />
      <OrderCodeExercise
        fragments={[
          'float precio;',
          'precio = 9.99;',
          'printf("%f", precio);'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! Así se declara y usa un float.',
          fail: 'Revisa el orden.'
        }}
        levelId={levelId}
        explanation="Primero declara la variable, luego asígnale un valor y finalmente imprímela."
        afterExplanation="El orden correcto es importante para evitar errores de compilación."
      />
      <MultipleChoiceExercise
        question="¿Qué tipo usarías para almacenar un carácter individual?"
        options={['char', 'string', 'bool', 'double']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! char almacena un carácter.',
          'string no es un tipo nativo en C.',
          'bool requiere stdbool.h y representa valores lógicos.',
          'double es para números con más precisión.'
        ]}
        levelId={levelId}
        explanation="Cada tipo de dato en C tiene un tamaño y un uso particular."
        afterExplanation="Elegir el tipo correcto ahorra memoria y evita errores al manipular los datos."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para declarar un número grande con decimales usa el tipo ___."
        correctAnswer="double"
        levelId={levelId}
        explanation="double ofrece el doble de precisión que float."
        afterExplanation="Cuando necesitas más precisión en cálculos, double es la elección estándar."
      />
    </>;
  }
  else if (id === '3') {
  // Estructuras de Control
  exercises = <>
    <MultipleChoiceExercise
      question="¿Qué palabra clave se usa para repetir un bloque de código mientras se cumple una condición?"
      options={['while', 'if', 'switch', 'case']}
      correctIndex={0}
      feedbacks={["¡Correcto! while repite mientras la condición sea verdadera.", "if es para condiciones, no bucles.", "switch es para múltiples casos.", "case se usa dentro de switch."]}
      levelId={levelId}
      explanation="El bucle while permite ejecutar código repetidamente mientras la condición sea verdadera."
      afterExplanation="Es útil para ciclos indefinidos, como leer datos hasta que se acaben."
    />
    <TrueFalseExercise
      question="¿El bloque else puede usarse con switch?"
      correctAnswer={false}
      levelId={levelId}
      explanation="switch usa default, no else."
      afterExplanation="El bloque default en switch cumple una función similar a else."
    />
    <FillInTheBlankExercise
      prompt={'Completa: if (x > 0) { printf("positivo"); } else { printf("no positivo"); } ¿Qué imprime si x=0?'}
      correctAnswer="no positivo"
      levelId={levelId}
      explanation="Si x no es mayor que 0, se ejecuta el bloque else."
      afterExplanation="En este caso, x=0 no cumple la condición, así que imprime 'no positivo'."
    />
    <OrderCodeExercise
      fragments={["int x = 5;", "if (x > 0) {", "  printf(\"positivo\");", "} else {", "  printf(\"no positivo\");", "}"]}
      correctOrder={[0, 1, 2, 3, 4, 5]}
      feedback={{success: '¡Correcto! Así se usa if-else.', fail: 'Revisa el orden: declara, condición, imprime.'}}
      levelId={levelId}
      explanation="Primero declara la variable, luego evalúa la condición y finalmente imprime el resultado."
      afterExplanation="El orden correcto permite que el flujo condicional funcione como se espera."
    />
    <MultipleChoiceExercise
      question="¿Qué estructura elegirías para múltiples opciones basadas en un mismo valor?"
      options={['switch', 'if', 'while', 'goto']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! switch evalúa múltiples casos.',
        'if sirve, pero se vuelve repetitivo con muchas opciones.',
        'while es un bucle.',
        'goto rompe el flujo y no es recomendable.'
      ]}
      levelId={levelId}
      explanation="Elige la estructura de control que mejor se adapte al problema."
      afterExplanation="switch limpia el código cuando varias condiciones dependen del mismo valor."
    />
    <FillInTheBlankExercise
      prompt="Completa: En un bucle for, la parte que decide cuándo detenerse es la ___ de continuación."
      correctAnswer="condición"
      levelId={levelId}
      explanation="Los bucles se componen de inicialización, condición y actualización."
      afterExplanation="Si la condición nunca se vuelve falsa, el bucle se ejecutará infinitamente."
    />
  </>;
}
else if (id === '4') {
  // Funciones y Ámbito
  exercises = <>
    <MultipleChoiceExercise
      question="¿Qué palabra clave se usa para definir una función en C?"
      options={['void', 'function', 'def', 'main']}
      correctIndex={0}
      feedbacks={["¡Correcto! void puede usarse para funciones que no retornan valor.", "function no existe en C.", "def es de Python.", "main es la función principal, no una palabra clave."]}
      levelId={levelId}
      explanation="Las funciones pueden devolver un valor (int, float, etc.) o no devolver nada (void)."
      afterExplanation="void indica que la función no retorna ningún valor."
    />
    <TrueFalseExercise
      question="¿Una variable declarada dentro de una función es global?"
      correctAnswer={false}
      levelId={levelId}
      explanation="Las variables locales solo existen dentro de la función."
      afterExplanation="Fuera de la función, la variable deja de existir y no puede ser usada."
    />
    <FillInTheBlankExercise
      prompt={'Completa: int suma(int a, int b) { return a + b; } ¿Qué tipo de valor retorna la función?'}
      correctAnswer="int"
      levelId={levelId}
      explanation="El tipo de retorno de la función suma es int porque devuelve un entero."
      afterExplanation="El tipo de retorno debe coincidir con el valor que devuelve la función."
    />
    <OrderCodeExercise
      fragments={["int suma(int a, int b) {", "  return a + b;", "}", "printf(\"%d\", suma(2,3));"]}
      correctOrder={[0, 1, 2, 3]}
      feedback={{success: '¡Correcto! Así se define y usa una función.', fail: 'Revisa el orden: define, usa.'}}
      levelId={levelId}
      explanation="Primero se define la función, luego se llama y se imprime el resultado."
      afterExplanation="El orden correcto permite que la función esté disponible antes de usarla."
    />
    <MultipleChoiceExercise
      question="¿Cómo declaras el prototipo de una función llamada promedio que recibe dos floats?"
      options={['float promedio(float a, float b);', 'promedio float(float a, float b);', 'float promedio(a, b);', 'def promedio(float a, float b);']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! Así se declara la firma.',
        'No es sintaxis válida.',
        'Faltan los tipos de los parámetros.',
        'def no existe en C.'
      ]}
      levelId={levelId}
      explanation="Los prototipos permiten informar al compilador cómo se llama a una función antes de definirla."
      afterExplanation="Colocar prototipos en archivos .h ayuda a organizar programas modulares."
    />
    <FillInTheBlankExercise
      prompt="Completa: Una función debe finalizar con la palabra clave ___ si devuelve un valor."
      correctAnswer="return"
      levelId={levelId}
      explanation="return entrega el resultado al lugar desde donde se llamó a la función."
      afterExplanation="Si olvidas return en una función no void, el comportamiento es indefinido."
    />
  </>;
}
  else if (id === '5') {
    // Arreglos y Cadenas
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cómo se declara un arreglo de 10 enteros?"
        options={['int arr[10];', 'arr int[10];', 'int[10] arr;', 'array arr[10];']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! int arr[10];', 'No es sintaxis válida.', 'No es sintaxis válida.', 'No es sintaxis válida.'
        ]}
        levelId={levelId}
        explanation="En C, los arreglos permiten almacenar varios valores del mismo tipo en posiciones consecutivas de memoria."
        afterExplanation="La sintaxis tipo nombre[tamaño]; es la forma estándar de declarar arreglos en C."
      />
      <TrueFalseExercise
        question="¿Las cadenas en C terminan con el carácter nulo \\0?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las cadenas en C son arreglos de caracteres. ¿Cómo sabe el programa dónde termina la cadena?"
        afterExplanation="El carácter nulo '\\0' indica el final de una cadena en C, permitiendo funciones como printf saber dónde detenerse."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para acceder al tercer elemento de un arreglo llamado datos: datos[__];"
        correctAnswer="2"
        levelId={levelId}
        explanation="Recuerda que el tercer elemento tiene índice 2 porque se empieza a contar desde 0."
        afterExplanation="datos[2] accede al tercer elemento del arreglo datos."
      />
      <OrderCodeExercise
        fragments={[
          'char saludo[] = "Hola";',
          'printf("%s", saludo);'
        ]}
        correctOrder={[0, 1]}
        feedback={{
          success: '¡Correcto! Así se declara e imprime una cadena.',
          fail: 'Primero declara la cadena, luego imprímela.'
        }}
        levelId={levelId}
        explanation="Primero se declara la cadena y luego se imprime usando printf."
        afterExplanation="El orden correcto asegura que la cadena exista antes de imprimirla."
      />
      <MultipleChoiceExercise
        question="¿Cuál es el índice del último elemento en un arreglo de tamaño 5?"
        options={['4', '5', '0', 'Depende del contenido']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! El último índice siempre es tamaño-1.',
          '5 está fuera de rango.',
          '0 es el primer elemento.',
          'No depende del contenido.'
        ]}
        levelId={levelId}
        explanation="Recordar los índices evita errores de acceso fuera de rango."
        afterExplanation="Intentar acceder a arr[5] en un arreglo de 5 elementos produce comportamiento indefinido."
      />
      <FillInTheBlankExercise
        prompt="Completa: Una cadena literal como \'Hola\' incluye automáticamente el carácter ___ al final."
        correctAnswer="\\0"
        levelId={levelId}
        explanation="El carácter nulo marca el final de la cadena."
        afterExplanation="Sin el carácter nulo, las funciones que procesan cadenas no saben dónde detenerse."
      />
    </>;
  }
  else if (id === '6') {
    // Punteros Básicos
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué operador se usa para obtener la dirección de una variable?"
        options={['&', '*', '#', '@']}
        correctIndex={0}
        feedbacks={['¡Correcto! & obtiene la dirección.', '* es para desreferenciar.', '# no es un operador de C.', '@ no es un operador de C.']}
        levelId={levelId}
        explanation="Los punteros almacenan direcciones de memoria. El operador & permite obtener la dirección de una variable."
        afterExplanation="Usar & es fundamental para trabajar con punteros y manipular memoria en C."
      />
      <TrueFalseExercise
        question="¿Un puntero puede almacenar la dirección de cualquier tipo de variable?"
        correctAnswer={false}
        levelId={levelId}
        explanation="¿Crees que un puntero a int puede apuntar a un float? Considera los tipos."
        afterExplanation="Cada puntero debe ser del mismo tipo que la variable a la que apunta (int*, float*, etc.)."
      />
      <FillInTheBlankExercise
        prompt="Completa: int *p = &x; // p almacena la dirección de ___"
        correctAnswer="x"
        levelId={levelId}
        explanation="El operador & obtiene la dirección de x, que se asigna al puntero p."
        afterExplanation="p ahora almacena la dirección de x y puede acceder a su valor con *p."
      />
      <OrderCodeExercise
        fragments={['int x = 10;', 'int *p = &x;', 'printf("%d", *p);']}
        correctOrder={[0, 1, 2]}
        feedback={{success: '¡Correcto! Así se declara y usa un puntero.', fail: 'Revisa el orden: declara, apunta, usa.'}}
        levelId={levelId}
        explanation="Primero declara la variable, luego el puntero y finalmente accede al valor usando *p."
        afterExplanation="El orden correcto permite que el puntero apunte a una variable existente."
      />
      <MultipleChoiceExercise
        question="¿Qué operador se usa para acceder al valor apuntado por un puntero?"
        options={['*', '&', '->', '%']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! * desreferencia el puntero.',
          '& obtiene direcciones.',
          '-> se usa con structs y punteros.',
          '% es módulo.'
        ]}
        levelId={levelId}
        explanation="Desreferenciar permite leer o modificar el valor al que apunta un puntero."
        afterExplanation="*p accede al contenido de la dirección almacenada en p."
      />
      <TrueFalseExercise
        question="¿Puedes sumar un número a un puntero para moverlo en memoria?"
        correctAnswer={true}
        levelId={levelId}
        explanation="La aritmética de punteros permite recorrer arreglos y bloques de memoria."
        afterExplanation="Sumar 1 a un puntero avanza al siguiente elemento de su tipo."
      />
    </>;
  }
  else if (id === '7') {
    // Estructuras y Uniones
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para declarar una estructura en C?"
        options={['struct', 'object', 'class', 'record']}
        correctIndex={0}
        feedbacks={['¡Correcto! struct es la palabra clave.', 'object no existe en C.', 'class es de C++.', 'record no existe en C.']}
        levelId={levelId}
        explanation="Las estructuras permiten agrupar diferentes tipos de datos bajo un mismo nombre."
        afterExplanation="struct es esencial para organizar datos complejos en C."
      />
      <TrueFalseExercise
        question="¿Una unión puede almacenar varios valores a la vez?"
        correctAnswer={false}
        levelId={levelId}
        explanation="¿Sabes cómo funciona la memoria en una unión?"
        afterExplanation="En una unión, todos los miembros comparten la misma posición de memoria, por lo que solo uno puede almacenar un valor a la vez."
      />
      <FillInTheBlankExercise
        prompt="Completa: struct Persona { char nombre[20]; int ___; };"
        correctAnswer="edad"
        levelId={levelId}
        explanation="Puedes combinar diferentes tipos de datos en una misma estructura."
        afterExplanation="edad es un campo entero dentro de la struct Persona."
      />
      <OrderCodeExercise
        fragments={['struct Punto { int x; int y; };', 'struct Punto p;', 'p.x = 3;', 'p.y = 4;', 'printf("%d,%d", p.x, p.y);']}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{success: '¡Correcto! así se usa una struct.', fail: 'Primero declara la struct, luego la usas.'}}
        levelId={levelId}
        explanation="Primero se declara la estructura, luego se crea una variable y se asignan valores."
        afterExplanation="El orden correcto permite usar todos los campos de la estructura."
      />
    <MultipleChoiceExercise
      question="¿Qué necesitas para acceder a un miembro de una estructura por puntero?"
      options={['El operador ->', 'El operador .', 'El operador &', 'No es posible']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! -> desreferencia y accede en un solo paso.',
        '. se usa cuando tienes una instancia directa.',
        '& obtiene direcciones.',
        'Sí es posible usando ->.'
      ]}
      levelId={levelId}
      explanation="Las estructuras y punteros suelen usarse juntos para pasar datos a funciones."
      afterExplanation="p->x es equivalente a (*p).x cuando p es un puntero a struct."
    />
    <TrueFalseExercise
      question="¿Puedes inicializar una struct en C usando llaves al declararla?"
      correctAnswer={true}
      levelId={levelId}
      explanation="Las estructuras admiten inicialización compuesta."
      afterExplanation="Ejemplo: struct Punto p = { .x = 1, .y = 2 };"
    />
    </>;
  }
  else if (id === '8') {
    // Memoria Dinámica
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué función se usa para reservar memoria dinámica en C?"
        options={['malloc', 'alloc', 'new', 'create']}
        correctIndex={0}
        feedbacks={['¡Correcto! malloc reserva memoria.', 'alloc no existe en C.', 'new es de C++.', 'create no existe en C.']}
        levelId={levelId}
        explanation="La memoria dinámica permite crear estructuras cuyo tamaño se decide en tiempo de ejecución."
        afterExplanation="malloc reserva memoria en el heap, útil para arreglos o estructuras de tamaño variable."
      />
      <TrueFalseExercise
        question="¿Debes liberar la memoria reservada con malloc usando free?"
        correctAnswer={true}
        levelId={levelId}
        explanation="¿Qué pasa si no liberas la memoria reservada dinámicamente?"
        afterExplanation="No liberar memoria con free causa fugas de memoria, lo que puede ralentizar o bloquear el programa."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para reservar memoria para 10 enteros: int *arr = (int *)___(10 * sizeof(int));"
        correctAnswer="malloc"
        levelId={levelId}
        explanation="malloc es la función estándar para reservar memoria dinámica en C."
        afterExplanation="malloc devuelve un puntero void* que suele convertirse al tipo adecuado."
      />
      <OrderCodeExercise
        fragments={['int *p;', 'p = (int *)malloc(sizeof(int));', '*p = 5;', 'printf("%d", *p);', 'free(p);']}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{success: '¡Correcto! Así se reserva, usa y libera memoria dinámica.', fail: 'Revisa el orden: declara, reserva, usa, libera.'}}
        levelId={levelId}
        explanation="Primero declara el puntero, reserva memoria, usa el puntero y finalmente libera la memoria."
        afterExplanation="El orden correcto evita fugas de memoria y errores de acceso."
      />
      <MultipleChoiceExercise
        question="¿Qué función puedes usar para cambiar el tamaño de un bloque ya reservado?"
        options={['realloc', 'calloc', 'resize', 'renew']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! realloc ajusta el tamaño manteniendo los datos existentes.',
          'calloc reserva memoria inicializada en cero.',
          'resize no existe en C estándar.',
          'renew no es una función de C.'
        ]}
        levelId={levelId}
        explanation="realloc es útil cuando desconoces el tamaño final de un arreglo dinámico."
        afterExplanation="Si realloc falla devuelve NULL y mantiene intacto el bloque original."
      />
      <TrueFalseExercise
        question="¿calloc inicializa en cero la memoria que reserva?"
        correctAnswer={true}
        levelId={levelId}
        explanation="La diferencia entre malloc y calloc radica en la inicialización."
        afterExplanation="calloc es ideal para asegurarte de que la memoria comience con valores predecibles."
      />
    </>;
  }
  else if (id === '9') {
    // Archivos en C
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué función se usa para abrir un archivo en C?"
        options={['fopen', 'open', 'file_open', 'startfile']}
        correctIndex={0}
        feedbacks={['¡Correcto! fopen abre archivos.', 'open no es estándar en C.', 'file_open no existe.', 'startfile no existe en C.']}
        levelId={levelId}
        explanation="El manejo de archivos permite leer y escribir datos en disco."
        afterExplanation="fopen abre archivos para lectura o escritura, devolviendo un puntero FILE*."
      />
      <TrueFalseExercise
        question="¿fclose se usa para cerrar archivos?"
        correctAnswer={true}
        levelId={levelId}
        explanation="¿Por qué es importante cerrar los archivos después de usarlos?"
        afterExplanation="Cerrar archivos con fclose libera recursos y evita errores de acceso a archivos."
      />
      <FillInTheBlankExercise
        prompt={'Completa: Para leer un archivo: FILE *f = fopen("datos.txt", ___);'}
        correctAnswer="r"
        levelId={levelId}
        explanation="'r' es el modo de apertura para solo lectura."
        afterExplanation="Puedes usar 'w' para escribir y 'a' para agregar."
      />
      <OrderCodeExercise
        fragments={['FILE *f = fopen("datos.txt", "r");', 'char linea[100];', 'fgets(linea, 100, f);', 'printf("%s", linea);', 'fclose(f);']}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{success: '¡Correcto! así se abre, lee y cierra un archivo.', fail: 'Revisa el orden: abre, lee, cierra.'}}
        levelId={levelId}
        explanation="Primero abre el archivo, luego lee una línea, la imprime y finalmente cierra el archivo."
        afterExplanation="El orden correcto evita errores y pérdidas de datos."
      />
      <MultipleChoiceExercise
        question="¿Qué modo debes usar con fopen para agregar contenido al final de un archivo existente?"
        options={['a', 'w', 'r', 'rw']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! a agrega al final sin borrar el contenido previo.',
          'w sobrescribe el archivo.',
          'r solo lectura.',
          'rw no es un modo válido.'
        ]}
        levelId={levelId}
        explanation="Los modos de apertura determinan cómo interactúas con los archivos."
        afterExplanation="Elige el modo adecuado para evitar borrar información por accidente."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para escribir en un archivo usa fprintf(___, \'Hola\');"
        correctAnswer="f"
        levelId={levelId}
        explanation="fprintf recibe el puntero FILE* como primer argumento."
        afterExplanation="Esto permite formatear cadenas igual que printf pero enviándolas al archivo."
      />
    </>;
  }
  else if (id === '10') {
    // Preprocesador y Macros 
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué símbolo inicia una directiva del preprocesador en C?"
        options={['#', '$', '@', '%']}
        correctIndex={0}
        feedbacks={['¡Correcto! # inicia las directivas.', '$ no es válido.', '@ no es válido.', '% no es válido.']}
        levelId={levelId}
        explanation="El preprocesador ejecuta instrucciones antes de compilar el código. Todas empiezan con #."
        afterExplanation="Las directivas como #include y #define son fundamentales para modularidad y constantes."
      />
      <TrueFalseExercise
        question="¿#define sirve para definir macros en C?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las macros permiten definir constantes o fragmentos de código reutilizables."
        afterExplanation="Usar #define ayuda a evitar repeticiones y facilita cambios globales en el código."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para incluir la librería estándar de entrada y salida escribe #include <stdio.__>"
        correctAnswer="h"
        levelId={levelId}
        explanation="Las directivas de inclusión añaden cabeceras necesarias antes de compilar."
        afterExplanation="stdio.h declara funciones como printf y scanf, fundamentales en C."
      />
      <OrderCodeExercise
        fragments={[
          '#define PI 3.1416',
          '#include <stdio.h>',
          'int main() {',
          '  printf("%f", PI);',
          '  return 0;',
          '}'
        ]}
        correctOrder={[1, 0, 2, 3, 4, 5]}
        feedback={{
          success: '¡Perfecto! Primero se incluyen y definen macros, luego se usa en main.',
          fail: 'Recuerda: incluye cabeceras, define macros y después implementa main.'
        }}
        levelId={levelId}
        explanation="Incluye cabeceras antes de definir funciones o usar macros dentro de main."
        afterExplanation="Ordenar bien las directivas y definiciones evita errores de compilación y mantiene claro el archivo."
      />
      <TrueFalseExercise
        question="¿Puedes definir macros que acepten parámetros en C?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las macros pueden comportarse como funciones simples."
        afterExplanation="#define CUADRADO(x) ((x) * (x)) es un ejemplo clásico de macro con parámetro."
      />
    </>;
  }
  else if (id === '11') {
    // Programación Modular
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cómo divides tu código en varios archivos en C?"
        options={['Usando archivos .h y .c', 'Solo con funciones', 'Con clases', 'No se puede']}
        correctIndex={0}
        feedbacks={['¡Correcto! .h y .c permiten modularidad.', 'Solo funciones no es modularidad.', 'No hay clases en C.', 'Sí se puede modularizar.']}
        levelId={levelId}
        explanation="Dividir el código en archivos .h y .c mejora la organización y el mantenimiento."
        afterExplanation="La modularidad permite reutilizar código y trabajar en equipo de forma eficiente."
      />
      <TrueFalseExercise
        question="¿Puedes tener varias funciones main en un mismo programa en C?"
        correctAnswer={false}
        levelId={levelId}
        explanation="El punto de entrada de un programa en C es la función main."
        afterExplanation="Solo puede haber una función main por programa, de lo contrario habrá error de compilación."
      />
      <FillInTheBlankExercise
        prompt={'Completa: El archivo de cabecera suele contener las ___ de las funciones.'}
        correctAnswer="declaraciones"
        levelId={levelId}
        explanation="Las funciones se declaran en .h y se definen en .c."
        afterExplanation="Las declaraciones permiten que otros archivos conozcan las firmas sin ver la implementación."
      />
      <OrderCodeExercise
        fragments={[
          '// archivo calculadora.h',
          'int sumar(int a, int b);',
          '// archivo calculadora.c',
          '#include "calculadora.h"',
          'int sumar(int a, int b) { return a + b; }'
        ]}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{
          success: '¡Correcto! Declaras en el .h, incluyes y luego defines en el .c.',
          fail: 'Primero declara las funciones en la cabecera y luego define en el archivo de implementación.'
        }}
        levelId={levelId}
        explanation="La separación en archivos permite compilar por separado y reutilizar módulos."
        afterExplanation="Mantener las declaraciones en un .h facilita importar el módulo en otros archivos."
      />
      <TrueFalseExercise
        question="¿Las cabeceras suelen usar guardas (#ifndef/#define) para evitar inclusiones múltiples?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las guardas protegen contra redefiniciones."
        afterExplanation="También puedes usar #pragma once en muchos compiladores para simplificar esta tarea."
      />
    </>;
  }
  else if (id === '12') {
    // Buenas Prácticas y Depuración
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué herramienta se usa comúnmente para depurar programas en C?"
        options={['gdb', 'npm', 'pip', 'node']}
        correctIndex={0}
        feedbacks={['¡Correcto! gdb es un depurador.', 'npm es de JavaScript.', 'pip es de Python.', 'node es de JavaScript.']}
        levelId={levelId}
        explanation="Depurar significa encontrar y corregir errores en el código."
        afterExplanation="Herramientas como gdb permiten ejecutar el programa paso a paso y analizar variables."
      />
      <TrueFalseExercise
        question="¿Es recomendable comentar el código?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Los comentarios ayudan a entender el propósito y funcionamiento del código."
        afterExplanation="Comentar el código facilita el mantenimiento y el trabajo en equipo."
      />
      <FillInTheBlankExercise
        prompt="Completa: Una buena práctica es dar nombres de variables ___ y descriptivos."
        correctAnswer="claros"
        levelId={levelId}
        explanation="Los nombres claros facilitan comprender el propósito de la variable."
        afterExplanation="Evita nombres genéricos como x1; usa nombres que reflejen su contenido o rol."
      />
      <OrderCodeExercise
        fragments={[
          'int suma(int a, int b) {',
          '  return a + b;',
          '}',
          'int main() {',
          '  int resultado = suma(2, 3);',
          '  printf("%d", resultado);',
          '  return 0;',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3, 4, 5, 6, 7]}
        feedback={{
          success: '¡Correcto! Funciones pequeñas, nombres claros y main limpio: buenas prácticas en acción.',
          fail: 'Revisa el orden para mantener código modular y fácil de depurar.'
        }}
        levelId={levelId}
        explanation="Dividir el código en funciones y usar nombres descriptivos facilita la depuración."
        afterExplanation="Un main breve y limpio hace más fácil encontrar errores y entender el flujo."
      />
      <FillInTheBlankExercise
        prompt="Completa: Un paso básico de depuración es usar mensajes con ___ para inspeccionar valores."
        correctAnswer="printf"
        levelId={levelId}
        explanation="Añadir impresiones controladas ayuda a seguir el flujo del programa."
        afterExplanation="Aunque existen depuradores avanzados, printf sigue siendo una herramienta rápida para encontrar errores."
      />
    </>;
  }
  else if (id === '13') {
    // Constantes
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cómo defines una constante en C?"
        options={['const int x = 5;', '#define X 5', 'let x = 5;', 'static x = 5;']}
        correctIndex={1}
        feedbacks={[
          'const existe en C99+, pero la forma clásica es #define.', '¡Correcto! #define X 5 define una constante.', 'let es de JavaScript.', 'static no define una constante.'
        ]}
        levelId={levelId}
        explanation="Las constantes permiten asignar valores fijos que no cambian durante la ejecución."
        afterExplanation="#define es la forma tradicional de definir constantes en C, útil para valores globales."
      />
      <TrueFalseExercise
        question="¿Las constantes pueden cambiar su valor en tiempo de ejecución?"
        correctAnswer={false}
        levelId={levelId}
        explanation="Una constante, por definición, no puede ser modificada después de su declaración."
        afterExplanation="Intentar cambiar el valor de una constante generará un error o comportamiento inesperado."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para definir una constante PI con valor 3.14: #define ___ 3.14"
        correctAnswer="PI"
        levelId={levelId}
        explanation="Las constantes suelen escribirse en mayúsculas para diferenciarlas de las variables."
        afterExplanation="PI es un ejemplo clásico de constante matemática en programación."
      />
      <OrderCodeExercise
        fragments={[
          '#define MAX 100',
          'printf("%d", MAX);'
        ]}
        correctOrder={[0, 1]}
        feedback={{
          success: '¡Correcto! Así se define y usa una constante.',
          fail: 'Primero define la constante, luego úsala.'
        }}
        levelId={levelId}
        explanation="Primero se define la constante y luego se puede usar en cualquier parte del código."
        afterExplanation="El uso de constantes mejora la legibilidad y facilita cambios futuros."
      />
      <TrueFalseExercise
        question="¿Puedes usar const junto con tipos de variables para crear constantes en C?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Además de #define, const restringe la modificación de variables."
        afterExplanation="Por ejemplo, const int limite = 10; impide reasignar limite en tiempo de ejecución."
      />
    </>;
  }
  else if (id === '14') {
    // Operadores
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cuál es el operador de módulo en C?"
        options={['%', '/', '*', '^']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! % es el operador de módulo.', '/ es división.', '* es multiplicación.', '^ no es operador de potencia en C.'
        ]}
        levelId={levelId}
        explanation="Los operadores permiten realizar operaciones matemáticas y lógicas en C."
        afterExplanation="El operador % devuelve el residuo de una división entre enteros."
      />
      <TrueFalseExercise
        question="¿El operador == compara igualdad entre dos valores?"
        correctAnswer={true}
        levelId={levelId}
        explanation="== se usa para comparar si dos valores son iguales."
        afterExplanation="No confundir = (asignación) con == (comparación de igualdad)."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para incrementar una variable x en 1 puedes usar: x__"
        correctAnswer="++"
        levelId={levelId}
        explanation="El operador ++ suma uno al valor actual de la variable."
        afterExplanation="x++ es una forma abreviada de x = x + 1."
      />
      <OrderCodeExercise
        fragments={[
          'int a = 10;',
          'int b = 3;',
          'int r = a % b;',
          'printf("%d", r);'
        ]}
        correctOrder={[0, 1, 2, 3]}
        feedback={{
          success: '¡Correcto! Así se usa el operador módulo.',
          fail: 'Revisa el orden: declara, calcula y muestra.'
        }}
        levelId={levelId}
        explanation="Primero declara las variables, luego realiza la operación y finalmente muestra el resultado."
        afterExplanation="El orden correcto asegura que el cálculo sea válido y el resultado esperado."
      />
      <MultipleChoiceExercise
        question="¿Cuál es el operador lógico que representa la conjunción (AND) en C?"
        options={['&&', '||', '!', '&']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! && evalúa a verdadero solo si ambos operandos lo son.',
          '|| es OR lógico.',
          '! es negación.',
          '& es AND bit a bit.'
        ]}
        levelId={levelId}
        explanation="Los operadores lógicos permiten combinar condiciones en estructuras de control."
        afterExplanation="Distinguir entre operadores lógicos y bit a bit es clave para evitar errores al evaluar condiciones."
      />
    </>;
  }
  else if (id === '15') {
    // Condicionales
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para una condición en C?"
        options={['if', 'when', 'switch', 'case']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! if es para condiciones.', 'when no existe en C.', 'switch es para múltiples casos.', 'case se usa dentro de switch.'
        ]}
        levelId={levelId}
        explanation="Las estructuras condicionales permiten ejecutar código solo si se cumple una condición."
        afterExplanation="if es la base de la toma de decisiones en C."
      />
      <TrueFalseExercise
        question="¿El bloque else es obligatorio después de un if?"
        correctAnswer={false}
        levelId={levelId}
        explanation="else es opcional y solo se ejecuta si la condición del if es falsa."
        afterExplanation="Puedes usar if sin else si solo te interesa una condición."
      />
      <FillInTheBlankExercise
        prompt={'Completa: if (x > 0) { printf("positivo"); } else { printf("no positivo"); } ¿Qué imprime si x=0?'}
        correctAnswer="no positivo"
        levelId={levelId}
        explanation="Analiza la condición: si x no es mayor que 0, se ejecuta el bloque else."
        afterExplanation="En este caso, x=0 no cumple la condición, así que imprime 'no positivo'."
      />
      <OrderCodeExercise
        fragments={[
          'int x = 5;',
          'if (x > 0) {',
          '  printf("positivo");',
          '} else {',
          '  printf("no positivo");',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3, 4, 5]}
        feedback={{
          success: '¡Correcto! Así se usa if-else.',
          fail: 'Revisa el orden: declara, condición, imprime.'
        }}
        levelId={levelId}
        explanation="Primero declara la variable, luego evalúa la condición y finalmente imprime el resultado."
        afterExplanation="El orden correcto permite que el flujo condicional funcione como se espera."
      />
      <MultipleChoiceExercise
        question="¿Qué palabra clave añade una verificación extra después de un if y un else if?"
        options={['else', 'switch', 'case', 'default']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! else cubre el caso cuando ninguna condición previa se cumple.',
          'switch es otra estructura.',
          'case se usa dentro de switch.',
          'default es para switch.'
        ]}
        levelId={levelId}
        explanation="Combinar if, else if y else cubre todas las posibilidades de decisión."
        afterExplanation="El bloque else es opcional, pero asegura un camino cuando todo lo demás falla."
      />
      <TrueFalseExercise
        question="¿Puedes anidar estructuras if dentro de otras if?"
        correctAnswer={true}
        levelId={levelId}
        explanation="A veces necesitas tomar decisiones dentro de otras decisiones."
        afterExplanation="Procura mantener la indentación clara para evitar confusiones en if anidados."
      />
    </>;
  }
  else if (id === '16') {
    // Bucles
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué bucle se usa para repetir un bloque un número conocido de veces?"
        options={['for', 'while', 'do-while', 'repeat']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! for es para repeticiones conocidas.', 'while es para condiciones.', 'do-while es para al menos una vez.', 'repeat no existe en C.'
        ]}
        levelId={levelId}
        explanation="El bucle for es ideal cuando sabes cuántas veces quieres repetir una acción."
        afterExplanation="for permite controlar el inicio, condición y avance del ciclo en una sola línea."
      />
      <TrueFalseExercise
        question="¿El bucle while puede no ejecutarse nunca?"
        correctAnswer={true}
        levelId={levelId}
        explanation="El bucle while depende de la condición inicial. Si es falsa, no entra al ciclo."
        afterExplanation="Si la condición es falsa desde el principio, el ciclo while no se ejecuta ninguna vez."
      />
      <FillInTheBlankExercise
        prompt={'Completa: for(int i=0; i<3; i++) { printf("%d", i); } ¿Cuál es el primer valor que imprime?'}
        correctAnswer="0"
        levelId={levelId}
        explanation="Recuerda que los arreglos y los bucles en C suelen empezar en 0."
        afterExplanation="El primer valor de i es 0, por eso es el primer número que se imprime."
      />
      <OrderCodeExercise
        fragments={[
          'for(int i=0; i<3; i++) {',
          '  printf("%d ", i);',
          '}'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! Así se usa un bucle for.',
          fail: 'Revisa el orden: for, imprime, cierra.'
        }}
        levelId={levelId}
        explanation="Primero se declara el bucle, luego se imprime y finalmente se cierra el ciclo."
        afterExplanation="El orden correcto asegura que el ciclo funcione y se imprima lo esperado."
      />
      <MultipleChoiceExercise
        question="¿Qué bucle garantiza ejecutar el cuerpo al menos una vez?"
        options={['do-while', 'for', 'while', 'foreach']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! do-while evalúa la condición al final.',
          'for evalúa al inicio.',
          'while evalúa al inicio.',
          'foreach no existe en C.'
        ]}
        levelId={levelId}
        explanation="Elegir el bucle adecuado simplifica el código."
        afterExplanation="do { ... } while(condición); ejecuta primero y comprueba después."
      />
      <FillInTheBlankExercise
        prompt="Completa: Un bucle infinito típico en C se escribe como while(___) { /* ... */ }"
        correctAnswer="1"
        levelId={levelId}
        explanation="Una condición siempre verdadera mantiene el ciclo activo."
        afterExplanation="Controlar la salida de un bucle infinito requiere break u otras condiciones internas."
      />
    </>;
  }
  else if (id === '17') {
    // Arreglos
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cómo se declara un arreglo de 5 enteros?"
        options={['int arr[5];', 'arr int[5];', 'int[5] arr;', 'array arr[5];']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! int arr[5]; declara un arreglo de 5 enteros.', 'No es sintaxis válida.', 'No es sintaxis válida.', 'No es sintaxis válida.'
        ]}
        levelId={levelId}
        explanation="Los arreglos almacenan varios valores del mismo tipo en posiciones consecutivas."
        afterExplanation="La sintaxis correcta es tipo nombre[tamaño]; por ejemplo: int arr[5];"
      />
      <TrueFalseExercise
        question="¿El índice de los arreglos en C comienza en 1?"
        correctAnswer={false}
        levelId={levelId}
        explanation="En C, los índices de los arreglos siempre empiezan en 0."
        afterExplanation="El primer elemento de un arreglo se accede con índice 0, no 1."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para declarar un arreglo de caracteres de tamaño 10: char arr[__];"
        correctAnswer="10"
        levelId={levelId}
        explanation="El tamaño del arreglo debe ser especificado entre corchetes al declararlo."
        afterExplanation="char arr[10]; declara un arreglo de 10 caracteres."
      />
      <OrderCodeExercise
        fragments={[
          'int nums[3] = {1,2,3};',
          'printf("%d", nums[1]);'
        ]}
        correctOrder={[0, 1]}
        feedback={{
          success: '¡Correcto! Así se declara e imprime un arreglo.',
          fail: 'Primero declara el arreglo, luego imprímelo.'
        }}
        levelId={levelId}
        explanation="Primero se declara el arreglo y luego se accede a sus elementos para imprimirlos."
        afterExplanation="El orden correcto permite que el programa compile y muestre el valor esperado."
      />
      <MultipleChoiceExercise
        question="¿Qué función estándar copia contenidos entre arreglos de memoria?"
        options={['memcpy', 'copy', 'array_copy', 'memswap']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! memcpy copia bytes entre direcciones.',
          'copy no existe en la biblioteca estándar de C.',
          'array_copy no es estándar.',
          'memswap no es estándar.'
        ]}
        levelId={levelId}
        explanation="Manipular arreglos a bajo nivel requiere funciones de la biblioteca estándar."
        afterExplanation="Recuerda asegurar que el destino tenga espacio suficiente antes de llamar a memcpy."
      />
      <TrueFalseExercise
        question="¿Puedes inicializar un arreglo al declararlo usando llaves?"
        correctAnswer={true}
        levelId={levelId}
        explanation="La inicialización compuesta es válida en C."
        afterExplanation="Ejemplo: int notas[3] = {10, 8, 9};"
      />
    </>;
  }
  else if (id === '18') {
    // Strings
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cómo se declara una cadena de caracteres en C?"
        options={['char nombre[10];', 'string nombre;', 'char nombre;', 'cadena nombre[10];']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! char nombre[10]; declara una cadena.', 'string no existe en C.', 'char nombre; es solo un carácter.', 'cadena no existe en C.'
        ]}
        levelId={levelId}
        explanation="En C, las cadenas son arreglos de caracteres terminados en '\0'."
        afterExplanation="char nombre[10]; reserva espacio para 10 caracteres y el carácter nulo."
      />
      <TrueFalseExercise
        question="¿Las cadenas en C terminan con el carácter nulo \0?"
        correctAnswer={true}
        levelId={levelId}
        explanation="El carácter nulo '\0' indica el final de la cadena para funciones como printf."
        afterExplanation="Sin el carácter nulo, las funciones no sabrían dónde termina la cadena."
      />
      <FillInTheBlankExercise
        prompt={'Completa: Para imprimir una cadena llamada texto: printf("%s", ____);'}
        correctAnswer="texto"
        levelId={levelId}
        explanation="%s es el especificador de formato para cadenas en printf."
        afterExplanation="Coloca el nombre de la variable de tipo cadena en el lugar de ____ para imprimirla."
      />
      <OrderCodeExercise
        fragments={[
          'char saludo[] = "Hola";',
          'printf("%s", saludo);'
        ]}
        correctOrder={[0, 1]}
        feedback={{
          success: '¡Correcto! Así se declara e imprime una cadena.',
          fail: 'Primero declara la cadena, luego imprímela.'
        }}
        levelId={levelId}
        explanation="Primero se declara la cadena y luego se imprime usando printf."
        afterExplanation="El orden correcto asegura que la cadena exista antes de imprimirla."
      />
      <MultipleChoiceExercise
        question="¿Qué función estándar se usa para obtener la longitud de una cadena?"
        options={['strlen', 'length', 'size', 'charcount']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! strlen devuelve la cantidad de caracteres antes del \\0.',
          'length no existe en C estándar.',
          'size no es la función adecuada.',
          'charcount no existe.'
        ]}
        levelId={levelId}
        explanation="La biblioteca string.h ofrece utilidades para trabajar con cadenas."
        afterExplanation="strlen no cuenta el carácter nulo final."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para copiar una cadena a otra usa strcpy(destino, ___);"
        correctAnswer="origen"
        levelId={levelId}
        explanation="strcpy copia hasta encontrar el carácter nulo."
        afterExplanation="Asegúrate de que el arreglo destino tenga espacio suficiente para la cadena y el \\0."
      />
    </>;
  }
  else if (id === '19') {
    // Punteros
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué operador se usa para obtener la dirección de una variable en C?"
        options={['&', '*', '#', '@']}
        correctIndex={0}
        feedbacks={['¡Correcto! & obtiene la dirección.', '* se usa para desreferenciar.', '# no es un operador de C.', '@ no es un operador de C.']}
        levelId={levelId}
        explanation="El operador & permite obtener la dirección de una variable, esencial para punteros."
        afterExplanation="Sin &, no podrías asignar la dirección de una variable a un puntero."
      />
      <TrueFalseExercise
        question="¿Un puntero puede almacenar la dirección de cualquier tipo de variable?"
        correctAnswer={false}
        levelId={levelId}
        explanation="Cada puntero debe ser del mismo tipo que la variable a la que apunta."
        afterExplanation="Un int* solo puede apuntar a variables de tipo int, por ejemplo."
      />
      <FillInTheBlankExercise
        prompt={'Completa: int *p; p = &x; // p apunta a la dirección de ___'}
        correctAnswer="x"
        levelId={levelId}
        explanation="El operador & obtiene la dirección de x, que se asigna al puntero p."
        afterExplanation="p ahora almacena la dirección de x y puede acceder a su valor con *p."
      />
      <OrderCodeExercise
        fragments={[
          'int x = 10;',
          'int *p = &x;',
          'printf("%d", *p);'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! Así se declara y usa un puntero.',
          fail: 'Revisa el orden: declara, apunta, usa.'
        }}
        levelId={levelId}
        explanation="Primero declara la variable, luego el puntero y finalmente accede al valor usando *p."
        afterExplanation="El orden correcto permite que el puntero apunte a una variable existente."
      />
      <MultipleChoiceExercise
        question="¿Qué sucede si desreferencias un puntero no inicializado?"
        options={['Provoca comportamiento indefinido', 'Devuelve 0', 'El compilador lo inicializa', 'Lanza una excepción controlada']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Puede causar fallos graves.',
          'No hay garantía de que sea 0.',
          'El compilador no lo inicializa automáticamente.',
          'C no lanza excepciones nativas.'
        ]}
        levelId={levelId}
        explanation="Siempre inicializa los punteros antes de usarlos."
        afterExplanation="Puedes inicializar a NULL para indicar que aún no apuntan a una dirección válida."
      />
      <TrueFalseExercise
        question="¿Puedes tener punteros a punteros en C?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Un puntero puede almacenar la dirección de otro puntero."
        afterExplanation="Esto se usa, por ejemplo, para modificar punteros desde funciones o manejar matrices dinámicas."
      />
    </>;
  }
  else if (id === '20') {
    // Funciones
    exercises = <>
      <MultipleChoiceExercise
        question="¿Cuál es la palabra clave para definir una función en C?"
        options={['function', 'def', 'void', 'int']}
        correctIndex={2}
        feedbacks={['No existe function en C.', 'def es de Python.', '¡Correcto! void puede usarse para funciones que no retornan valor.', 'int es un tipo de retorno, no una palabra clave.']}
        levelId={levelId}
        explanation="Las funciones pueden devolver un valor (int, float, etc.) o no devolver nada (void)."
        afterExplanation="void indica que la función no retorna ningún valor."
      />
      <TrueFalseExercise
        question="¿Una función puede retornar más de un valor en C?"
        correctAnswer={false}
        levelId={levelId}
        explanation="En C, una función solo puede retornar un valor directamente."
        afterExplanation="Para devolver varios valores, se usan punteros o estructuras."
      />
      <FillInTheBlankExercise
        prompt={'Completa: ___ suma(int a, int b) { return a + b; }'}
        correctAnswer="int"
        levelId={levelId}
        explanation="El tipo de retorno de la función suma es int porque devuelve un entero."
        afterExplanation="El tipo de retorno debe coincidir con el valor que devuelve la función."
      />
      <OrderCodeExercise
        fragments={[
          'int suma(int a, int b) {',
          '  return a + b;',
          '}',
          'printf("%d", suma(2,3));'
        ]}
        correctOrder={[0, 1, 2, 3]}
        feedback={{
          success: '¡Correcto! Así se define y usa una función.',
          fail: 'Revisa el orden: define, usa.'
        }}
        levelId={levelId}
        explanation="Primero se define la función, luego se llama y se imprime el resultado."
        afterExplanation="El orden correcto permite que la función esté disponible antes de usarla."
      />
      <MultipleChoiceExercise
        question="¿Cómo se llama a una función llamada mostrar que no recibe parámetros?"
        options={['mostrar();', 'mostrar;', 'llamar mostrar;', 'mostrar[];']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Debes usar paréntesis incluso sin parámetros.',
          'Faltan los paréntesis.',
          'No es sintaxis válida.',
          'Los corchetes no se usan para llamar funciones.'
        ]}
        levelId={levelId}
        explanation="Las llamadas a funciones siempre incluyen paréntesis."
        afterExplanation="Si una función no recibe parámetros, los paréntesis van vacíos."
      />
      <FillInTheBlankExercise
        prompt="Completa: Una función que no devuelve valor se declara con el tipo ___."
        correctAnswer="void"
        levelId={levelId}
        explanation="void indica ausencia de valor de retorno."
        afterExplanation="Usa void cuando tu función solo realiza acciones y no necesita devolver datos."
      />
    </>;
  }
  else if (id === '21') {
    // Entrada y Salida
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué función se usa para leer datos desde el teclado en C?"
        options={['scanf', 'input', 'read', 'gets']}
        correctIndex={0}
        feedbacks={['¡Correcto! scanf es la función estándar.', 'input es de Python.', 'read no es estándar en C.', 'gets está obsoleta y no se recomienda.']}
        levelId={levelId}
        explanation="scanf permite leer datos desde el teclado y almacenarlos en variables."
        afterExplanation="scanf requiere especificar el tipo de dato a leer, por ejemplo %d para enteros."
      />
      <TrueFalseExercise
        question="¿printf puede mostrar valores de diferentes tipos de datos?"
        correctAnswer={true}
        levelId={levelId}
        explanation="printf es una función versátil que permite mostrar enteros, flotantes, cadenas, etc."
        afterExplanation="Usa especificadores como %d, %f, %s para mostrar diferentes tipos de datos."
      />
      <FillInTheBlankExercise
        prompt={'Completa: printf("El valor es: %d", ___);'}
        correctAnswer="x"
        levelId={levelId}
        explanation="%d es el especificador para enteros. Coloca la variable que quieres mostrar."
        afterExplanation="printf imprime el texto y el valor de la variable x."
      />
      <OrderCodeExercise
        fragments={[
          'int edad;',
          'scanf("%d", &edad);',
          'printf("%d", edad);'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! Así se lee y muestra un valor.',
          fail: 'Revisa el orden: declara, lee, muestra.'
        }}
        levelId={levelId}
        explanation="Primero se declara la variable, luego se lee el valor y finalmente se imprime."
        afterExplanation="El orden correcto asegura que la variable tenga un valor antes de mostrarlo."
      />
      <MultipleChoiceExercise
        question="¿Qué especificador usas en printf para mostrar un número flotante?"
        options={['%f', '%d', '%s', '%c']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! %f imprime flotantes.',
          '%d es para enteros.',
          '%s es para cadenas.',
          '%c imprime caracteres.'
        ]}
        levelId={levelId}
        explanation="Elegir el especificador correcto evita resultados inesperados."
        afterExplanation="Recuerda combinar el especificador con el tipo adecuado."
      />
      <FillInTheBlankExercise
        prompt="Completa: Para leer una cadena sin espacios con scanf usa \'%s\' y pasa la ___ del arreglo."
        correctAnswer="dirección"
        levelId={levelId}
        explanation="scanf necesita saber dónde almacenar el texto."
        afterExplanation="Generalmente pasas el nombre del arreglo, que ya representa la dirección inicial."
      />
    </>;
  }
  else if (id === '22') {
    // Alcance de las variables
    exercises = <>
      <MultipleChoiceExercise
        question="¿Dónde es accesible una variable declarada dentro de una función?"
        options={['En todo el programa', 'Solo en esa función', 'En todos los archivos', 'En el sistema operativo']}
        correctIndex={1}
        feedbacks={['No, solo en la función.', '¡Correcto! Solo en esa función.', 'No, no es global.', 'No, no es accesible fuera del programa.']}
        levelId={levelId}
        explanation="El alcance local significa que la variable solo existe dentro de la función donde se declara."
        afterExplanation="Fuera de la función, la variable deja de existir y no puede ser usada."
      />
      <TrueFalseExercise
        question="¿Una variable global puede ser accedida desde cualquier función?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las variables globales se declaran fuera de cualquier función y son accesibles en todo el archivo."
        afterExplanation="Cuidado: el uso excesivo de variables globales puede dificultar el mantenimiento del código."
      />
      <FillInTheBlankExercise
        prompt={'Completa: Una variable declarada dentro de una función tiene ___ local.'}
        correctAnswer="alcance"
        levelId={levelId}
        explanation="El término 'alcance' se refiere a la visibilidad de una variable en el código."
        afterExplanation="Una variable local solo es visible dentro de la función donde se declara."
      />
      <OrderCodeExercise
        fragments={[
          'int global = 5;',
          'void f() {',
          '  printf("%d", global);',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3]}
        feedback={{
          success: '¡Correcto! así se usa una variable global.',
          fail: 'Revisa el orden: declara global, usa en función.'
        }}
        levelId={levelId}
        explanation="Primero se declara la variable global, luego se usa dentro de una función."
        afterExplanation="El orden correcto permite que la función acceda a la variable global."
      />
      <MultipleChoiceExercise
        question="¿Qué palabra clave limita el alcance de una variable global a un archivo?"
        options={['static', 'extern', 'register', 'auto']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! static restringe la visibilidad al archivo actual.',
          'extern expone la variable a otros archivos.',
          'register sugiere almacenamiento rápido.',
          'auto es el almacenamiento automático por defecto.'
        ]}
        levelId={levelId}
        explanation="Controlar el alcance evita colisiones de nombres."
        afterExplanation="Usar static en variables globales crea un ámbito de archivo."
      />
      <TrueFalseExercise
        question="¿Una variable declarada dentro de un bloque { } solo es visible dentro de ese bloque?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Los bloques crean ámbitos anidados."
        afterExplanation="Esto se usa en bucles y condicionales para mantener variables temporales."
      />
    </>;
  }
  else if (id === '23') {
    // Variables estáticas
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para declarar una variable estática en C?"
        options={['static', 'const', 'register', 'extern']}
        correctIndex={0}
        feedbacks={['¡Correcto! static es la palabra clave.', 'const es para constantes.', 'register es para sugerir almacenamiento rápido.', 'extern es para variables externas.']}
        levelId={levelId}
        explanation="static permite que una variable conserve su valor entre llamadas a la función."
        afterExplanation="Las variables estáticas se inicializan solo una vez y mantienen su valor."
      />
      <TrueFalseExercise
        question="¿Una variable estática dentro de una función conserva su valor entre llamadas?"
        correctAnswer={true}
        levelId={levelId}
        explanation="A diferencia de las variables locales normales, las estáticas no se reinicializan cada vez."
        afterExplanation="Esto es útil para contar llamadas o mantener estados entre ejecuciones de la función."
      />
      <FillInTheBlankExercise
        prompt={'Completa: static int contador = ___; // inicialización de variable estática'}
        correctAnswer="0"
        levelId={levelId}
        explanation="Las variables estáticas suelen inicializarse en 0, pero puedes usar cualquier valor."
        afterExplanation="El valor inicial solo se asigna la primera vez que se ejecuta la función."
      />
      <OrderCodeExercise
        fragments={[
          'void f() {',
          '  static int x = 0;',
          '  x++;',
          '  printf("%d", x);',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{
          success: '¡Correcto! así se usa una variable estática.',
          fail: 'Revisa el orden: declara función, variable, usa.'
        }}
        levelId={levelId}
        explanation="Primero se declara la función, luego la variable estática y finalmente se usa."
        afterExplanation="El orden correcto permite que la variable conserve su valor entre llamadas."
      />
      <MultipleChoiceExercise
        question="¿Las variables estáticas dentro de una función se inicializan cada vez que se llama la función?"
        options={['No, solo la primera vez', 'Sí, en cada llamada', 'Depende del compilador', 'Solo si son enteras']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! La inicialización ocurre una sola vez.',
          'No se reinicializan en cada llamada.',
          'Es estándar del lenguaje.',
          'Aplica a cualquier tipo de dato.'
        ]}
        levelId={levelId}
        explanation="La persistencia es la principal característica de static dentro de funciones."
        afterExplanation="Esto permite contar cuántas veces se llamó una función sin usar variables globales."
      />
      <TrueFalseExercise
        question="¿Puedes usar static con variables globales para limitar su visibilidad?"
        correctAnswer={true}
        levelId={levelId}
        explanation="static aplicado a globales las hace visibles solo en el archivo."
        afterExplanation="Es una técnica común para encapsular datos en módulos."
      />
    </>;
  }
  else if (id === '24') {
    // Variables globales
    exercises = <>
      <MultipleChoiceExercise
        question="¿Dónde se debe declarar una variable global en C?"
        options={['Dentro de main()', 'Fuera de cualquier función', 'Dentro de una función', 'En un archivo de cabecera']}
        correctIndex={1}
        feedbacks={['No, debe ser fuera de main().', '¡Correcto! Fuera de cualquier función.', 'No, no es local.', 'Solo si se usa extern.']}
        levelId={levelId}
        explanation="Las variables globales se declaran fuera de cualquier función para ser accesibles en todo el archivo."
        afterExplanation="Esto permite compartir información entre varias funciones."
      />
      <TrueFalseExercise
        question="¿Las variables globales existen durante toda la ejecución del programa?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Las variables globales se crean al iniciar el programa y se destruyen al finalizar."
        afterExplanation="Su tiempo de vida es igual al del programa, por eso hay que usarlas con cuidado."
      />
      <FillInTheBlankExercise
        prompt={'Completa: ___ global = 10; // declaración de variable global'}
        correctAnswer="int"
        levelId={levelId}
        explanation="El tipo de la variable global debe declararse igual que cualquier otra variable."
        afterExplanation="int global = 10; declara una variable global de tipo entero."
      />
      <OrderCodeExercise
        fragments={[
          'int global = 10;',
          'void f() {',
          '  printf("%d", global);',
          '}'
        ]}
        correctOrder={[0, 1, 2, 3]}
        feedback={{
          success: '¡Correcto! así se declara y usa una variable global.',
          fail: 'Revisa el orden: declara global, usa en función.'
        }}
        levelId={levelId}
        explanation="Primero se declara la variable global, luego se usa dentro de una función."
        afterExplanation="El orden correcto permite que la función acceda a la variable global."
      />
      <MultipleChoiceExercise
        question="¿Cuál es un riesgo de usar muchas variables globales?"
        options={['Dificultan el mantenimiento', 'Mejoran el rendimiento', 'Aumentan la seguridad', 'Evitan errores']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Pueden generar dependencias ocultas.',
          'No necesariamente mejoran el rendimiento.',
          'No incrementan la seguridad.',
          'Pueden introducir errores difíciles de seguir.'
        ]}
        levelId={levelId}
        explanation="Las globales deben usarse con moderación."
        afterExplanation="Preferir parámetros y retornos disminuye el acoplamiento."
      />
      <TrueFalseExercise
        question="¿Puedes acceder a una variable global desde cualquier función del mismo archivo?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Ese es el propósito de las globales."
        afterExplanation="Aún así, procura limitar su uso para mantener el código claro."
      />
    </>;
  }
  else if (id === '25') {
    // Definiciones de tipos
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para definir un alias de tipo en C?"
        options={['typedef', 'define', 'alias', 'struct']}
        correctIndex={0}
        feedbacks={['¡Correcto! typedef define un alias de tipo.', 'define es para macros.', 'alias no existe en C.', 'struct es para estructuras.']}
        levelId={levelId}
        explanation="typedef permite crear nombres alternativos para tipos de datos."
        afterExplanation="Esto facilita la lectura y el mantenimiento del código, especialmente con tipos complejos."
      />
      <TrueFalseExercise
        question="¿Puedes usar typedef para simplificar la declaración de structs?"
        correctAnswer={true}
        levelId={levelId}
        explanation="typedef se usa mucho para abreviar la declaración de estructuras."
        afterExplanation="Puedes crear un alias corto para una struct y usarlo como tipo."
      />
      <FillInTheBlankExercise
        prompt={'Completa: typedef unsigned int ___; // alias para unsigned int'}
        correctAnswer="uint"
        levelId={levelId}
        explanation="El alias puede ser cualquier nombre válido, como uint para unsigned int."
        afterExplanation="Ahora puedes declarar variables como uint x; en vez de unsigned int x;"
      />
      <OrderCodeExercise
        fragments={[
          'typedef int entero;',
          'entero x = 5;',
          'printf("%d", x);'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! así se usa typedef.',
          fail: 'Primero define el alias, luego úsalo.'
        }}
        levelId={levelId}
        explanation="Primero se define el alias con typedef, luego se usa para declarar variables."
        afterExplanation="El orden correcto permite aprovechar la legibilidad de los alias."
      />
      <MultipleChoiceExercise
        question="¿Qué ventaja aporta typedef al trabajar con punteros complejos?"
        options={['Simplifica la sintaxis', 'Cambia el tamaño del tipo', 'Aumenta la velocidad', 'Obliga a usar const']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Hace las declaraciones más legibles.',
          'El tamaño del tipo no cambia.',
          'No afecta el rendimiento directamente.',
          'No obliga a usar const.'
        ]}
        levelId={levelId}
        explanation="Los alias facilitan entender declaraciones largas."
        afterExplanation="typedef char (*Callback)(int); es más amigable al leer que escribir el puntero completo cada vez."
      />
      <TrueFalseExercise
        question="¿Puedes usar typedef junto con struct para crear un alias directo sin repetir la palabra struct?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Es un patrón común en C."
        afterExplanation="Ejemplo: typedef struct Persona Persona; te permite escribir Persona en lugar de struct Persona."
      />
    </>;
  }
  else if (id === '26') {
    // Tipos enumerados
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para declarar un tipo enumerado en C?"
        options={['enum', 'enumeration', 'enumtype', 'set']}
        correctIndex={0}
        feedbacks={['¡Correcto! enum es la palabra clave.', 'enumeration no existe en C.', 'enumtype no existe en C.', 'set no existe en C.']}
        levelId={levelId}
        explanation="enum permite definir conjuntos de valores simbólicos para variables."
        afterExplanation="Esto mejora la legibilidad y evita el uso de números mágicos en el código."
      />
      <TrueFalseExercise
        question="¿Los valores de un enum en C son enteros por defecto?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Por defecto, los elementos de un enum se asignan valores enteros consecutivos."
        afterExplanation="Puedes asignar valores específicos si lo necesitas, pero normalmente empiezan en 0."
      />
      <FillInTheBlankExercise
        prompt={'Completa: enum Color { ROJO, VERDE, ___ };'}
        correctAnswer="AZUL"
        levelId={levelId}
        explanation="Puedes agregar tantos elementos como quieras en un enum, separados por comas."
        afterExplanation="AZUL es un ejemplo de valor simbólico en un enum de colores."
      />
      <OrderCodeExercise
        fragments={[
          'enum Dia { LUNES, MARTES, MIERCOLES };',
          'enum Dia hoy = MARTES;',
          'printf("%d", hoy);'
        ]}
        correctOrder={[0, 1, 2]}
        feedback={{
          success: '¡Correcto! así se usa un enum.',
          fail: 'Primero declara el enum, luego la usas.'
        }}
        levelId={levelId}
        explanation="Primero se declara el enum, luego se usa para declarar variables y finalmente se imprime."
        afterExplanation="El orden correcto permite aprovechar los valores simbólicos del enum."
      />
      <MultipleChoiceExercise
        question="¿Cuál es el primer valor numérico asignado por defecto al primer elemento de un enum?"
        options={['0', '1', '-1', 'Depende del compilador']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! Los enums empiezan en 0 a menos que se indique lo contrario.',
          '1 es el segundo valor por defecto.',
          '-1 no es el valor inicial predeterminado.',
          'El estándar define que comienza en 0.'
        ]}
        levelId={levelId}
        explanation="Conocer la numeración ayuda al interoperar enums con enteros."
        afterExplanation="Puedes cambiar el valor inicial asignando un número explícito al primer elemento."
      />
      <TrueFalseExercise
        question="¿Puedes asignar valores específicos a elementos individuales de un enum?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Los enums son flexibles respecto a los valores asociados."
        afterExplanation="Por ejemplo: enum Estado { OK = 200, ERROR = 500 };"
      />
    </>;
  }
  else if (id === '27') {
    // Estructuras
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué palabra clave se usa para declarar una estructura en C?"
        options={['struct', 'object', 'class', 'record']}
        correctIndex={0}
        feedbacks={["¡Correcto! struct es la palabra clave.", "object no existe en C.", "class es de C++.", "record no existe en C."]}
        levelId={levelId}
        explanation="struct permite agrupar diferentes tipos de datos bajo un mismo nombre."
        afterExplanation="Las estructuras son útiles para modelar objetos del mundo real en código."
      />
      <TrueFalseExercise
        question="¿Puedes tener arreglos dentro de una struct en C?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Dentro de una struct puedes declarar arreglos, variables y otros tipos."
        afterExplanation="Esto permite crear estructuras complejas y organizadas."
      />
      <FillInTheBlankExercise
        prompt={'Completa: struct Persona { char nombre[20]; int ___; };'}
        correctAnswer="edad"
        levelId={levelId}
        explanation="Puedes combinar diferentes tipos de datos en una misma estructura."
        afterExplanation="edad es un campo entero dentro de la struct Persona."
      />
      <OrderCodeExercise
        fragments={["struct Punto { int x; int y; };", "struct Punto p;", "p.x = 3;", "p.y = 4;", "printf(\"%d,%d\", p.x, p.y);"]}
        correctOrder={[0, 1, 2, 3, 4]}
        feedback={{success: '¡Correcto! así se usa una struct.', fail: 'Primero declara la struct, luego la usas.'}}
        levelId={levelId}
        explanation="Primero se declara la estructura, luego se crea una variable y se asignan valores."
        afterExplanation="El orden correcto permite usar todos los campos de la estructura."
      />
    <MultipleChoiceExercise
      question="¿Cómo accedes a un miembro de una struct almacenada directamente en una variable?"
      options={['usando .', 'usando ->', 'usando &', 'No se puede']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! Usa el operador punto.',
        '-> es para punteros.',
        '& obtiene la dirección.',
        'Sí se puede con el operador correcto.'
      ]}
      levelId={levelId}
      explanation="El operador punto permite acceder a los campos de una instancia."
      afterExplanation="Ejemplo: persona.edad accede al campo edad de la estructura persona."
    />
    <TrueFalseExercise
      question="¿Una struct puede contener otra struct como miembro?"
      correctAnswer={true}
      levelId={levelId}
      explanation="Las estructuras pueden componerse para modelar datos complejos."
      afterExplanation="Esto se conoce como composición y es útil para representar relaciones jerárquicas."
    />
    </>;
  }
  else if (id === '28') {
    // Parámetros de línea de comandos
    exercises = <>
      <MultipleChoiceExercise
        question="¿Qué parámetros recibe main() para procesar argumentos de línea de comandos?"
        options={['int argc, char *argv[]', 'int args, char *params[]', 'void', 'char *args']}
        correctIndex={0}
        feedbacks={["¡Correcto! argc y argv.", "No es la sintaxis correcta.", "void es para sin argumentos.", "No es la sintaxis correcta."]}
        levelId={levelId}
        explanation="argc indica la cantidad de argumentos y argv es un arreglo de cadenas con los valores."
        afterExplanation="Esto permite que el programa reciba datos desde la línea de comandos."
      />
      <TrueFalseExercise
        question="¿argv[0] contiene el nombre del programa?"
        correctAnswer={true}
        levelId={levelId}
        explanation="argv[0] siempre contiene el nombre del ejecutable."
        afterExplanation="Los argumentos reales empiezan en argv[1]."
      />
      <FillInTheBlankExercise
        prompt={'Completa: int main(int ___, char *___[])'}
        correctAnswer="argc, argv"
        levelId={levelId}
        explanation="La declaración estándar para recibir argumentos es int argc, char *argv[]."
        afterExplanation="argc y argv son nombres convencionales, pero puedes usar otros."
      />
      <OrderCodeExercise
        fragments={["int main(int argc, char *argv[]) {", "  printf(\"%s\", argv[1]);", "  return 0;", "}"]}
        correctOrder={[0, 1, 2, 3]}
        feedback={{success: '¡Correcto! así se usan los argumentos de línea de comandos.', fail: 'Revisa la declaración y uso de argv.'}}
        levelId={levelId}
        explanation="Primero se declara main con los parámetros, luego se accede a los argumentos y se imprime uno."
        afterExplanation="El orden correcto permite recibir y usar argumentos desde la terminal."
      />
      <MultipleChoiceExercise
        question="¿Qué representa argc en la función main?"
        options={['La cantidad de argumentos', 'El arreglo con los argumentos', 'El nombre del programa', 'El código de salida']}
        correctIndex={0}
        feedbacks={[
          '¡Correcto! argc indica cuántos argumentos se recibieron.',
          'argv almacena los argumentos.',
          'argv[0] suele contener el nombre del programa.',
          'El código de salida se devuelve con return.'
        ]}
        levelId={levelId}
        explanation="Conocer argc y argv te permite procesar entradas desde la terminal."
        afterExplanation="Recuerda que argc incluye el nombre del programa como primer elemento."
      />
      <TrueFalseExercise
        question="¿Debes validar que argc sea mayor que 1 antes de acceder a argv[1]?"
        correctAnswer={true}
        levelId={levelId}
        explanation="Acceder a índices inexistentes causa comportamiento indefinido."
        afterExplanation="Siempre verifica que existan suficientes argumentos antes de usarlos."
      />
    </>;
  }
  else if (id === '29') {
  // Archivos de Cabecera
  exercises = <>
    <MultipleChoiceExercise
      question="¿Qué extensión tienen los archivos de cabecera en C?"
      options={['.h', '.c', '.cpp', '.txt']}
      correctIndex={0}
      feedbacks={["¡Correcto! .h es la extensión estándar.", ".c es para código fuente.", ".cpp es de C++.", ".txt no es para cabeceras."]}
      levelId={levelId}
      explanation="Los archivos de cabecera (.h) contienen declaraciones de funciones, macros y estructuras."
      afterExplanation="Permiten compartir definiciones entre varios archivos fuente."
    />
    <TrueFalseExercise
      question="¿Puedes incluir un archivo de cabecera usando #include?"
      correctAnswer={true}
      levelId={levelId}
      explanation="#include permite agregar el contenido de un archivo de cabecera."
      afterExplanation="Es fundamental para modularidad y reutilización de código."
    />
    <FillInTheBlankExercise
      prompt="Completa: #include <stdio.__>"
      correctAnswer="h"
      levelId={levelId}
      explanation="La extensión .h indica que es un archivo de cabecera."
      afterExplanation="stdio.h es el archivo estándar para entrada y salida."
    />
    <OrderCodeExercise
      fragments={["#include <math.h>", "int main() {", "  printf(\"%f\", sqrt(4));", "  return 0;", "}"]}
      correctOrder={[0, 1, 2, 3, 4]}
      feedback={{success: '¡Correcto! Así se usa un archivo de cabecera.', fail: 'Revisa el orden: incluye, usa función.'}}
      levelId={levelId}
      explanation="Primero se incluye el archivo de cabecera, luego se usa una función declarada en él."
      afterExplanation="El orden correcto permite acceder a funciones como sqrt."
    />
    <MultipleChoiceExercise
      question="¿Qué instrucción evita que un archivo de cabecera se incluya varias veces?"
      options={['#ifndef/#define', '#repeat', '#once', '#import']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! Las guardas de inclusión previenen redefiniciones.',
        '#repeat no existe.',
        '#once no es estándar (aunque #pragma once es común).',
        '#import no es de C.'
      ]}
      levelId={levelId}
      explanation="Las guardas protegen contra errores de compilación por inclusiones múltiples."
      afterExplanation="La forma habitual es #ifndef ARCHIVO_H ... #define ARCHIVO_H ... #endif."
    />
    <TrueFalseExercise
      question="¿Puedes crear cabeceras personalizadas para tus propios módulos?"
      correctAnswer={true}
      levelId={levelId}
      explanation="Crear cabeceras es esencial para proyectos modulares."
      afterExplanation="Coloca las declaraciones públicas en el archivo .h y las definiciones en el .c correspondiente."
    />
  </>;
}
else if (id === '30') {
  // Preprocesador
  exercises = <>
    <MultipleChoiceExercise
      question="¿Qué símbolo inicia una directiva del preprocesador en C?"
      options={['#', '$', '@', '%']}
      correctIndex={0}
      feedbacks={["¡Correcto! # inicia las directivas.", "$ no es válido.", "@ no es válido.", "% no es válido."]}
      levelId={levelId}
      explanation="El preprocesador ejecuta instrucciones antes de compilar el código. Todas empiezan con #."
      afterExplanation="Las directivas como #include y #define son fundamentales para modularidad y constantes."
    />
    <TrueFalseExercise
      question="¿#define sirve para definir macros en C?"
      correctAnswer={true}
      levelId={levelId}
      explanation="Las macros permiten definir constantes o fragmentos de código reutilizables."
      afterExplanation="Usar #define ayuda a evitar repeticiones y facilita cambios globales en el código."
    />
    <FillInTheBlankExercise
      prompt={'Completa: #define PI ___ // define la constante PI'}
      correctAnswer="3.14"
      levelId={levelId}
      explanation="Las constantes suelen escribirse en mayúsculas para diferenciarlas de las variables."
      afterExplanation="PI es un ejemplo clásico de constante matemática en programación."
    />
    <OrderCodeExercise
      fragments={["#define MAX 100", "printf(\"%d\", MAX);"]}
      correctOrder={[0, 1]}
      feedback={{success: '¡Correcto! Así se define y usa una constante.', fail: 'Primero define la constante, luego úsala.'}}
      levelId={levelId}
      explanation="Primero se define la constante y luego se puede usar en cualquier parte del código."
      afterExplanation="El uso de constantes mejora la legibilidad y facilita cambios futuros."
    />
    <MultipleChoiceExercise
      question="¿Qué directiva permite compilar código solo si una macro está definida?"
      options={['#ifdef', '#include', '#error', '#line']}
      correctIndex={0}
      feedbacks={[
        '¡Correcto! #ifdef verifica si una macro existe.',
        '#include incorpora archivos.',
        '#error produce un mensaje de error al compilar.',
        '#line ajusta el número de línea reportado por el compilador.'
      ]}
      levelId={levelId}
      explanation="Las directivas condicionales ayudan a crear código configurable."
      afterExplanation="También existen #ifndef, #if y #endif para controlar bloques de código."
    />
  </>;
}
  if (initializing) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#2A4D9B" />
      </View>
    );
  }

  if (!user) {
    return null;
  }

  const exerciseArray = useMemo(() => {
    if (!exercises) return [];
    return flattenExercises(exercises);
  }, [exercises]);

  const totalEjercicios = exerciseArray.length;
  const lessonSummary = lessonStats[id] || { correct: 0, incorrect: 0, completed: 0 };
  const answeredCount =
    lessonSummary.completed > 0
      ? lessonSummary.completed
      : Object.keys(responses).length;
  const correctCount =
    lessonSummary.completed > 0
      ? lessonSummary.correct
      : Object.values(responses).filter((attempt) => attempt?.correct).length;
  const incorrectCount = answeredCount - correctCount;
  const progress = totalEjercicios > 0 ? answeredCount / totalEjercicios : 0;
  const levelComplete = totalEjercicios > 0 && answeredCount >= totalEjercicios;
  useEffect(() => {
    if (levelComplete && nextLevel && !nextUnlocked) {
      unlockLevel(String(nextLevel.id));
    }
  }, [levelComplete, nextLevel, nextUnlocked, unlockLevel]);

  const enhancedExercises = useMemo(
    () =>
      exerciseArray.map((child, idx) => {
        const element = child as React.ReactElement<any>;
        const existingOnComplete = element.props?.onComplete;
        const savedAttempt = responses[idx];

        if (savedAttempt) {
          return (
            <View key={`saved-${idx}`}>
              {React.cloneElement(element, {
                completed: true,
                savedAttempt,
                onComplete: existingOnComplete,
              })}
            </View>
          );
        }

        return (
          <View key={`live-${idx}`}>
            {React.cloneElement(element, {
              onComplete: (attempt: { correct: boolean; answer: any }) => {
                registerAttempt(id, idx, attempt);
                recordResponse(idx, attempt);
                if (typeof existingOnComplete === 'function') {
                  existingOnComplete(attempt);
                }
              },
            })}
          </View>
        );
      }),
    [exerciseArray, recordResponse, registerAttempt, responses, id]
  );

  // --- Si no hay ejercicios definidos para este id, mostrar mensaje genérico ---
  if (!exercises || totalEjercicios === 0) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Volver a niveles</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{level.title}</Text>
        <Text style={styles.desc}>{level.description}</Text>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>Progreso de la lección</Text>
          <ProgressBar progress={0} />
          <Text style={styles.progressValue}>0% completado</Text>
        </View>
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 24, alignItems: 'center', marginTop: 32 }}>
          <Text style={{ fontSize: 18, color: '#2A4D9B', fontWeight: 'bold', textAlign: 'center' }}>
            Próximamente ejercicios para esta lección.
          </Text>
        </View>
      </ScrollView>
    );
  }

  // Return general para todas las lecciones con ejercicios
  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* <TouchableOpacity style={styles.backButton} onPress={handleBack}>
        <Text style={styles.backButtonText}>← Volver a niveles</Text>
      </TouchableOpacity> */}
      <Text style={styles.title}>{level.title}</Text>
      <Text style={styles.desc}>{level.description}</Text>
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>Progreso de la lección</Text>
        <ProgressBar progress={progress} />
        <Text style={styles.progressValue}>
          {Math.round(progress * 100)}% completado · {answeredCount} de {totalEjercicios} ejercicios
        </Text>
        <Text style={styles.progressStats}>
          Aciertos: {correctCount} · Errores: {incorrectCount}
        </Text>
      </View>
      {enhancedExercises}
      <View style={styles.navContainer}>
        <TouchableOpacity
          style={[
            styles.navButton,
            (!previousLevel || !previousUnlocked) && styles.navButtonDisabled,
          ]}
          disabled={!previousLevel || !previousUnlocked}
          onPress={() => previousLevel && router.replace(`/lesson/${previousLevel.id}`)}
        >
          <Text
            style={[
              styles.navButtonText,
              (!previousLevel || !previousUnlocked) && styles.navButtonTextDisabled,
            ]}
          >
            Anterior
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.navButton,
            (!nextLevel || !levelComplete || !nextUnlocked) && styles.navButtonDisabled,
          ]}
          disabled={!nextLevel || !levelComplete || !nextUnlocked}
          onPress={() => nextLevel && router.replace(`/lesson/${nextLevel.id}`)}
        >
          <Text
            style={[
              styles.navButtonText,
              (!nextLevel || !levelComplete) && styles.navButtonTextDisabled,
              (!nextLevel || !levelComplete || !nextUnlocked) && styles.navButtonTextDisabled,
            ]}
          >
            Siguiente
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}