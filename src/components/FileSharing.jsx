import React from 'react';

const FileSharing = () => {
  return (
    <div className="min-h-screen bg-[#050506] text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">File Sharing</h1>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8">
          <p className="text-zinc-400 mb-4">File sharing app will be loaded here</p>
          <iframe 
            src="../../../project_file_share/swiftshare/index.html"
            className="w-full h-[800px] rounded-lg border border-white/10"
            title="File Sharing App"
          />
        </div>
      </div>
    </div>
  );
};

export default FileSharing;
