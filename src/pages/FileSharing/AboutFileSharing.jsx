import React from 'react';

const AboutFileSharing = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">File Sharing - P2P Transfer</h1>
        <div className="space-y-6 text-zinc-400 text-sm md:text-base leading-relaxed">
          <p>
            A <span className="text-white font-bold">secure peer-to-peer file sharing solution</span> with end-to-end encryption and direct browser-to-browser transfer technology.
          </p>
          <p>
            Share large files instantly with friends and colleagues. No file size limits, no registration, no third-party servers storing your data. Complete privacy and control.
          </p>
          <p>
            <span className="text-white font-semibold">Security & Performance:</span>
          </p>
          <ul className="space-y-3 text-left max-w-2xl mx-auto">
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">End-to-End Encryption:</span> Military-grade encryption for all transfers</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Direct P2P Connection:</span> No middlemen, no servers, just direct transfer</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Unlimited File Size:</span> Transfer files of any size</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Fast Transfer:</span> Speed depends only on your internet connection</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">NITRO Compression:</span> Automatic compression for faster transfers</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-blue-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">No Account Needed:</span> Anonymous and completely private</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutFileSharing;
