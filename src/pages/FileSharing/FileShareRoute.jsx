import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppWrapper from '../../components/AppWrapper';
import FileShareApp from './full-app';
import AboutFileSharing from './AboutFileSharing';
import ContactUs from '../../components/ContactUs';

const FileShareRoute = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('app'); // 'app', 'about', 'contact'

  return (
    <AppWrapper 
      title="File Sharing - P2P Transfer" 
      description="Secure peer-to-peer file sharing with end-to-end encryption and NITRO compression"
      onBack={() => navigate('/')}
      onAbout={() => setCurrentPage('about')}
      onContact={() => setCurrentPage('contact')}
    >
      {currentPage === 'app' && <FileShareApp />}
      {currentPage === 'about' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <AboutFileSharing />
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

export default FileShareRoute;
