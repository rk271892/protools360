import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppWrapper from '../../components/AppWrapper';
import PDFEditorApp from './full-app';
import AboutPDFEditor from './AboutPDFEditor';
import ContactUs from '../../components/ContactUs';

const PDFEditorRoute = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('app'); // 'app', 'about', 'contact'

  return (
    <AppWrapper 
      title="PDF Editor - PDFji Suite" 
      description="Complete PDF tool: Merge, Split, Compress, Sign, Watermark, OCR, Encrypt & more"
      onBack={() => navigate('/')}
      onAbout={() => setCurrentPage('about')}
      onContact={() => setCurrentPage('contact')}
    >
      {currentPage === 'app' && <PDFEditorApp />}
      {currentPage === 'about' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <AboutPDFEditor />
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

export default PDFEditorRoute;
