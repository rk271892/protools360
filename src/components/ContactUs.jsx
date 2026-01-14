import React from 'react';
import { Mail, Linkedin } from 'lucide-react';

const ContactUs = () => {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <div className="max-w-2xl mx-auto py-12 md:py-20 text-center animate-in zoom-in-95 duration-500">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Get in Touch</h1>
        <div className="space-y-8 text-zinc-400 text-sm md:text-base">
          <p className="text-base md:text-lg">
            Have questions, feedback, or need support? I'd love to hear from you. Reach out through any of the channels below.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8">
            <a 
              href="mailto:rk271892@gmail.com"
              className="p-6 border border-white/10 rounded-2xl hover:border-blue-500/50 hover:bg-blue-500/5 transition-all group"
            >
              <Mail className="w-8 h-8 text-blue-400 mb-3 mx-auto group-hover:scale-110 transition-transform" />
              <h3 className="text-white font-bold mb-2 uppercase">Email</h3>
              <p className="text-sm">rk271892@gmail.com</p>
            </a>
            
            <a 
              href="https://www.linkedin.com/in/rahul-kumar-197225147"
              target="_blank"
              rel="noopener noreferrer"
              className="p-6 border border-white/10 rounded-2xl hover:border-blue-400/50 hover:bg-blue-400/5 transition-all group"
            >
              <Linkedin className="w-8 h-8 text-blue-400 mb-3 mx-auto group-hover:scale-110 transition-transform" />
              <h3 className="text-white font-bold mb-2 uppercase">LinkedIn</h3>
              <p className="text-sm">Rahul Kumar</p>
            </a>
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <p className="text-zinc-500 text-xs">
              Response time: Usually within 24 hours<br />
              I read every message and appreciate your feedback.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
