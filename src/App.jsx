import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import VideoDownloaderApp from './pages/VideoDownloader';
import CalculatorApp from './pages/Calculator';
import PDFEditorApp from './pages/PDFEditor';
import FileShareApp from './pages/FileSharing';
import PhotoEditorApp from './pages/PhotoEditor';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import Contact from './pages/Contact';
import AdSense from './components/AdSense';
import { 
  FileText, 
  Download, 
  Image, 
  FileCheck, 
  ExternalLink, 
  Settings, 
  Bell, 
  Cpu, 
  Command, 
  Activity, 
  Mail, 
  Info, 
  Shield, 
  Zap, 
  Globe, 
  Github, 
  Twitter,
  Linkedin,
  RotateCw,
  Orbit,
  ChevronRight,
  Menu,
  X,
  ArrowRight,
  Home as HomeIcon
} from 'lucide-react';

const App = () => {
  const [activeApp, setActiveApp] = useState(null);
  const [activeNav, setActiveNav] = useState('Home');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredNavItem, setHoveredNavItem] = useState(null);
  const [currentView, setCurrentView] = useState('home'); // 'home', 'fileSharing', 'videoDownloader', etc.

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => {
      clearInterval(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleNavClick = useCallback((link) => {
    setActiveNav(link);
    setMobileMenuOpen(false);
    if (link === 'Home') {
      setCurrentView('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const openApp = useCallback((appView) => {
    setCurrentView(appView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const apps = [
    {
      id: 1,
      title: "File Sharing",
      description: "Secure peer-to-peer file sharing with end-to-end encryption. Share files instantly without size limits.",
      icon: FileText,
      accent: "blue",
      view: "fileSharing",
      features: ["E2E Encrypted", "Fast Transfer", "No Limits"],
      color: "from-blue-500/20 to-blue-600/5",
      border: "group-hover:border-blue-500/40",
      glow: "shadow-blue-500/10"
    },
    {
      id: 2,
      title: "Video Downloader",
      description: "Download videos from popular platforms with a single URL. High-quality downloads made simple.",
      icon: Download,
      accent: "violet",
      view: "videoDownloader",
      features: ["HD Quality", "Fast Download", "Multi-Platform"],
      color: "from-violet-500/20 to-violet-600/5",
      border: "group-hover:border-violet-500/40",
      glow: "shadow-violet-500/10"
    },
    {
      id: 3,
      title: "Photo Editor",
      description: "Professional photo editing tools in your browser. Crop, resize, filter, and enhance images instantly.",
      icon: Image,
      accent: "emerald",
      view: "photoEditor",
      features: ["AI Tools", "Filters", "Batch Edit"],
      color: "from-emerald-500/20 to-emerald-600/5",
      border: "group-hover:border-emerald-500/40",
      glow: "shadow-emerald-500/10"
    },
    {
      id: 4,
      title: "PDF Editor",
      description: "Create, edit, and merge PDF documents. Convert images to PDF and optimize file sizes.",
      icon: FileCheck,
      accent: "amber",
      view: "pdfEditor",
      features: ["Merge PDFs", "Convert Files", "Compress"],
      color: "from-amber-500/20 to-amber-600/5",
      border: "group-hover:border-amber-500/40",
      glow: "shadow-amber-500/10"
    },
    {
      id: 5,
      title: "Calculator",
      description: "Advanced scientific calculator with multiple modes. Perfect for students, engineers, and professionals.",
      icon: Command,
      accent: "pink",
      view: "calculator",
      features: ["Scientific", "Programmable", "History"],
      color: "from-pink-500/20 to-pink-600/5",
      border: "group-hover:border-pink-500/40",
      glow: "shadow-pink-500/10"
    }
  ];

  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  // If an app is open, show full-screen app view
  if (currentView !== 'home') {
    const renderApp = () => {
      switch (currentView) {
        case 'fileSharing':
          return <FileShareApp />;
        case 'videoDownloader':
          return <VideoDownloaderApp />;
        case 'photoEditor':
          return <PhotoEditorApp />;
        case 'pdfEditor':
          return <BrowserRouter><PDFEditorApp /></BrowserRouter>;
        case 'calculator':
          return <BrowserRouter><CalculatorApp /></BrowserRouter>;
        case 'privacy':
          return <PrivacyPolicy />;
        case 'terms':
          return <TermsOfService />;
        case 'contact':
          return <Contact />;
        default:
          return null;
      }
    };

    return (
      <div className="fixed inset-0 bg-[#050506] text-white flex flex-col overflow-hidden">
        <button
          onClick={() => setCurrentView('home')}
          className="fixed top-4 left-4 z-50 px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-lg flex items-center gap-2 text-sm font-bold uppercase tracking-wider transition-all backdrop-blur-md"
        >
          <HomeIcon size={18} />
          Back to Home
        </button>

        <div className="flex-1 w-full h-full overflow-auto">
          {renderApp()}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#050506] text-[#e2e2e4] font-sans flex flex-col select-none relative pb-32">
      {/* SEO Meta Tags */}
      <Helmet>
        <title>ProTools360 - Free Online Tools Suite | 5+ Essential Web Utilities</title>
        <meta name="description" content="Access powerful free online tools including secure file sharing, video downloader, photo editor, PDF editor, and scientific calculator. No installation, fast, and private." />
      </Helmet>
      
      {/* 360 Background Elements */}
      <div className="fixed top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-600/5 blur-[160px] rounded-full pointer-events-none z-0" />
      <div className="fixed bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-violet-600/5 blur-[160px] rounded-full pointer-events-none z-0" />

      {/* Sticky Header */}
      <header className={`h-20 w-full border-b sticky top-0 z-[100] transition-all duration-300 px-4 md:px-8 flex items-center justify-between
        ${scrolled ? 'bg-[#050506]/95 border-white/10 backdrop-blur-md shadow-2xl' : 'bg-transparent border-white/5 backdrop-blur-sm'}
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 group cursor-pointer hover:opacity-80 transition-opacity" onClick={() => handleNavClick('Home')}>
          <div className="w-10 h-10 bg-gradient-to-tr from-zinc-100 to-zinc-400 rounded-full flex items-center justify-center shadow-lg group-hover:rotate-[360deg] transition-all duration-1000">
            <RotateCw className="w-6 h-6 text-black" />
          </div>
          <div className="flex flex-col hidden sm:block">
            <span className="text-xl font-black tracking-tighter leading-none">ProTools360</span>
            <span className="text-[8px] font-bold uppercase tracking-[0.4em] text-zinc-500">Utility Suite</span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-10">
          {['Home', 'Apps', 'About Us', 'Contact Us'].map((link) => (
            <button
              key={link}
              onMouseEnter={() => setHoveredNavItem(link)}
              onMouseLeave={() => setHoveredNavItem(null)}
              onClick={() => handleNavClick(link)}
              className={`text-xs font-bold uppercase tracking-[0.15em] transition-all duration-300 relative py-2 group
                ${activeNav === link ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}
              `}
              aria-label={`Navigate to ${link}`}
            >
              {link}
              {activeNav === link && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-white via-white to-transparent rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
              )}
              {hoveredNavItem === link && activeNav !== link && (
                <div className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-zinc-600 to-transparent rounded-full" />
              )}
            </button>
          ))}
        </nav>
        
        {/* Right Actions */}
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/10">
             <Orbit size={13} className="text-green-500 animate-spin-slow flex-shrink-0" />
             <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest leading-none">Live</span>
          </div>
          <button 
            className="px-5 py-2 bg-white text-black rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-zinc-200 hover:shadow-xl transition-all active:scale-95 shadow-white/10"
            aria-label="Get Pro subscription"
          >
            Get Pro
          </button>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden w-10 h-10 rounded-lg border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/20 transition-all"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/5 bg-[#050506]/95 backdrop-blur-md px-4 py-4 animate-in slide-in-from-top-4 duration-200">
          <nav className="flex flex-col gap-3">
            {['Home', 'Apps', 'About Us', 'Contact Us'].map((link) => (
              <button
                key={link}
                onClick={() => handleNavClick(link)}
                className={`text-left px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-[0.1em] transition-all
                  ${activeNav === link 
                    ? 'bg-white/10 text-white border border-white/20' 
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'}
                `}
              >
                {link}
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Hero Section */}
      <section className="pt-16 md:pt-20 pb-12 md:pb-16 px-4 md:px-8 flex flex-col items-center justify-center text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3 md:px-4 py-1.5 md:py-2 bg-gradient-to-r from-white/5 to-white/10 border border-white/10 rounded-full mb-4 md:mb-6 hover:border-white/20 transition-all">
            <Zap className="w-3 md:w-3.5 h-3 md:h-3.5 text-amber-400 animate-pulse flex-shrink-0" />
            <span className="text-[10px] md:text-xs uppercase tracking-[0.2em] md:tracking-[0.25em] font-bold text-zinc-400">High-Performance Tools</span>
        </div>
        
        <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-tighter uppercase mb-4 md:mb-6 leading-[0.95] max-w-4xl px-2">
          Essential Web <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-300 to-zinc-600 italic">Utilities</span>
        </h1>
        
        <p className="max-w-2xl text-zinc-400 text-xs sm:text-sm md:text-base leading-relaxed font-medium mb-6 md:mb-8 px-4">
          A curated suite of lightweight web tools — secure file sharing, video downloads, photo editor, PDF editor, and more — all in one easy place. <span className="text-white font-semibold">Fast, private, and simple.</span>
        </p>

        <button 
          onClick={() => handleNavClick('Apps')}
          className="inline-flex items-center gap-2 md:gap-3 px-6 md:px-8 py-2.5 md:py-3 bg-white text-black rounded-lg md:rounded-xl font-bold uppercase text-xs md:text-sm tracking-wider hover:bg-zinc-100 hover:shadow-2xl transition-all active:scale-95 shadow-xl"
          aria-label="Explore our apps"
        >
          Explore Apps <ArrowRight size={16} className="md:w-[18px] md:h-[18px] group-hover:translate-x-1 transition-transform" />
        </button>

        {/* AdSense - Top Banner */}
        <div className="w-full max-w-4xl mt-12">
          <AdSense format="horizontal" style={{minHeight: '90px'}} />
        </div>
      </section>

      {/* Main Content: Apps / About / Contact */}
      <main className="w-full px-4 md:px-8 lg:px-12 xl:px-16 py-8 z-10">
        {activeNav === 'About Us' && (
          <section className="max-w-6xl mx-auto p-6 md:p-12 bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl animate-in fade-in duration-300">
            <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">About ProTools360</h2>
            <p className="text-zinc-300 text-lg leading-relaxed mb-6 font-medium">
              ProTools360 is a suite of powerful, easy-to-use web utilities designed to streamline your digital workflow. From secure file sharing to advanced content creation, we've built each tool with simplicity, privacy, and performance in mind.
            </p>
            <p className="text-zinc-400 leading-relaxed mb-8">
              Our mission is to empower creators, developers, and everyday users with accessible tools that respect your privacy while delivering professional-grade results.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12 pt-8 border-t border-white/5">
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
                <div className="text-3xl font-black text-white mb-2">8+</div>
                <p className="text-sm text-zinc-400">Professional Tools</p>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
                <div className="text-3xl font-black text-white mb-2">100%</div>
                <p className="text-sm text-zinc-400">Private & Secure</p>
              </div>
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all">
                <div className="text-3xl font-black text-white mb-2">Zero</div>
                <p className="text-sm text-zinc-400">Ads or Tracking</p>
              </div>
            </div>

            <p className="text-zinc-500 text-sm mt-12">
              Questions or partnerships? <a href="mailto:rk271892@gmail.com" className="text-white font-semibold hover:underline">Get in touch</a>
            </p>
          </section>
        )}

        {activeNav === 'Contact Us' && (
          <div className="max-w-5xl mx-auto animate-in fade-in duration-300">
            <Contact />
          </div>
        )}

        {(activeNav === 'Apps' || activeNav === 'Home') && (
          <div>
            <div className="mb-8 md:mb-12">
              <h2 className="text-xl md:text-3xl lg:text-4xl font-black uppercase tracking-tight mb-2">Featured Tools</h2>
              <p className="text-zinc-500 text-xs md:text-sm lg:text-base">Professional utilities designed for creators and developers</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              {apps.map((app) => {
                const AppIcon = app.icon;
                return (
                  <article
                    key={app.id}
                    onClick={() => openApp(app.view)}
                    onMouseEnter={() => setActiveApp(app.id)}
                    onMouseLeave={() => setActiveApp(null)}
                    className={`group relative bg-gradient-to-br border p-6 md:p-8 rounded-2xl flex flex-col transition-all duration-500 cursor-pointer overflow-hidden h-full hover:shadow-2xl
                      ${activeApp === app.id 
                        ? `${app.color} ${app.border} -translate-y-2 shadow-xl ${app.glow}` 
                        : 'from-white/5 to-white/[0.02] border-white/10 bg-opacity-50 opacity-80 hover:opacity-100 hover:border-white/20'}
                    `}
                    aria-label={`Open ${app.title}`}
                  >
                    <span className="absolute -top-6 -right-6 text-6xl md:text-7xl font-black text-white/[0.03] pointer-events-none group-hover:text-white/[0.05] transition-colors">
                      {app.id}
                    </span>

                    <div className={`w-14 h-14 md:w-16 md:h-16 rounded-2xl border flex items-center justify-center mb-6 transition-all duration-500 flex-shrink-0
                      ${activeApp === app.id ? 'bg-white text-black border-white shadow-xl scale-110' : 'bg-white/10 border-white/20 text-zinc-500 group-hover:text-white'}
                    `}>
                      <AppIcon className="w-6 h-6 md:w-7 md:h-7" />
                    </div>

                    <h3 className="text-lg md:text-xl font-bold tracking-tight uppercase mb-3 group-hover:text-white transition-colors leading-tight">{app.title}</h3>
                    
                    <p className="text-xs md:text-sm text-zinc-500 leading-relaxed font-medium group-hover:text-zinc-300 transition-colors mb-4 flex-grow">
                      {app.description}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-6">
                        {app.features.map((feature, i) => (
                            <span key={i} className="text-[7px] md:text-[8px] px-2 py-1 bg-white/10 rounded-full border border-white/10 uppercase tracking-widest font-bold text-zinc-600 group-hover:text-zinc-400 transition-colors">
                                {feature}
                            </span>
                        ))}
                    </div>

                    <div className="mt-auto pt-4 border-t border-white/10 flex items-center justify-between">
                      <span className="text-[9px] md:text-[10px] font-bold text-zinc-600 group-hover:text-zinc-400 transition-colors uppercase tracking-widest">v2.0</span>
                      <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center transition-all duration-500 flex-shrink-0
                          ${activeApp === app.id ? 'bg-white text-black scale-100 opacity-100' : 'bg-white/5 text-white scale-75 opacity-0'}
                        `}>
                          <ExternalLink size={18} />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* AdSense - Between Tools and Features */}
            <div className="w-full max-w-6xl mx-auto my-16">
              <AdSense format="horizontal" style={{minHeight: '120px'}} />
            </div>
          </div>
        )}
      </main>

      {/* Core Features Section */}
      <section className="w-full px-4 md:px-8 lg:px-12 xl:px-16 py-8 mt-24 md:mt-32 z-10">
        <div className="flex flex-col items-center mb-12 md:mb-16">
            <span className="text-[10px] md:text-xs font-bold uppercase tracking-[0.3em] md:tracking-[0.4em] text-zinc-600 mb-3 md:mb-4">Why Choose Us</span>
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-black uppercase tracking-tight text-center max-w-2xl px-4">Why Our Tools Stand Out</h2>
            <p className="text-zinc-500 text-xs md:text-sm lg:text-base mt-3 md:mt-4 max-w-xl text-center px-4">Built with modern standards for speed, security, and simplicity</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-12 border-t border-white/5">
            <div className="flex flex-col gap-6 text-center md:text-left group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto md:mx-0 shadow-xl group-hover:border-blue-500/50 group-hover:bg-blue-500/10 transition-all">
                    <Shield className="w-7 h-7 text-zinc-400 group-hover:text-blue-400 transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight italic mb-2">Privacy First</h3>
                  <p className="text-xs md:text-sm text-zinc-500 leading-relaxed font-medium group-hover:text-zinc-400 transition-colors">
                      No tracking, no ads, no data collection. Your privacy is our priority. All data is encrypted and processed locally.
                  </p>
                </div>
            </div>

            <div className="flex flex-col gap-6 text-center md:text-left group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto md:mx-0 shadow-xl group-hover:border-violet-500/50 group-hover:bg-violet-500/10 transition-all">
                    <Zap className="w-7 h-7 text-zinc-400 group-hover:text-violet-400 transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight italic mb-2">Lightning Fast</h3>
                  <p className="text-xs md:text-sm text-zinc-500 leading-relaxed font-medium group-hover:text-zinc-400 transition-colors">
                      Optimized for speed. Our tools work instantly in your browser without complex installs or configurations.
                  </p>
                </div>
            </div>

            <div className="flex flex-col gap-6 text-center md:text-left group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto md:mx-0 shadow-xl group-hover:border-emerald-500/50 group-hover:bg-emerald-500/10 transition-all">
                    <Globe className="w-7 h-7 text-zinc-400 group-hover:text-emerald-400 transition-colors" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold uppercase tracking-tight italic mb-2">Always Available</h3>
                  <p className="text-xs md:text-sm text-zinc-500 leading-relaxed font-medium group-hover:text-zinc-400 transition-colors">
                      Works on any device, anywhere. No installations needed — just open your browser and start creating.
                  </p>
                </div>
            </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-white/5 px-4 md:px-8 lg:px-12 xl:px-16 py-8 md:py-16 bg-[#030304] z-10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-16">
            {/* Brand Section */}
            <div className="col-span-1 md:col-span-2 space-y-8">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white text-black flex items-center justify-center font-black rounded-full rotate-45 group hover:rotate-[225deg] transition-all duration-700 flex-shrink-0">
                        <RotateCw size={24} />
                    </div>
                    <div>
                        <span className="text-2xl font-black tracking-tighter block uppercase leading-none">ProTools360</span>
                        <span className="text-xs text-zinc-600 font-bold uppercase tracking-[0.4em] mt-2 block">Essential Web Tools</span>
                    </div>
                </div>
                
                <p className="text-sm text-zinc-500 max-w-md leading-relaxed font-medium">
                  A suite of intuitive, browser-based tools for modern creators — file sharing, video downloads, photo editing, PDF editing, and more. All free, all private, all essential.
                </p>

                <div className="space-y-3 text-sm text-zinc-400">
                  <div className="hover:text-white transition-colors">
                    <a href="mailto:rk271892@gmail.com" className="inline-flex items-center gap-2 font-medium">
                      <Mail size={16} /> rk271892@gmail.com
                    </a>
                  </div>
                  <div className="hover:text-white transition-colors">
                    <a href="https://www.linkedin.com/in/rahul-kumar-197225147" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 font-medium">
                      <Linkedin size={16} /> Connect on LinkedIn
                    </a>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <a href="#" className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-zinc-500 hover:shadow-lg" aria-label="GitHub">
                    <Github size={19} />
                  </a>
                  <a href="#" className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-zinc-500 hover:shadow-lg" aria-label="Twitter">
                    <Twitter size={19} />
                  </a>
                  <a href="mailto:rk271892@gmail.com" className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-zinc-500 hover:shadow-lg" aria-label="Email">
                    <Mail size={19} />
                  </a>
                  <a href="https://www.linkedin.com/in/rahul-kumar-197225147" target="_blank" rel="noreferrer" className="w-11 h-11 rounded-xl border border-white/10 flex items-center justify-center hover:bg-white hover:text-black hover:border-white transition-all duration-300 text-zinc-500 hover:shadow-lg" aria-label="LinkedIn">
                    <Linkedin size={19} />
                  </a>
                </div>
            </div>
            
            {/* Tools Navigation */}
            <div className="flex flex-col gap-6">
              <h5 className="text-xs font-bold uppercase tracking-[0.3em] text-white">Tools</h5>
              <ul className="space-y-3">
                {['File Sharing', 'Video Downloader', 'Photo Editor', 'PDF Editor', 'Image Optimizer', 'Batch Converter', 'Metadata Tools', 'Link Grabber'].map((tool) => (
                  <li key={tool} className="hover:text-white text-zinc-500 transition-colors flex items-center gap-2 group cursor-pointer text-xs font-bold uppercase tracking-[0.15em]">
                    <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform flex-shrink-0" />
                    <button onClick={() => handleNavClick('Apps')} className="text-inherit hover:text-white">
                      {tool}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Resources & Legal */}
            <div className="flex flex-col gap-6">
              <h5 className="text-xs font-bold uppercase tracking-[0.3em] text-white">Resources</h5>
              <ul className="space-y-3 text-zinc-500 text-xs font-bold uppercase tracking-[0.15em]">
                <li className="hover:text-white cursor-pointer transition-colors">
                  <button onClick={() => handleNavClick('About Us')}>About Us</button>
                </li>
                <li className="hover:text-white cursor-pointer transition-colors">
                  <button onClick={() => setCurrentView('terms')}>Terms of Service</button>
                </li>
                <li className="hover:text-white cursor-pointer transition-colors">
                  <button onClick={() => setCurrentView('privacy')}>Privacy Policy</button>
                </li>
                <li className="hover:text-white cursor-pointer transition-colors">
                  <button onClick={() => setCurrentView('contact')}>Contact</button>
                </li>
              </ul>
            </div>
        </div>
        
        {/* Bottom Footer */}
        <div className="mt-16 md:mt-24 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-xs">
          <span className="text-zinc-700 font-mono tracking-tighter uppercase font-bold">© 2026 ProTools360 · Made with <span className="text-red-500">❤</span></span>
          <div className="flex items-center gap-8 text-zinc-600 font-mono">
              <div className="flex items-center gap-2 hover:text-zinc-400 transition-colors">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="font-bold tracking-widest uppercase text-[8px]">System Online</span>
              </div>
              <div className="flex items-center gap-2 hover:text-zinc-400 transition-colors">
                  <span className="font-bold tracking-widest text-[8px] uppercase">Time:</span>
                  <span className="text-white font-semibold">{formattedTime}</span>
              </div>
          </div>
        </div>
      </footer>

      {/* Floating Dock - Improved */}
      <div className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-10 duration-700 max-w-[95vw]">
        <div className="bg-[#0c0c0e]/70 backdrop-blur-2xl border border-white/10 p-2 md:p-3 rounded-full flex items-center gap-1.5 md:gap-2 shadow-2xl overflow-x-auto">
          {/* App Icons */}
          <div className="flex gap-2">
            {apps.map((app) => {
              const DockIcon = app.icon;
              return (
                <button
                  key={app.id}
                  onClick={() => openApp(app.view)}
                  onMouseEnter={() => setActiveApp(app.id)}
                  onMouseLeave={() => setActiveApp(null)}
                  className={`relative group transition-all duration-300
                  ${activeApp === app.id ? 'scale-125 -translate-y-2' : 'hover:scale-110 hover:-translate-y-1'}
                `}
                  title={app.title}
                  aria-label={`Open ${app.title}`}
                >
                  <div 
                    className={`w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center transition-all duration-300
                    ${activeApp === app.id ? 'bg-white text-black shadow-lg ring-2 ring-white/20 scale-100' : 'bg-white/10 text-zinc-400 hover:bg-white/20 hover:text-white'}
                  `}
                  >
                    <DockIcon size={18} className="md:w-5 md:h-5" />
                  </div>

                  {/* Tooltip */}
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-[#0c0c0e] border border-white/20 text-[10px] rounded-md opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100 whitespace-nowrap pointer-events-none font-bold uppercase tracking-[0.1em] shadow-lg">
                    {app.title}
                  </div>

                  {/* Activity Indicator */}
                  {activeApp === app.id && (
                    <div className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]`} />
                  )}
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="w-px h-6 md:h-8 bg-white/10 mx-1" />

          {/* Action Buttons */}
          <div className="flex gap-1.5 md:gap-2">
            <button 
              onClick={() => handleNavClick('About Us')}
              className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center bg-white/10 text-zinc-400 hover:bg-white/20 hover:text-white transition-all"
              title="About Us"
              aria-label="About Us"
            >
              <Info size={18} className="md:w-5 md:h-5" />
            </button>
            <a 
              href="mailto:rk271892@gmail.com"
              className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl flex items-center justify-center bg-white/10 text-zinc-400 hover:bg-white/20 hover:text-white transition-all"
              title="Contact"
              aria-label="Contact Us"
            >
              <Mail size={18} className="md:w-5 md:h-5" />
            </a>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 8s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default App;