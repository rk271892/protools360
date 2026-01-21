import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Starting ProTools360 Development Environment...\n');

// Start Python backend for video downloader
const pythonBackendPath = path.resolve(__dirname, '../backend');
console.log('📹 Starting Video Downloader Backend (Python Flask)...');
console.log('   Path:', pythonBackendPath);

// Check if backend directory exists
if (!require('fs').existsSync(pythonBackendPath)) {
  console.error('❌ Backend directory not found:', pythonBackendPath);
  console.log('💡 Make sure the backend folder exists in the project root');
  process.exit(1);
}

// Check if engine.py exists
if (!require('fs').existsSync(path.join(pythonBackendPath, 'engine.py'))) {
  console.error('❌ engine.py not found in backend directory');
  console.log('💡 Make sure engine.py exists in the backend folder');
  process.exit(1);
}

const pythonServer = spawn('python', ['engine.py'], {
  cwd: pythonBackendPath,
  shell: true,
  stdio: ['ignore', 'inherit', 'inherit']
});

pythonServer.on('error', (error) => {
  console.error('❌ Failed to start Python backend:', error.message);
  console.log('💡 Make sure Python is installed and in your PATH');
  console.log('💡 Navigate to backend/ and run: pip install -r requirements.txt');
});

pythonServer.on('spawn', () => {
  console.log('✅ Python backend started successfully on http://localhost:5000\n');
});

// Wait a moment for Python server to start
setTimeout(() => {
  // Start Vite dev server
  console.log('⚡ Starting Vite Dev Server...\n');

  const viteServer = spawn('npm', ['run', 'dev:vite'], {
    shell: true,
    stdio: 'inherit'
  });

  viteServer.on('error', (error) => {
    console.error('❌ Failed to start Vite:', error.message);
  });

  // Handle cleanup on exit
  const cleanup = () => {
    console.log('\n\n🛑 Shutting down servers...');
    pythonServer.kill();
    viteServer.kill();
    process.exit();
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
  process.on('exit', cleanup);
}, 2000);
