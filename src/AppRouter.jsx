import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage from './pages/HomePage';
import CalculatorRoute from './pages/Calculator/CalculatorRoute';
import PDFEditorRoute from './pages/PDFEditor/PDFEditorRoute';
import PhotoEditorRoute from './pages/PhotoEditor/PhotoEditorRoute';
import VideoDownloaderRoute from './pages/VideoDownloader/VideoDownloaderRoute';
import FileShareRoute from './pages/FileSharing/FileShareRoute';

const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/calculator" element={<CalculatorRoute />} />
        <Route path="/calculator/*" element={<CalculatorRoute />} />
        <Route path="/pdf-editor" element={<PDFEditorRoute />} />
        <Route path="/pdf-editor/*" element={<PDFEditorRoute />} />
        <Route path="/photo-editor" element={<PhotoEditorRoute />} />
        <Route path="/photo-editor/*" element={<PhotoEditorRoute />} />
        <Route path="/video-downloader" element={<VideoDownloaderRoute />} />
        <Route path="/video-downloader/*" element={<VideoDownloaderRoute />} />
        <Route path="/file-sharing" element={<FileShareRoute />} />
        <Route path="/file-sharing/*" element={<FileShareRoute />} />
        {/* Catch-all to redirect unknown routes to home */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
