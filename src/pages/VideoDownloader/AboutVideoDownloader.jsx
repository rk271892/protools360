import React from 'react';

const AboutVideoDownloader = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-3xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Video Downloader</h1>
        <div className="space-y-6 text-zinc-400 text-sm md:text-base leading-relaxed">
          <p>
            A <span className="text-white font-bold">powerful video downloading tool</span> that supports multiple platforms and formats, allowing you to save your favorite videos in various quality options.
          </p>
          <p>
            Fast, reliable, and easy to use. Simply paste a video URL and download in seconds. Works with popular platforms and supports multiple audio and video formats.
          </p>
          <p>
            <span className="text-white font-semibold">Supported Features:</span>
          </p>
          <ul className="space-y-3 text-left max-w-2xl mx-auto">
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Multi-Platform Support:</span> YouTube, Twitter, Instagram, and more</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Multiple Quality Options:</span> Download in HD, 4K, or other available resolutions</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Audio Extraction:</span> Download audio only as MP3</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Fast Downloads:</span> Quick processing and download speeds</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">No Registration:</span> Free to use with no account required</span>
            </li>
            <li className="flex gap-3 items-start">
              <span className="text-violet-400 font-bold mt-1">✓</span>
              <span><span className="text-white font-semibold">Privacy Focused:</span> Downloads are processed locally</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AboutVideoDownloader;
