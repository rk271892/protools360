import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize, RotateCw } from 'lucide-react';

const Button = ({ onClick, disabled, children, className = '' }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`p-2 rounded-lg hover:bg-slate-100 text-slate-700 disabled:opacity-50 disabled:hover:bg-transparent ${className}`}
    >
        {children}
    </button>
);

export default function PDFViewer({ file, onClose }) {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [pdfDoc, setPdfDoc] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [scale, setScale] = useState(1.0);
    const [rotation, setRotation] = useState(0); // 0, 90, 180, 270
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Initial Load
    useEffect(() => {
        if (!file || !window.pdfjsLib) return;

        const loadPdf = async () => {
            setLoading(true);
            setError(null);
            try {
                const arrayBuffer = await file.arrayBuffer();
                const loadingTask = window.pdfjsLib.getDocument({ data: arrayBuffer });
                const loadedPdf = await loadingTask.promise;
                setPdfDoc(loadedPdf);
                setCurrentPage(1);
            } catch (err) {
                console.error(err);
                setError('Failed to load PDF.');
            } finally {
                setLoading(false);
            }
        };

        loadPdf();
    }, [file]);

    // Render Page
    const renderPage = useCallback(async () => {
        if (!pdfDoc || !canvasRef.current) return;

        try {
            const page = await pdfDoc.getPage(currentPage);
            const viewport = page.getViewport({ scale, rotation });
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport,
            };

            await page.render(renderContext).promise;
        } catch (err) {
            console.error("Render error:", err);
        }
    }, [pdfDoc, currentPage, scale, rotation]);

    useEffect(() => {
        renderPage();
    }, [renderPage]);

    // Handlers
    const changePage = (delta) => {
        const newPage = currentPage + delta;
        if (newPage >= 1 && newPage <= (pdfDoc?.numPages || 1)) {
            setCurrentPage(newPage);
        }
    };

    const zoom = (factor) => {
        setScale(prev => Math.max(0.25, Math.min(3.0, prev + factor)));
    };

    const rotate = () => {
        setRotation(prev => (prev + 90) % 360);
    };

    if (!file) return null;

    return (
        <div className="flex flex-col h-full bg-slate-50 border-l border-slate-200">
            {/* Toolbar */}
            <div className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 shadow-sm z-10">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-600 truncate max-w-[150px]">{file.name}</span>
                    <span className="text-xs text-slate-400">({pdfDoc?.numPages || '-'} pages)</span>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-1">
                    <Button onClick={() => zoom(-0.25)}><ZoomOut size={16} /></Button>
                    <span className="text-xs font-mono font-bold w-12 text-center">{(scale * 100).toFixed(0)}%</span>
                    <Button onClick={() => zoom(0.25)}><ZoomIn size={16} /></Button>
                </div>

                <div className="flex items-center gap-1">
                    <Button onClick={rotate}><RotateCw size={18} /></Button>
                </div>
            </div>

            {/* Viewer Area */}
            <div ref={containerRef} className="flex-1 overflow-auto p-8 flex justify-center items-start custom-scrollbar relative">
                {loading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-20">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    </div>
                )}

                {error ? (
                    <div className="text-rose-500 font-bold flex flex-col items-center mt-20">
                        <p>{error}</p>
                    </div>
                ) : (
                    <div className="bg-white shadow-xl transition-transform duration-200 ease-out origin-top" style={{ transformOrigin: 'top center' }}>
                        <canvas ref={canvasRef} />
                    </div>
                )}
            </div>

            {/* Footer Navigation */}
            {pdfDoc && (
                <div className="h-14 bg-white border-t border-slate-200 flex items-center justify-center gap-4 z-10">
                    <Button onClick={() => changePage(-1)} disabled={currentPage <= 1}>
                        <ChevronLeft size={20} />
                    </Button>
                    <span className="text-sm font-semibold text-slate-700">
                        Page {currentPage} of {pdfDoc.numPages}
                    </span>
                    <Button onClick={() => changePage(1)} disabled={currentPage >= pdfDoc.numPages}>
                        <ChevronRight size={20} />
                    </Button>
                </div>
            )}
        </div>
    );
}
