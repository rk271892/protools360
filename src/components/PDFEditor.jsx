import React, { useState } from 'react';
import { FileText, Upload, Download, Loader2, Trash2, Check } from 'lucide-react';

const PDFEditor = () => {
  const [files, setFiles] = useState([]);
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files).filter(f => f.type === 'application/pdf');
    setFiles(prev => [...prev, ...selectedFiles.map((file, idx) => ({ file, id: Date.now() + idx }))]);
  };

  const handleRemove = (id) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleMerge = async () => {
    if (files.length < 2) return alert('Add at least 2 PDFs to merge');
    setProcessing(true);
    
    try {
      // Simulated merge - in production, use pdf-lib
      await new Promise(resolve => setTimeout(resolve, 1500));
      alert('PDFs merged successfully! (This is a demo)');
    } catch (err) {
      alert('Merge failed: ' + err.message);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-purple-900 via-slate-900 to-indigo-900 text-white p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl sm:text-6xl font-black mb-4 bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
            PDFji Pro
          </h1>
          <p className="text-slate-400 text-lg">Advanced PDF Processing Suite</p>
        </div>

        {/* Upload Area */}
        <div 
          className="border-2 border-dashed border-slate-700 rounded-3xl p-12 text-center cursor-pointer hover:border-purple-500 transition-all"
          onClick={() => document.getElementById('pdf-upload').click()}
        >
          <Upload className="w-16 h-16 mx-auto mb-4 text-purple-400" />
          <p className="text-xl font-bold mb-2">Drop PDF files here or click to upload</p>
          <p className="text-slate-500 text-sm">Merge, split, compress, and more</p>
          <input
            id="pdf-upload"
            type="file"
            accept="application/pdf"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>

        {/* Files List */}
        {files.length > 0 && (
          <div className="space-y-4">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <FileText className="text-purple-400" />
              Selected Files ({files.length})
            </h3>
            {files.map((item) => (
              <div key={item.id} className="bg-slate-800/50 backdrop-blur-xl border border-slate-700 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="text-purple-400" />
                  <div>
                    <p className="font-bold">{item.file.name}</p>
                    <p className="text-xs text-slate-500">{(item.file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>
                <button
                  onClick={() => handleRemove(item.id)}
                  className="p-2 bg-red-500/20 hover:bg-red-500 rounded-xl transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}

            {/* Actions */}
            <div className="flex gap-4 flex-wrap">
              <button
                onClick={handleMerge}
                disabled={processing || files.length < 2}
                className="flex-1 flex items-center justify-center gap-2 px-8 py-4 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {processing ? <Loader2 className="animate-spin" /> : <Check />}
                {processing ? 'Processing...' : 'Merge PDFs'}
              </button>
              <button
                onClick={() => setFiles([])}
                className="px-8 py-4 bg-slate-700 hover:bg-slate-600 rounded-xl font-bold transition-all"
              >
                Clear All
              </button>
            </div>
          </div>
        )}

        {/* Features */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-12">
          {[
            { icon: FileText, title: 'Merge PDFs', desc: 'Combine multiple PDFs' },
            { icon: FileText, title: 'Split PDF', desc: 'Extract specific pages' },
            { icon: FileText, title: 'Compress', desc: 'Reduce file size' },
            { icon: FileText, title: 'Rotate', desc: 'Adjust page orientation' },
            { icon: FileText, title: 'Watermark', desc: 'Add text or images' },
            { icon: FileText, title: 'Encrypt', desc: 'Password protection' }
          ].map((feature, idx) => (
            <div key={idx} className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6 hover:border-purple-500 transition-all">
              <feature.icon className="text-purple-400 mb-3" size={32} />
              <h4 className="font-bold text-lg mb-1">{feature.title}</h4>
              <p className="text-sm text-slate-500">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PDFEditor;
