import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppWrapper from '../../components/AppWrapper';
import CalculatorApp from './full-app';
import AboutCalculator from './AboutCalculator';
import ContactUs from '../../components/ContactUs';

const CalculatorRoute = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState('app'); // 'app', 'about', 'contact'

  return (
    <AppWrapper 
      title="Advanced Calculator" 
      description="18+ calculators including scientific, financial, and health tools"
      onBack={() => navigate('/')}
      onAbout={() => setCurrentPage('about')}
      onContact={() => setCurrentPage('contact')}
    >
      {currentPage === 'app' && <CalculatorApp />}
      {currentPage === 'about' && (
        <div>
          <button 
            onClick={() => setCurrentPage('app')}
            className="fixed top-20 left-8 z-[9998] px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg text-sm font-bold uppercase transition-all"
          >
            ← Back to App
          </button>
          <AboutCalculator />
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

export default CalculatorRoute;
