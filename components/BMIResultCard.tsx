import React from 'react';
import { BMIResult } from '../types';

interface BMIResultCardProps {
  result: BMIResult;
}

const BMIResultCard: React.FC<BMIResultCardProps> = ({ result }) => {
  // Calculate percentage position for the marker (15 to 40 range approx for visual)
  // Min BMI visual: 15, Max BMI visual: 40
  const percentage = Math.min(Math.max(((result.value - 15) / (40 - 15)) * 100, 0), 100);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 transform transition-all duration-500 hover:shadow-xl border border-slate-100">
      <h2 className="text-xl font-bold text-slate-800 mb-4 text-center">نتایج محاسبه</h2>
      
      <div className="flex flex-col items-center justify-center mb-6">
        <span className="text-5xl font-extrabold text-slate-900 mb-2">
          {result.value.toFixed(1)}
        </span>
        <span className={`px-4 py-1 rounded-full text-white font-medium text-sm ${result.color}`}>
          {result.category}
        </span>
      </div>

      {/* Visual Bar */}
      <div className="relative w-full h-4 bg-slate-200 rounded-full mb-2 overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-0 bottom-0 right-0 w-full h-full flex flex-row-reverse opacity-80">
          <div className="w-[14%] h-full bg-blue-400" title="کم‌وزن"></div>
          <div className="w-[26%] h-full bg-green-500" title="نرمال"></div>
          <div className="w-[20%] h-full bg-yellow-400" title="اضافه وزن"></div>
          <div className="w-[40%] h-full bg-red-500" title="چاق"></div>
        </div>
      </div>
      
      {/* Marker */}
      <div className="relative w-full h-4 -mt-6 mb-8">
         <div 
           className="absolute w-4 h-4 bg-white border-2 border-slate-800 rounded-full shadow-md transition-all duration-1000 ease-out"
           style={{ right: `${percentage}%`, transform: 'translateX(50%)' }}
         >
            <div className="absolute -top-7 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white text-[10px] py-0.5 px-1.5 rounded opacity-90 whitespace-nowrap">
              شما
            </div>
         </div>
      </div>

      <div className="flex justify-between text-xs text-slate-400 px-1">
        <span>۱۵</span>
        <span>۱۸.۵</span>
        <span>۲۵</span>
        <span>۳۰</span>
        <span>۴۰</span>
      </div>
    </div>
  );
};

export default BMIResultCard;
