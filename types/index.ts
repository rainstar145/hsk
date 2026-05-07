export type HSKLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type QuestionType = "reading_choice" | "grammar_sort" | "listening_choice" | "cloze";
export type Skill = "vocabulary" | "grammar" | "reading" | "listening" | "writing";

export interface HSKQuestion {
  id: string;
  type: QuestionType;
  skill: Skill;
  level: number;
  difficulty: number;
  stem: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
}

export interface DiagnosisAnswer {
  questionId: string;
  skill: Skill;
  difficulty: number;
  userAnswer: string | string[];
  correctAnswer: string | string[];
  isCorrect: boolean;
  timeSpent: number;
}

export interface DiagnosisResult {
  predictedLevel: HSKLevel;
  targetLevel: HSKLevel;
  accuracy: number;
  skillBreakdown: { skill: Skill; accuracy: number }[];
  weaknesses: { skill: Skill; score: number }[];
  completedAt: string;
}

export interface DiagnosisReport {
  summary: string;
  predictedLevel: HSKLevel;
  targetLevel: HSKLevel;
  overallAccuracy: number;
  skillAnalysis: {
    skill: Skill;
    accuracy: number;
    strength: "strong" | "average" | "weak";
    comment: string;
  }[];
  learningPlan: {
    totalDays: number;
    dailyTasks: {
      day: number;
      focus: string;
      duration: number;
      activities: string[];
    }[];
  };
  recommendations: string[];
}

export interface WaitlistEntry {
  email: string;
  targetLevel: HSKLevel;
  name?: string;
}
