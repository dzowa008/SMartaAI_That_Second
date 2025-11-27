
import React, { useState } from 'react';
import { generateQuiz } from '../services/geminiService';
import { QuizQuestion, AppView } from '../types';

// Icons
import BrainIcon from './icons/BrainIcon';
import PlusIcon from './icons/PlusIcon';
import LightningIcon from './icons/LightningIcon';
import SearchIcon from './icons/SearchIcon';
import SunIcon from './icons/SunIcon';
import BellIcon from './icons/BellIcon';
import SettingsIcon from './icons/SettingsIcon';
import UserIcon from './icons/UserIcon';

interface QuizGeneratorProps {
  onNewNote: () => void;
  onSetView: (view: AppView) => void;
}

const QuizGenerator: React.FC<QuizGeneratorProps> = ({ onNewNote, onSetView }) => {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [numQuestions, setNumQuestions] = useState(10);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quiz State
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setError('Please enter a topic.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setQuestions([]);
    setUserAnswers({});
    setIsSubmitted(false);
    setScore(0);

    try {
      const quizQuestions = await generateQuiz(topic, difficulty, numQuestions);
      setQuestions(quizQuestions);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOptionSelect = (questionIndex: number, option: string) => {
    if (isSubmitted) return;
    setUserAnswers(prev => ({
      ...prev,
      [questionIndex]: option
    }));
  };

  const handleSubmitQuiz = () => {
    let calculatedScore = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.correctAnswer) {
        calculatedScore++;
      }
    });
    setScore(calculatedScore);
    setIsSubmitted(true);
    // Scroll to top to see results
    const scrollContainer = document.querySelector('.overflow-y-auto');
    if (scrollContainer) scrollContainer.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allAnswered = questions.length > 0 && Object.keys(userAnswers).length === questions.length;

  return (
    <div className="flex-1 flex flex-col p-6 md:p-8 overflow-y-auto relative bg-[#0B1120]">
      {/* Header */}
      <header className="flex items-center justify-between mb-8 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
            <BrainIcon className="w-8 h-8 text-white"/>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">AI Quiz Generator</h1>
            <p className="text-slate-400">Create intelligent quizzes</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative hidden md:block">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search everything... (Ctrl+K)"
              className="bg-[#192237] border border-slate-700 rounded-lg pl-10 pr-4 py-2 w-64 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
          <button className="text-slate-400 hover:text-white"><SunIcon /></button>
          <button className="text-slate-400 hover:text-white relative">
            <BellIcon />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>
          <button className="text-slate-400 hover:text-white"><SettingsIcon /></button>
          <div className="w-10 h-10 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center ring-2 ring-green-400">
            <UserIcon className="w-8 h-8 text-white"/>
          </div>
        </div>
      </header>
      
      <div className="flex items-center gap-2 mb-8">
        <span className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
        <p className="text-sm font-semibold text-green-300">AI Services Online</p>
      </div>

      <div className="flex-1 flex flex-col items-center justify-start pt-4 pb-24">
        {questions.length === 0 ? (
          <div className="w-full max-w-3xl bg-[#192237] p-8 rounded-2xl shadow-lg animate-fade-in">
            <div className="text-center mb-8">
              <div className="inline-block bg-gradient-to-br from-pink-500 to-violet-600 p-4 rounded-2xl mb-4">
                <BrainIcon className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">AI Quiz Generator</h2>
              <p className="text-slate-400">Create personalized quizzes on any topic</p>
            </div>
            
            <form onSubmit={handleGenerateQuiz}>
              <div className="mb-6">
                <label htmlFor="topic" className="block text-sm font-medium text-slate-300 mb-2">Quiz Topic</label>
                <input
                  id="topic"
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g., JavaScript fundamentals, World History, Biology..."
                  className="w-full bg-[#0B1120] border border-slate-700 text-white placeholder-slate-500 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition duration-300"
                  disabled={isLoading}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                 <div>
                    <label htmlFor="difficulty" className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
                    <div className="relative">
                      <select 
                          id="difficulty" 
                          value={difficulty} 
                          onChange={(e) => setDifficulty(e.target.value)}
                          className="w-full bg-[#0B1120] border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition duration-300 appearance-none"
                      >
                          <option>Easy</option>
                          <option>Medium</option>
                          <option>Hard</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                 </div>
                 <div>
                    <label htmlFor="questions" className="block text-sm font-medium text-slate-300 mb-2">Questions</label>
                    <div className="relative">
                      <select 
                          id="questions" 
                          value={numQuestions} 
                          onChange={(e) => setNumQuestions(Number(e.target.value))}
                          className="w-full bg-[#0B1120] border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-violet-500 transition duration-300 appearance-none"
                      >
                          <option value={5}>5 Questions</option>
                          <option value={10}>10 Questions</option>
                          <option value={15}>15 Questions</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                      </div>
                    </div>
                 </div>
              </div>
              
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-pink-500 to-violet-500 text-white font-bold py-3 px-6 rounded-lg transition duration-300 hover:opacity-90 disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : <LightningIcon />}
                <span>{isLoading ? 'Generating...' : 'Generate Quiz'}</span>
              </button>
            </form>
            {error && <div className="mt-4 bg-red-500/20 text-red-300 p-3 rounded-lg text-center">{error}</div>}
          </div>
        ) : (
          <div className="w-full max-w-4xl">
              {/* Results Banner */}
              {isSubmitted && (
                 <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-8 rounded-2xl mb-8 text-center animate-fade-in shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-32 h-32 bg-black/10 rounded-full blur-2xl"></div>
                    
                    <h2 className="text-3xl font-bold text-white mb-2 relative z-10">Quiz Completed!</h2>
                    <div className="text-7xl font-black text-white mb-2 relative z-10 tracking-tight">
                        {Math.round((score / questions.length) * 100)}%
                    </div>
                    <p className="text-emerald-100 text-lg relative z-10 mb-6">
                        You scored {score} out of {questions.length} questions correct.
                    </p>
                    <button 
                        onClick={() => { setQuestions([]); setTopic(''); setIsSubmitted(false); }}
                        className="relative z-10 px-8 py-3 bg-white text-teal-700 font-bold rounded-full shadow-lg hover:bg-teal-50 transition-colors transform hover:scale-105 duration-200"
                    >
                        Start New Quiz
                    </button>
                 </div>
              )}

              {/* Header for Quiz */}
              {!isSubmitted && (
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <h2 className="text-2xl font-bold text-white">
                        Quiz on: <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-violet-400">{topic}</span>
                    </h2>
                    <div className="flex items-center gap-3">
                        <button onClick={() => setQuestions([])} className="text-sm text-pink-400 hover:text-pink-300 transition-colors">
                            Cancel & Exit
                        </button>
                        <span className="bg-slate-800 px-3 py-1 rounded-full text-xs text-slate-400 font-mono">
                            {Object.keys(userAnswers).length} / {questions.length} Answered
                        </span>
                    </div>
                  </div>
              )}
            
            {/* Questions List */}
            {questions.map((q, index) => (
              <div 
                key={index} 
                className={`bg-[#192237] p-6 rounded-2xl mb-6 transition-all duration-300 border ${
                    isSubmitted 
                    ? (userAnswers[index] === q.correctAnswer 
                        ? 'border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.1)]' 
                        : 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.1)]')
                    : 'border-slate-700/50 hover:border-slate-600'
                }`}
              >
                <div className="flex gap-4 mb-4">
                    <span className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                        isSubmitted 
                        ? (userAnswers[index] === q.correctAnswer ? 'bg-green-500 text-white' : 'bg-red-500 text-white')
                        : 'bg-slate-800 text-slate-400'
                    }`}>
                        {index + 1}
                    </span>
                    <h3 className="text-lg font-semibold text-slate-200 pt-1 leading-relaxed">{q.question}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-12">
                  {q.options.map((option, i) => {
                    const isSelected = userAnswers[index] === option;
                    const isCorrect = option === q.correctAnswer;
                    
                    let buttonClass = "bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750";
                    let icon = null;

                    if (isSubmitted) {
                        if (isCorrect) {
                            buttonClass = "bg-green-900/30 border-green-500 text-green-200";
                            icon = <span className="text-green-400 font-bold">✓</span>;
                        } else if (isSelected && !isCorrect) {
                            buttonClass = "bg-red-900/30 border-red-500 text-red-200";
                            icon = <span className="text-red-400 font-bold">✗</span>;
                        } else {
                            buttonClass = "bg-slate-800/50 border-slate-700/50 text-slate-500 opacity-50";
                        }
                    } else if (isSelected) {
                        buttonClass = "bg-violet-600 border-violet-500 text-white shadow-lg ring-2 ring-violet-500/30 transform scale-[1.01]";
                    }

                    return (
                        <button
                          key={i}
                          onClick={() => handleOptionSelect(index, option)}
                          disabled={isSubmitted}
                          className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center justify-between group ${buttonClass}`}
                        >
                          <span className="font-medium">{option}</span>
                          {icon}
                          {!isSubmitted && isSelected && <div className="w-3 h-3 bg-white rounded-full shadow-sm"></div>}
                        </button>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Submit Button */}
            {!isSubmitted && (
                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleSubmitQuiz}
                        disabled={!allAnswered}
                        className="px-10 py-4 bg-gradient-to-r from-pink-500 to-violet-600 text-white font-bold text-lg rounded-xl shadow-xl shadow-violet-900/20 hover:shadow-violet-900/40 transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none"
                    >
                        {allAnswered ? 'Submit Quiz & View Results' : `Answer ${questions.length - Object.keys(userAnswers).length} more to Submit`}
                    </button>
                </div>
            )}
          </div>
        )}
      </div>

      {/* Fixed Action Buttons */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col gap-4">
          <button onClick={() => onSetView('quiz')} className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-600 transition-transform hover:scale-110">
              <BrainIcon className="w-8 h-8"/>
          </button>
           <button onClick={onNewNote} className="w-16 h-16 bg-gradient-to-br from-pink-500 to-violet-500 rounded-full flex items-center justify-center text-white shadow-lg hover:from-pink-600 hover:to-violet-600 transition-transform hover:scale-110">
               <PlusIcon />
           </button>
      </div>
    </div>
  );
};

export default QuizGenerator;
