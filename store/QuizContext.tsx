import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Quiz, QuizAttempt } from '../types';
import { useAuth } from './AuthContext';

interface QuizContextType {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  addQuiz: (quiz: Quiz) => void;
  updateAttempt: (id: string, updates: Partial<QuizAttempt>) => void;
  addAttempt: (attempt: QuizAttempt) => void;
  getQuiz: (id: string) => Quiz | undefined;
  publishQuiz: (id: string) => void; // New method
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

// Dummy data for initial state (Guest Mode)
const DEMO_QUIZZES: Quiz[] = [
  {
    id: 'demo-1',
    title: 'Thủ đô thế giới',
    description: 'Kiểm tra kiến thức của bạn về các thủ đô trên khắp thế giới.',
    topic: 'Địa lý',
    difficulty: 'easy',
    createdAt: Date.now(),
    author: 'Hệ thống',
    questions: [
      {
        id: 'q1',
        type: 'multiple-choice',
        text: 'Thủ đô của Pháp là gì?',
        options: ['London', 'Berlin', 'Paris', 'Madrid'],
        correctAnswerIndex: 2,
        explanation: 'Paris là thủ đô và là thành phố đông dân nhất của Pháp.'
      },
      {
        id: 'q2',
        type: 'multiple-choice',
        text: 'Thủ đô của Nhật Bản là gì?',
        options: ['Bắc Kinh', 'Seoul', 'Tokyo', 'Bangkok'],
        correctAnswerIndex: 2,
        explanation: 'Tokyo là thủ đô của Nhật Bản.'
      },
      {
        id: 'q3',
        type: 'multiple-choice',
        text: 'Thủ đô của Úc là gì?',
        options: ['Sydney', 'Melbourne', 'Canberra', 'Brisbane'],
        correctAnswerIndex: 2,
        explanation: 'Canberra được chọn làm thủ đô vào năm 1908 như một sự thỏa hiệp giữa hai đối thủ Sydney và Melbourne.'
      }
    ]
  }
];

const PUBLIC_QUIZZES_KEY = 'quizgenius_public_quizzes';

export const QuizProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isLoading: authLoading } = useAuth();
  
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [publicQuizzes, setPublicQuizzes] = useState<Quiz[]>([]); // Store published quizzes
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Load public quizzes (Shared across all users)
  useEffect(() => {
    const savedPublic = localStorage.getItem(PUBLIC_QUIZZES_KEY);
    if (savedPublic) {
      setPublicQuizzes(JSON.parse(savedPublic));
    }
  }, []);

  // Load user data when user changes
  useEffect(() => {
    if (authLoading) return;

    const userId = user ? user.id : 'guest';
    const quizzesKey = `quizgenius_quizzes_${userId}`;
    const attemptsKey = `quizgenius_attempts_${userId}`;

    const savedQuizzes = localStorage.getItem(quizzesKey);
    const savedAttempts = localStorage.getItem(attemptsKey);

    // If guest and no data, show demo. If user and no data, show empty.
    let initialQuizzes: Quiz[] = [];
    if (savedQuizzes) {
      initialQuizzes = JSON.parse(savedQuizzes);
    } else if (!user) {
      initialQuizzes = DEMO_QUIZZES;
    }

    setQuizzes(initialQuizzes);
    setAttempts(savedAttempts ? JSON.parse(savedAttempts) : []);
    setDataLoaded(true);
  }, [user, authLoading]);

  // Save data when state changes (only if data has been loaded initially)
  useEffect(() => {
    if (!dataLoaded || authLoading) return;
    
    const userId = user ? user.id : 'guest';
    const quizzesKey = `quizgenius_quizzes_${userId}`;
    localStorage.setItem(quizzesKey, JSON.stringify(quizzes));
  }, [quizzes, user, authLoading, dataLoaded]);

  useEffect(() => {
    if (!dataLoaded || authLoading) return;

    const userId = user ? user.id : 'guest';
    const attemptsKey = `quizgenius_attempts_${userId}`;
    localStorage.setItem(attemptsKey, JSON.stringify(attempts));
  }, [attempts, user, authLoading, dataLoaded]);

  const addQuiz = (quiz: Quiz) => {
    setQuizzes(prev => [quiz, ...prev]);
  };

  const publishQuiz = (id: string) => {
    const quizToPublish = quizzes.find(q => q.id === id);
    if (quizToPublish) {
      // Check if already public to avoid duplicates
      const isAlreadyPublic = publicQuizzes.some(q => q.id === id);
      if (!isAlreadyPublic) {
        const updatedPublic = [...publicQuizzes, quizToPublish];
        setPublicQuizzes(updatedPublic);
        localStorage.setItem(PUBLIC_QUIZZES_KEY, JSON.stringify(updatedPublic));
      }
    }
  };

  const addAttempt = (attempt: QuizAttempt) => {
    setAttempts(prev => [attempt, ...prev]);
  };

  const updateAttempt = (id: string, updates: Partial<QuizAttempt>) => {
    setAttempts(prev => prev.map(att => att.id === id ? { ...att, ...updates } : att));
  };

  // Get quiz from either personal collection OR public collection
  const getQuiz = (id: string) => {
    return quizzes.find(q => q.id === id) || publicQuizzes.find(q => q.id === id);
  };

  return (
    <QuizContext.Provider value={{ quizzes, attempts, addQuiz, addAttempt, updateAttempt, getQuiz, publishQuiz }}>
      {children}
    </QuizContext.Provider>
  );
};

export const useQuizStore = () => {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuizStore must be used within a QuizProvider');
  }
  return context;
};