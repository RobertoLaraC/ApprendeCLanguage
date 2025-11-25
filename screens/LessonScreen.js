import ProgressBar from '../../components/ProgressBar';

export default function LessonScreen() {
  // Supón que tienes 4 ejercicios y el usuario ha completado 2
  const ejerciciosCompletados = 2;
  const totalEjercicios = 4;

  return (
    <View style={styles.container}>
      {/* ...otros elementos */}
      <Text>Progreso de la lección</Text>
      <ProgressBar progress={ejerciciosCompletados / totalEjercicios} />
      {/* ...ejercicios */}
    </View>
  );
}
