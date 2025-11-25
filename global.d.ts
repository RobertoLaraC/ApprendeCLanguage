declare module 'expo-router';
declare module '../../data/levels';

declare module '../../components/MultipleChoiceExercise' {
  import { FC } from 'react';

  interface MultipleChoiceExerciseProps {
    question: string;
    options: string[];
    correctIndex: number;
    feedbacks?: string[];
    levelId?: string;
    explanation?: string;
    afterExplanation?: string;
    completed?: boolean;
    savedAttempt?: { correct: boolean; answer: any };
    onComplete?: (attempt: { correct: boolean; answer: any }) => void;
  }

  const MultipleChoiceExercise: FC<MultipleChoiceExerciseProps>;
  export default MultipleChoiceExercise;
}

declare module '../../components/TrueFalseExercise' {
  import { FC } from 'react';

  interface TrueFalseExerciseProps {
    question: string;
    correctAnswer: boolean;
    levelId?: string;
    explanation?: string;
    afterExplanation?: string;
    completed?: boolean;
    savedAttempt?: { correct: boolean; answer: any };
    onComplete?: (attempt: { correct: boolean; answer: any }) => void;
  }

  const TrueFalseExercise: FC<TrueFalseExerciseProps>;
  export default TrueFalseExercise;
}

declare module '../../components/FillInTheBlankExercise' {
  import { FC } from 'react';

  interface FillInTheBlankExerciseProps {
    prompt?: string;
    correctAnswer?: string;
    levelId?: string;
    explanation?: string;
    afterExplanation?: string;
    completed?: boolean;
    savedAttempt?: { correct: boolean; answer: any };
    onComplete?: (attempt: { correct: boolean; answer: any }) => void;
  }

  const FillInTheBlankExercise: FC<FillInTheBlankExerciseProps>;
  export default FillInTheBlankExercise;
}

declare module '../../components/OrderCodeExercise' {
  import { FC } from 'react';

  interface OrderCodeExerciseProps {
    fragments: string[];
    correctOrder: number[];
    feedback?: {
      success?: string;
      fail?: string;
    };
    levelId?: string;
    explanation?: string;
    afterExplanation?: string;
    completed?: boolean;
    savedAttempt?: { correct: boolean; answer: any };
    onComplete?: (attempt: { correct: boolean; answer: any }) => void;
  }

  const OrderCodeExercise: FC<OrderCodeExerciseProps>;
  export default OrderCodeExercise;
}

declare module '../../components/ProgressBar' {
  import { FC } from 'react';

  interface ProgressBarProps {
    progress: number;
  }

  const ProgressBar: FC<ProgressBarProps>;
  export default ProgressBar;
}

declare module 'react-native-animatable';
declare module 'expo-av';
