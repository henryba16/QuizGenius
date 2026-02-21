export type QuestionType = 'multiple-choice' | 'essay';

export interface Question {
  id: string;
  type: QuestionType;
  text: string;
  options: string[]; // Kept as required array for simplicity, ignored for essays
  correctAnswerIndex: number; // Ignored for essays
  explanation?: string;
  sampleAnswer?: string; // New: Helps AI grade the essay
  imageUrl?: string; // New: Optional image for the question
}

export interface Quiz {
  id: string;
  title: string;
  description: string;
  topic?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  questions: Question[];
  createdAt: number;
  author: string;
}

export interface EssayGrade {
  score: number; // 0 to 100
  feedback: string;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  answers: Record<string, any>; // questionId -> optionIndex (number) or text (string)
  score: number; // 0-100
  essayGrades?: Record<string, EssayGrade>;
  timestamp: number;
  status: 'completed' | 'pending-grading';
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export enum ViewState {
  HOME = 'HOME',
  CREATE = 'CREATE',
  TAKE = 'TAKE',
  RESULT = 'RESULT'
}