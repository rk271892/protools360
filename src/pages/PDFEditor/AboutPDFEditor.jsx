import React from 'react';

const AboutPDFEditor = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">PDF Editor Suite</h1>
        <div className="space-y-6 text-zinc-400 text-sm md:text-base leading-relaxed">
          <p>
            A <span className="text-white font-bold">comprehensive PDF editing solution</span> with 40+ professional tools for document manipulation, conversion, and enhancement.
          </p>
          <p>
            Create, edit, merge, split, and transform PDF documents with ease. No registration required, all processing happens in your browser.
          </p>
          <p>
            <span className="text-white font-semibold">Key Features:</span>
          </p>
          <ul className="space-y-3 text-left max-w-2xl mx-auto">
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Merge & Split:</span> Combine multiple PDFs or extract specific pages</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Image to PDF:</span> Convert images and documents into PDF format</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Compression:</span> Reduce PDF file sizes for easy sharing</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Watermark:</span> Add text and image watermarks to PDFs</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Digital Signatures:</span> Sign and validate PDF documents</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-amber-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Text Extraction:</span> Extract and search text content</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutPDFEditor;
