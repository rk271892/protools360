import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppWrapper from '../../components/AppWrapper';
import PhotoEditorApp from './full-app';
import AboutPhotoEditor from './AboutPhotoEditor';
import ContactUs from '../../components/ContactUs';

const PhotoEditorRoute = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('app'); // 'app', 'about', 'contact'

  return (
    <AppWrapper 
      title="ESTUDIO Photo Editor" 
      description="Professional image editing with WebGL shaders, AI filters, text overlay & background removal"
      onBack={() => navigate('/')}
      onAbout={() => setCurrentPage('about')}
      onContact={() => setCurrentPage('contact')}
    >
      {currentPage === 'app' && <PhotoEditorApp />}
      {currentPage === 'about' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <AboutPhotoEditor />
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

export default PhotoEditorRoute;
