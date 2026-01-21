import React, { useState } from 'react';
import { 
  Download, 
  Search, 
  ShieldCheck, 
  Youtube, 
  Instagram, 
  Twitter, 
  Facebook, 
  Video, 
  Music,
  CheckCircle2,
  Loader2,
  AlertCircle
} from 'lucide-react';

// Backend API URL - uses environment variable or defaults to localhost
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const App = () => {
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [videoData, setVideoData] = useState(null);
  const [selectedQuality, setSelectedQuality] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState(null);


  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAnalyze = async () => {
    if (!url) return showToast("Please paste a link first", "error");

    setIsAnalyzing(true);
    setVideoData(null);

    try {
      const res = await fetch(`${API_BASE_URL}/info`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      if (!res.ok) throw new Error(`Engine responded ${res.status}`);
      const info = await res.json();
      // Backend should return available formats/qualities. Fallback if not provided.
      const quality = info.formats?.length ? info.formats : (info.quality || ["1080p", "720p", "480p", "MP3"]);
      setVideoData({
        title: info.title || url,
        duration: info.duration || info.duration_string || '00:00',
        quality,
        thumbnail: info.thumbnail || ''
      });
      setSelectedQuality(quality[0]);
      showToast("Link analyzed successfully");
    } catch (err) {
      console.error(err);
      showToast("Failed to analyze link.", "error");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startDownload = () => {
    if (!url || !videoData) return showToast('No analyzed video to download', 'error');

    setDownloading(true);
    setProgress(0);

    // Progress simulation with visible updates
    let currentProgress = 0;
    const progressInterval = setInterval(() => {
      currentProgress += 5;
      if (currentProgress <= 90) {
        setProgress(currentProgress);
        console.log(`📊 Progress update: ${currentProgress}%`);
      } else {
        clearInterval(progressInterval);
      }
    }, 800);

    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/download`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url, format: selectedQuality })
        });
        if (!res.ok) throw new Error(`Download failed: ${res.status}`);

        // Update progress during download stages
        setProgress(92);
        console.log('📊 Progress update: 92%');
        
        // Try to download the returned file as blob
        const disposition = res.headers.get('content-disposition') || '';
        let filename = 'video';
        const match = /filename="?(.*?)"?(;|$)/i.exec(disposition);
        if (match && match[1]) filename = match[1];

        setProgress(95);
        console.log('📊 Progress update: 95%');

        const blob = await res.blob();
        
        setProgress(98);
        console.log('📊 Progress update: 98%');
        
        const urlBlob = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = urlBlob;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(urlBlob);

        clearInterval(progressInterval);
        setProgress(100);
        console.log('✅ Download complete: 100%');
        showToast('Download Complete');
      } catch (err) {
        clearInterval(progressInterval);
        console.error(err);
        showToast('Download failed.', 'error');
      } finally {
        setDownloading(false);
      }
    })();
  };


  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-100 font-sans selection:bg-indigo-500/30">
      {/* Background Blobs */}
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-8 flex justify-between items-center">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
            <Download size={24} className="text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight">Media<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Fetch</span></span>
        </div>
        
        <div />
      </nav>

      <main className="max-w-4xl mx-auto px-6 pt-12 pb-24">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
            High-Speed Downloads, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">Fast & Reliable.</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            A professional utility for downloading high-quality videos from social media platforms.
          </p>
        </div>

        {/* Input Card */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-[32px] p-8 md:p-12 shadow-2xl relative overflow-hidden mb-12">
            <div className="absolute top-0 right-0 p-8 opacity-5">
                <Video size={120} />
            </div>

            <div className="relative group">
                <input 
                    type="text" 
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="Paste your video link here..."
                    className="w-full bg-slate-950/50 border border-slate-700/50 rounded-2xl py-5 px-8 outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-lg"
                />
                <button 
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="mt-4 w-full md:absolute md:mt-0 md:right-2 md:top-2 md:bottom-2 md:w-auto px-8 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {isAnalyzing ? <Loader2 className="animate-spin" /> : <Search size={20} />}
                    {isAnalyzing ? "Analyzing..." : "Analyze"}
                </button>
            </div>

            {/* Results */}
            {videoData && (
                <div className="mt-10 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="flex flex-col md:flex-row gap-8 bg-slate-950/30 p-6 rounded-3xl border border-indigo-500/10">
                        <div className="w-full md:w-64 aspect-video rounded-2xl overflow-hidden shadow-2xl border border-white/5 bg-slate-800 relative group">
                            <img src={videoData.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <Video className="text-white" size={32} />
                            </div>
                        </div>
                        
                        <div className="flex-grow flex flex-col justify-between py-2">
                            <div>
                                <h3 className="text-xl font-bold mb-2 line-clamp-2">{videoData.title}</h3>
                              <div className="flex items-center gap-4 text-slate-400 text-sm">
                                <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-emerald-400"/> Saved</span>
                                <span>•</span>
                                <span>{videoData.duration}</span>
                              </div>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-3">
                                <div className="flex-grow min-w-[200px]">
                                  <select value={selectedQuality} onChange={(e) => setSelectedQuality(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 text-sm font-medium">
                                    {videoData.quality.map(q => <option key={q} value={q}>{q === 'MP3' ? 'Audio (MP3)' : `Video (${q})`}</option>)}
                                  </select>
                                </div>
                                <button 
                                    onClick={startDownload}
                                    disabled={downloading}
                                    className="flex items-center gap-2 px-8 py-3 bg-white text-black font-bold rounded-xl hover:bg-indigo-50 transition-colors disabled:opacity-50"
                                >
                                    {downloading ? <Loader2 className="animate-spin" size={18}/> : <Download size={18} />}
                                    Download
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Progress Bar - Enhanced and Always Visible */}
            {downloading && (
                <div className="mt-8 space-y-3 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="flex justify-between text-sm font-medium">
                        <span className="text-indigo-400 font-bold">⚡ Downloading...</span>
                        <span className="text-white font-bold">{Math.floor(progress)}%</span>
                    </div>
                    <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                        <div 
                            className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-500 ease-out" 
                            style={{ width: `${progress}%` }}
                        >
                            <div className="w-full h-full opacity-50 bg-gradient-to-r from-transparent via-white to-transparent animate-pulse" />
                        </div>
                    </div>
                    <div className="text-xs text-slate-500 text-center">
                        {progress < 90 ? 'Processing video...' : progress < 95 ? 'Preparing download...' : progress < 100 ? 'Almost done...' : 'Complete!'}
                    </div>
                </div>
            )}
        </div>

        {/* Support Icons */}
        <div className="flex justify-center items-center gap-8 md:gap-12 opacity-20 hover:opacity-100 transition-opacity duration-700 grayscale hover:grayscale-0 mb-20">
            <Youtube size={32} />
            <Instagram size={32} />
            <Twitter size={32} />
            <Facebook size={32} />
            <div className="font-bold text-xl italic">TikTok</div>
        </div>

        
      </main>

      {/* Toast Notification */}
      {toast && (
          <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4 z-[100] ${
              toast.type === 'error' ? 'bg-rose-600' : 'bg-indigo-600'
          }`}>
              {toast.type === 'error' ? <AlertCircle size={20}/> : <CheckCircle2 size={20} />}
              <span className="font-bold text-sm tracking-wide">{toast.message}</span>
          </div>
      )}

      {/* Footer */}
      <footer className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-800 text-center text-slate-500 text-sm">
        <p>© 2024 MediaFetch. No data collected.</p>
      </footer>
    </div>
  );
};

export default App;