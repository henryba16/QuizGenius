import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuizStore } from '../store/QuizContext';
import { Button } from '../components/Button';
import { ChevronRight, ChevronLeft, CheckCircle, AlignLeft } from 'lucide-react';
import { QuizAttempt } from '../types';

export const TakeQuiz: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getQuiz, addAttempt } = useQuizStore();
  const navigate = useNavigate();
  
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  // Support both number (index) and string (essay text)
  const [answers, setAnswers] = useState<Record<string, any>>({});
  
  const quiz = getQuiz(id || '');

  useEffect(() => {
    if (!quiz) {
      navigate('/');
    }
  }, [quiz, navigate]);

  if (!quiz) return null;

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const totalQuestions = quiz.questions.length;
  const progress = ((Object.keys(answers).length) / totalQuestions) * 100;

  const handleSelectAnswer = (value: any) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    // Calculate initial score (Only counts MC questions)
    let correctCount = 0;
    let hasEssay = false;

    quiz.questions.forEach(q => {
      if (q.type === 'essay') {
        hasEssay = true;
      } else if (answers[q.id] === q.correctAnswerIndex) {
        correctCount++;
      }
    });

    // Score is strictly MC based initially. Essays will add to this later.
    // Normalized to total questions
    const score = (correctCount / totalQuestions) * 100;

    const attempt: QuizAttempt = {
      id: `att-${Date.now()}`,
      quizId: quiz.id,
      answers,
      score,
      timestamp: Date.now(),
      status: hasEssay ? 'pending-grading' : 'completed'
    };

    addAttempt(attempt);
    navigate(`/result/${quiz.id}`, { state: { attemptId: attempt.id } });
  };

  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;
  const isComplete = Object.keys(answers).length === totalQuestions;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Header / Progress */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
         <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-slate-900">{quiz.title}</h1>
            <span className="text-sm font-medium text-slate-500">
              Câu {currentQuestionIndex + 1} / {totalQuestions}
            </span>
         </div>
         <div className="w-full bg-slate-100 rounded-full h-2">
            <div 
              className="bg-indigo-600 h-2 rounded-full transition-all duration-300" 
              style={{ width: `${progress}%` }}
            ></div>
         </div>
      </div>

      {/* Question Card */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm min-h-[400px] flex flex-col">
        <div className="mb-6">
           <span className="inline-block px-2 py-1 text-xs font-semibold tracking-wide uppercase text-indigo-600 bg-indigo-50 rounded mb-2">
             {currentQuestion.type === 'essay' ? 'Câu hỏi tự luận' : 'Câu hỏi trắc nghiệm'}
           </span>
           <h2 className="text-xl font-medium text-slate-900 leading-relaxed mb-4">
             {currentQuestion.text}
           </h2>
           {currentQuestion.imageUrl && (
             <div className="mb-6 rounded-xl overflow-hidden border border-slate-200">
               <img 
                 src={currentQuestion.imageUrl} 
                 alt="Minh họa câu hỏi" 
                 className="w-full max-h-80 object-contain bg-slate-50"
               />
             </div>
           )}
        </div>

        <div className="flex-grow">
          {currentQuestion.type === 'essay' ? (
            <textarea
              className="w-full h-48 p-4 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 resize-none text-slate-700 leading-relaxed"
              placeholder="Nhập câu trả lời của bạn tại đây..."
              value={answers[currentQuestion.id] || ''}
              onChange={(e) => handleSelectAnswer(e.target.value)}
            />
          ) : (
            <div className="space-y-3">
              {currentQuestion.options.map((option, index) => {
                 const isSelected = answers[currentQuestion.id] === index;
                 return (
                   <button
                     key={index}
                     onClick={() => handleSelectAnswer(index)}
                     className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center group
                       ${isSelected 
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900' 
                          : 'border-slate-200 hover:border-indigo-200 hover:bg-slate-50 text-slate-700'
                       }`}
                   >
                     <div className={`w-6 h-6 rounded-full border-2 mr-4 flex items-center justify-center flex-shrink-0 transition-colors
                       ${isSelected ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 group-hover:border-indigo-300'}`}>
                        {isSelected && <div className="w-2 h-2 bg-white rounded-full"></div>}
                     </div>
                     <span className="font-medium">{option}</span>
                   </button>
                 );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-8 mt-4 border-t border-slate-100">
          <Button 
            variant="ghost" 
            onClick={handlePrev} 
            disabled={currentQuestionIndex === 0}
            className="text-slate-500"
          >
            <ChevronLeft className="h-5 w-5 mr-1" /> Trước
          </Button>

          {isLastQuestion ? (
            <Button 
              onClick={handleSubmit} 
              disabled={!isComplete}
              variant="primary"
              className="px-8"
            >
              Nộp bài <CheckCircle className="h-5 w-5 ml-2" />
            </Button>
          ) : (
            <Button 
              onClick={handleNext} 
              variant="outline"
              className="px-8"
            >
              Tiếp <ChevronRight className="h-5 w-5 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};