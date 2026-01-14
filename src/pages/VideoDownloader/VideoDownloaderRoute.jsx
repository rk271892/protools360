import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppWrapper from '../../components/AppWrapper';
import VideoDownloaderApp from './full-app';
import AboutVideoDownloader from './AboutVideoDownloader';
import ContactUs from '../../components/ContactUs';

const VideoDownloaderRoute = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('app'); // 'app', 'about', 'contact'

  return (
    <AppWrapper 
      title="Video Downloader" 
      description="Download videos from multiple platforms in various formats and quality options"
      onBack={() => navigate('/')}
      onAbout={() => setCurrentPage('about')}
      onContact={() => setCurrentPage('contact')}
    >
      {currentPage === 'app' && <VideoDownloaderApp />}
      {currentPage === 'about' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <AboutVideoDownloader />
        </div>
      )}
      {currentPage === 'contact' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <ContactUs />
        </div>
      )}
    </AppWrapper>
  );
};

export default VideoDownloaderRoute;
