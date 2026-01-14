import React, { useState, useRef } from 'react';
import { 
  Upload, Download, Image as ImageIcon, Sun, Contrast, 
  Droplets, RotateCw, FlipHorizontal, FlipVertical, Loader2,
  Sparkles, Palette, Crop, Maximize
} from 'lucide-react';

const FILTERS = {
  none: { name: 'Original', filter: '' },
  grayscale: { name: 'B&W', filter: 'grayscale(100%)' },
  sepia: { name: 'Sepia', filter: 'sepia(100%)' },
  blur: { name: 'Blur', filter: 'blur(3px)' },
  brightness: { name: 'Bright', filter: 'brightness(1.3)' },
  contrast: { name: 'Contrast', filter: 'contrast(1.5)' },
  vintage: { name: 'Vintage', filter: 'sepia(50%) contrast(1.2)' },
  cool: { name: 'Cool', filter: 'hue-rotate(180deg) saturate(1.5)' },
  warm: { name: 'Warm', filter: 'hue-rotate(30deg) saturate(1.3)' }
};

const PhotoEditor = () => {
  const [image, setImage] = useState(null);
  const [selectedFilter, setSelectedFilter] = useState('none');
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('filters');
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    if (!image) return;
    
    const link = document.createElement('a');
    link.download = `edited-${Date.now()}.png`;
    link.href = image;
    link.click();
  };

  const resetAll = () => {
    setSelectedFilter('none');
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };

  const combinedStyle = {
    filter: `${FILTERS[selectedFilter].filter} brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`,
    transform: `rotate(${rotation}deg) scaleX(${flipH ? -1 : 1}) scaleY(${flipV ? -1 : 1})`,
    transition: 'all 0.3s ease'
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl sm:text-6xl font-black mb-3 bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-400">
            ESTUDIO
          </h1>
          <p className="text-slate-400 text-lg">Professional Photo Editor</p>
        </div>

        {!image ? (
          /* Upload Section */
          <div 
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-600 hover:border-purple-500 rounded-3xl p-20 text-center cursor-pointer transition-all"
          >
            <Upload className="w-20 h-20 mx-auto mb-6 text-purple-400" />
            <p className="text-2xl font-bold mb-2">Upload an image to start editing</p>
            <p className="text-slate-400">Supports JPG, PNG, WebP</p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Canvas */}
            <div className="lg:col-span-3 bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold">Preview</h3>
                <div className="flex gap-2">
                  <button
                    onClick={resetAll}
                    className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-sm font-bold transition-colors"
                  >
                    Reset
                  </button>
                  <button
                    onClick={handleDownload}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-sm font-bold flex items-center gap-2 transition-colors"
                  >
                    <Download size={16} />
                    Download
                  </button>
                </div>
              </div>
              <div className="bg-slate-950 rounded-2xl overflow-hidden flex items-center justify-center" style={{ minHeight: '500px' }}>
                <img
                  ref={canvasRef}
                  src={image}
                  alt="Edited"
                  style={combinedStyle}
                  className="max-w-full max-h-[600px] object-contain"
                />
              </div>
            </div>

            {/* Controls */}
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700 rounded-3xl p-6 space-y-6">
              {/* Tabs */}
              <div className="flex gap-2">
                {['filters', 'adjust', 'transform'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all ${
                      activeTab === tab
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                ))}
              </div>

              {activeTab === 'filters' && (
                <div className="space-y-3">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Preset Filters</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(FILTERS).map(([key, { name }]) => (
                      <button
                        key={key}
                        onClick={() => setSelectedFilter(key)}
                        className={`py-3 rounded-xl font-bold text-sm transition-all ${
                          selectedFilter === key
                            ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                            : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'adjust' && (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-bold text-slate-400 flex items-center gap-2 mb-2">
                      <Sun size={16} /> Brightness: {brightness}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={brightness}
                      onChange={(e) => setBrightness(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-400 flex items-center gap-2 mb-2">
                      <Contrast size={16} /> Contrast: {contrast}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={contrast}
                      onChange={(e) => setContrast(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-400 flex items-center gap-2 mb-2">
                      <Droplets size={16} /> Saturation: {saturation}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      value={saturation}
                      onChange={(e) => setSaturation(e.target.value)}
                      className="w-full"
                    />
                  </div>
                </div>
              )}

              {activeTab === 'transform' && (
                <div className="space-y-4">
                  <button
                    onClick={() => setRotation(r => r + 90)}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <RotateCw size={18} /> Rotate 90°
                  </button>
                  <button
                    onClick={() => setFlipH(!flipH)}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <FlipHorizontal size={18} /> Flip Horizontal
                  </button>
                  <button
                    onClick={() => setFlipV(!flipV)}
                    className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <FlipVertical size={18} /> Flip Vertical
                  </button>
                </div>
              )}

              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload size={18} /> Upload New Image
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotoEditor;
