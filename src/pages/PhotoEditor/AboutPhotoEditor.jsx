import React from 'react';

const AboutPhotoEditor = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Photo Editor Studio</h1>
        <div className="space-y-6 text-zinc-400 text-sm md:text-base leading-relaxed">
          <p>
            A <span className="text-white font-bold">professional WebGL-powered image editor</span> with advanced filters, effects, and AI-driven tools for creating stunning visuals.
          </p>
          <p>
            Edit images directly in your browser with real-time preview, no uploads, no data collection. Fast, powerful, and completely private.
          </p>
          <p>
            <span className="text-white font-semibold">Editing Capabilities:</span>
          </p>
          <ul className="space-y-3 text-left max-w-2xl mx-auto">
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">AI Background Removal:</span> Remove backgrounds with AI precision</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">40+ Professional Filters:</span> Vintage, modern, artistic and more</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Crop & Resize:</span> Adjust dimensions and aspect ratios</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Brightness & Contrast:</span> Fine-tune image properties</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Effects & Overlays:</span> Add artistic effects to images</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-emerald-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Batch Processing:</span> Edit multiple images at once</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutPhotoEditor;
