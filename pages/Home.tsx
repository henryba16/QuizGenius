import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizStore } from '../store/QuizContext';
import { Button } from '../components/Button';
import { HelpCircle, Trophy, Sparkles, Share2, Check } from 'lucide-react';

export const Home: React.FC = () => {
  const { quizzes, attempts, publishQuiz } = useQuizStore();
  const navigate = useNavigate();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleShare = (e: React.MouseEvent, quizId: string) => {
    e.stopPropagation(); // Prevent card click
    
    // 1. Publish to public storage (so link works for others on same domain simulation)
    publishQuiz(quizId);

    // 2. Generate Link
    const link = `${window.location.origin}/#/quiz/${quizId}`;

    // 3. Copy to clipboard
    navigator.clipboard.writeText(link).then(() => {
      setCopiedId(quizId);
      setTimeout(() => setCopiedId(null), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
      alert('Không thể sao chép liên kết. Vui lòng thử lại.');
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-indigo-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-800 rounded-full blur-3xl -mr-16 -mt-16 opacity-50"></div>
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h1 className="text-3xl md:text-4xl font-bold leading-tight">Làm chủ mọi chủ đề với trắc nghiệm AI.</h1>
          <p className="text-indigo-200 text-lg">Tạo các bài kiểm tra tùy chỉnh cho học sinh hoặc thử thách bản thân. Phản hồi tức thì, hỗ trợ bởi Gemini.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/create')} 
              className="bg-white text-slate-900 border-2 border-transparent hover:border-indigo-500 hover:text-indigo-600 hover:bg-white shadow-md transition-all duration-300 transform hover:scale-105"
            >
              <Sparkles className="h-4 w-4 mr-2 text-indigo-600 group-hover:text-indigo-600" />
              Tạo Trắc Nghiệm AI
            </Button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Bài trắc nghiệm gần đây</h2>
          <span className="text-sm text-slate-500 font-medium">{quizzes.length} có sẵn</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map(quiz => {
            const quizAttempts = attempts.filter(a => a.quizId === quiz.id);
            const bestScore = quizAttempts.length > 0 
              ? Math.max(...quizAttempts.map(a => a.score)) 
              : null;

            return (
              <div key={quiz.id} className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-6 flex flex-col h-full relative group">
                <div className="flex items-start justify-between mb-4">
                  <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                    ${quiz.difficulty === 'hard' ? 'bg-red-100 text-red-800' : 
                      quiz.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-green-100 text-green-800'}`}>
                    {quiz.difficulty === 'hard' ? 'Khó' : quiz.difficulty === 'medium' ? 'Trung bình' : 'Dễ'}
                  </div>
                  
                  {/* Share Button */}
                  <button 
                    onClick={(e) => handleShare(e, quiz.id)}
                    className="p-2 -mr-2 -mt-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-all"
                    title="Chia sẻ bài trắc nghiệm"
                  >
                    {copiedId === quiz.id ? <Check className="h-5 w-5 text-green-600" /> : <Share2 className="h-5 w-5" />}
                  </button>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 mb-2 line-clamp-1">{quiz.title}</h3>
                <p className="text-slate-600 text-sm mb-6 line-clamp-2 flex-grow">{quiz.description}</p>
                
                <div className="flex items-center space-x-4 text-sm text-slate-500 mb-6">
                  <div className="flex items-center">
                    <HelpCircle className="h-4 w-4 mr-1" />
                    {quiz.questions.length} Câu
                  </div>
                  {bestScore !== null && (
                    <div className="flex items-center text-indigo-600 font-medium">
                      <Trophy className="h-4 w-4 mr-1" />
                      Tốt nhất: {Math.round(bestScore)}%
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button onClick={() => navigate(`/quiz/${quiz.id}`)} className="flex-1 justify-between group">
                    Làm bài
                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};