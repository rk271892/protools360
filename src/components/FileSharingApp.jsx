import React, { useState, useRef } from 'react';
import { Share2, Upload, Download, Loader2, Check, Copy, X, Monitor } from 'lucide-react';

const FileSharing = () => {
  const [files, setFiles] = useState([]);
  const [roomCode, setRoomCode] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('idle');
  const fileInputRef = useRef(null);

  const generateRoomCode = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setRoomCode(code);
    setStatus('waiting');
    // Simulated connection
    setTimeout(() => {
      setIsConnected(true);
      setStatus('connected');
    }, 2000);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const handleShare = async () => {
    if (files.length === 0) return alert('Select files first');
    setStatus('sending');
    
    // Simulate file transfer
    for (let i = 0; i <= 100; i += 5) {
      await new Promise(resolve => setTimeout(resolve, 50));
      setProgress(i);
    }
    
    setStatus('complete');
    setTimeout(() => {
      setStatus('connected');
      setProgress(0);
    }, 2000);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert('Room code copied!');
  };

  return (
    <div className="min-h-screen w-full bg-[#020617] text-slate-100 font-sans">
      <div className="fixed inset-0 overflow-hidden -z-10">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-cyan-600/10 rounded-full blur-[120px]" />
      </div>

      <main className="max-w-4xl mx-auto px-6 pt-12 pb-24">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight leading-tight">
            Share Files Instantly,<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-400 to-blue-400">
              No Cloud Required.
            </span>
          </h1>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Peer-to-peer file sharing with military-grade encryption
          </p>
        </div>

        {!isConnected ? (
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 md:p-12 shadow-2xl">
            <div className="text-center space-y-6">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Share2 size={48} className="text-white" />
              </div>
              <h2 className="text-3xl font-bold">Start Sharing</h2>
              <button
                onClick={generateRoomCode}
                className="px-12 py-5 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 rounded-2xl font-bold text-lg shadow-lg shadow-emerald-500/30 transition-all"
              >
                {status === 'waiting' ? <Loader2 className="animate-spin inline mr-2" /> : null}
                {status === 'waiting' ? 'Creating Room...' : 'Create Room'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Room Code */}
            <div className="bg-slate-900/40 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-8 text-center">
              <p className="text-slate-400 mb-3 text-sm font-bold uppercase tracking-wider">Your Room Code</p>
              <div className="flex items-center justify-center gap-4 mb-4">
                <span className="text-5xl font-black tracking-widest text-emerald-400">{roomCode}</span>
                <button
                  onClick={copyCode}
                  className="p-3 bg-emerald-600 hover:bg-emerald-500 rounded-xl transition-colors"
                >
                  <Copy size={20} />
                </button>
              </div>
              <div className="flex items-center justify-center gap-2 text-emerald-400">
                <Check size={18} />
                <span className="text-sm font-bold">Connected & Secure</span>
              </div>
            </div>

            {/* File Upload */}
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-3xl p-12 text-center cursor-pointer transition-all"
            >
              <Upload className="w-16 h-16 mx-auto mb-4 text-emerald-400" />
              <p className="text-xl font-bold mb-2">Choose files to share</p>
              <p className="text-slate-500 text-sm">Any file type, any size</p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileSelect}
              />
            </div>

            {/* Selected Files */}
            {files.length > 0 && (
              <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-8">
                <h3 className="text-xl font-bold mb-4">Selected Files ({files.length})</h3>
                <div className="space-y-3 mb-6">
                  {files.map((file, idx) => (
                    <div key={idx} className="bg-slate-950/50 rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="font-bold">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      {status === 'complete' && <Check className="text-emerald-400" />}
                    </div>
                  ))}
                </div>

                {status === 'sending' && (
                  <div className="mb-6">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Transferring...</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={handleShare}
                  disabled={status === 'sending'}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 transition-all"
                >
                  {status === 'sending' ? <Loader2 className="animate-spin" /> : <Download />}
                  {status === 'sending' ? 'Sharing...' : status === 'complete' ? 'Sent!' : 'Share Files'}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default FileSharing;
