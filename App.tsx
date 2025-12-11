import React, { useState, useEffect } from 'react';
import { Activity, Ruler, Weight, ArrowRight, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Chat } from '@google/genai';

import { getBMIAnalysis, createChatSession } from './services/geminiService';
import BMIResultCard from './components/BMIResultCard';
import ChatBot from './components/ChatBot';
import { BMIResult, UserStats } from './types';

function App() {
  const [stats, setStats] = useState<UserStats>({ weight: '', height: '' });
  const [result, setResult] = useState<BMIResult | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [chatSession, setChatSession] = useState<Chat | null>(null);

  // Auto-scroll to analysis when available
  useEffect(() => {
    if (result) {
      const element = document.getElementById('results-section');
      if (element) element.scrollIntoView({ behavior: 'smooth' });
    }
  }, [result]);

  const calculateBMI = async () => {
    const weightVal = parseFloat(stats.weight);
    const heightVal = parseFloat(stats.height);

    if (isNaN(weightVal) || isNaN(heightVal) || heightVal === 0) return;

    // BMI Formula: weight (kg) / (height (m))^2
    const heightInMeters = heightVal / 100;
    const bmiValue = weightVal / (heightInMeters * heightInMeters);

    let category: BMIResult['category'] = 'نرمال';
    let color = 'bg-green-500';

    if (bmiValue < 18.5) {
      category = 'کم‌وزن';
      color = 'bg-blue-400';
    } else if (bmiValue >= 18.5 && bmiValue < 25) {
      category = 'نرمال';
      color = 'bg-green-500';
    } else if (bmiValue >= 25 && bmiValue < 30) {
      category = 'اضافه وزن';
      color = 'bg-yellow-500';
    } else {
      category = 'چاق';
      color = 'bg-red-500';
    }

    const newResult: BMIResult = {
      value: bmiValue,
      category,
      color,
    };

    setResult(newResult);
    
    // Initialize Analysis and Chat
    setIsAnalyzing(true);
    setAnalysis('');

    // Start Analysis
    getBMIAnalysis(bmiValue, weightVal, heightVal).then((text) => {
      setAnalysis(text);
      setIsAnalyzing(false);
    });

    // Initialize Chat Session with context
    const context = `User BMI: ${bmiValue.toFixed(2)}, Category: ${category}, Weight: ${weightVal}kg, Height: ${heightVal}cm.`;
    const chat = createChatSession(context);
    setChatSession(chat);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    // Only allow numbers
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setStats((prev) => ({ ...prev, [name]: value }));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
              <Activity size={24} />
            </div>
            <h1 className="text-xl font-bold text-slate-800">بی ام آی پلاس</h1>
          </div>
          <div className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            نسخه ۲.۰ هوشمند
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8 space-y-8">
        
        {/* Intro Text */}
        {!result && (
          <div className="text-center py-10 space-y-4">
            <h2 className="text-3xl font-extrabold text-slate-900 leading-tight">
              سلامتی شما، <br/>
              <span className="text-indigo-600">اولویت ماست</span>
            </h2>
            <p className="text-slate-600 max-w-md mx-auto">
              با وارد کردن قد و وزن خود، نه تنها شاخص توده بدنی را محاسبه کنید، بلکه از هوش مصنوعی توصیه‌های اختصاصی دریافت کنید.
            </p>
          </div>
        )}

        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-lg p-6 border border-slate-100">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Height Input */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Ruler size={18} className="text-indigo-500" />
                قد (سانتیمتر)
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  name="height"
                  value={stats.height}
                  onChange={handleInputChange}
                  placeholder="مثال: ۱۷۵"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
            </div>

            {/* Weight Input */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Weight size={18} className="text-indigo-500" />
                وزن (کیلوگرم)
              </label>
              <div className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  name="weight"
                  value={stats.weight}
                  onChange={handleInputChange}
                  placeholder="مثال: ۷۰"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-lg font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-300"
                />
              </div>
            </div>
          </div>

          <button
            onClick={calculateBMI}
            disabled={!stats.weight || !stats.height}
            className={`w-full mt-8 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
              !stats.weight || !stats.height
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-500/30'
            }`}
          >
            محاسبه و تحلیل هوشمند
            <ArrowRight size={20} className="rtl:rotate-180" />
          </button>
        </div>

        {/* Results Section */}
        {result && (
          <div id="results-section" className="space-y-6 animate-fade-in-up">
            
            <BMIResultCard result={result} />

            {/* Analysis Card */}
            <div className="bg-gradient-to-br from-indigo-50 to-white rounded-2xl shadow-lg border border-indigo-100 overflow-hidden">
              <div className="bg-indigo-100/50 p-4 border-b border-indigo-100 flex items-center gap-2">
                <Info size={20} className="text-indigo-600" />
                <h3 className="font-bold text-indigo-900">تحلیل هوشمند وضعیت شما</h3>
              </div>
              
              <div className="p-6">
                {isAnalyzing ? (
                  <div className="flex flex-col items-center justify-center py-8 text-indigo-400">
                    <Loader2 size={32} className="animate-spin mb-3" />
                    <p className="text-sm font-medium animate-pulse">در حال تحلیل داده‌های شما توسط Gemini...</p>
                  </div>
                ) : (
                  <div className="prose prose-indigo prose-sm sm:prose-base max-w-none text-slate-700 leading-relaxed">
                    <ReactMarkdown>{analysis}</ReactMarkdown>
                  </div>
                )}
              </div>
            </div>

            {/* Chat Bot Section */}
            <div className="pt-4">
               <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <span className="w-2 h-6 bg-indigo-600 rounded-full inline-block"></span>
                 گفتگو با مربی هوشمند
               </h3>
               <p className="text-sm text-slate-500 mb-4">
                 سوالات بیشتری دارید؟ درباره رژیم غذایی یا برنامه ورزشی مناسب خود بپرسید.
               </p>
               <ChatBot chatSession={chatSession} />
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

export default App;
