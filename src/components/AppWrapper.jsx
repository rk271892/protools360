import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { 
  FileText, 
  Download, 
  Image, 
  FileCheck, 
  Command, 
  Home as HomeIcon,
  Info,
  Mail
} from 'lucide-react';

const AppWrapper = ({ children, title, description, onBack, onAbout, onContact }) => {
  return (
    <>
      <Helmet>
        <title>{title} - ProTools360</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={`${title} - ProTools360`} />
        <meta property="og:description" content={description} />
      </Helmet>
      
      <div className="fixed inset-0 bg-[#050506] text-white flex flex-col overflow-hidden">
        {/* Navbar with Menu */}
        <div className="sticky top-0 z-[9999] bg-[#0c0c0e]/80 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center justify-end gap-2 px-4 py-2">
            <button
              onClick={onAbout}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/15 border border-white/10 rounded-lg flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-all"
              title="About This App"
            >
              <Info size={14} />
              About
            </button>
            <button
              onClick={onContact}
              className="px-3 py-1.5 bg-white/5 hover:bg-white/15 border border-white/10 rounded-lg flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-all"
              title="Contact Us"
            >
              <Mail size={14} />
              Contact
            </button>
            <button
              onClick={onBack}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider transition-all"
              title="Back to Home"
            >
              <HomeIcon size={14} />
              Home
            </button>
          </div>
        </div>

        <div className="flex-1 w-full h-full overflow-auto">
          {children}
        </div>
      </div>
    </>
  );
};

export default AppWrapper;
