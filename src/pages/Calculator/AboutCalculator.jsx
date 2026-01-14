import React from 'react';

const AboutCalculator = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Advanced Calculator</h1>
        <div className="space-y-6 text-zinc-400 text-sm md:text-base leading-relaxed">
          <p>
            A <span className="text-white font-bold">professional-grade calculator suite</span> with 18+ specialized tools designed for students, engineers, and professionals.
          </p>
          <p>
            Whether you need <span className="text-white font-semibold">scientific calculations, financial analysis, health metrics, or unit conversions</span>, this calculator has you covered.
          </p>
          <p>
            <span className="text-white font-semibold">Features:</span>
          </p>
          <ul className="space-y-3 text-left max-w-2xl mx-auto">
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Scientific Mode:</span> Advanced mathematical functions and operations</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Financial Tools:</span> Loan, SIP, GST, and currency calculators</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Health Metrics:</span> BMI, BMR, and age calculations</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Unit Converter:</span> Length, weight, temperature, and more</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">History Tracking:</span> Save and reuse your calculations</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutCalculator;
