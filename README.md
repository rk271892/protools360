# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Video Downloader Backend Setup

The video downloader feature requires a Python Flask backend to be running. Follow these steps to set it up:

### Prerequisites

- **Python 3.8 or higher** - [Download Python](https://www.python.org/downloads/)
- **pip** (Python package manager) - Usually comes with Python

### Backend Installation

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```
   
   *Note: On some systems, you may need to use `pip3` instead of `pip`.*

3. **Optional - Install FFmpeg** (required for MP3 downloads):
   - **Windows**: Download from [ffmpeg.org](https://ffmpeg.org/download.html)
   - **macOS**: `brew install ffmpeg`
   - **Linux**: `sudo apt-get install ffmpeg` or `sudo yum install ffmpeg`

### Running the Development Environment

The development script will automatically start both the backend and frontend:

```bash
npm run dev
```

This will:
1. Start the Python Flask backend on `http://localhost:5000`
2. Start the Vite dev server on `http://localhost:5173`

### Manual Backend Startup

If you prefer to run the backend separately:

```bash
cd backend
python engine.py
```

Then in another terminal, start the frontend:

```bash
npm run dev:vite
```

### Backend API Documentation

The backend provides the following endpoints:

- **POST /info** - Analyze video URL and get metadata
- **POST /download** - Download video in specified quality
- **GET /health** - Health check endpoint

For detailed API documentation, see [backend/README.md](backend/README.md).

### Supported Video Platforms

The video downloader supports hundreds of platforms including:
- YouTube
- Instagram
- Twitter/X
- Facebook
- TikTok
- Vimeo
- And many more...

## Production Deployment

### Deploy Backend to Railway

The backend is ready for Railway deployment with included configuration files.

**Quick Steps:**
1. Create a Railway account at https://railway.app
2. Connect your GitHub repository
3. Set root directory to `backend`
4. Configure environment variables in Railway dashboard
5. Deploy!

**See [backend/RAILWAY_DEPLOYMENT.md](backend/RAILWAY_DEPLOYMENT.md) for detailed instructions.**

### Deploy Frontend to Vercel

The frontend is already configured for Vercel deployment.

**Configure Backend URL:**
1. In Vercel dashboard, go to your project settings
2. Add environment variable:
   - Name: `VITE_BACKEND_URL`
   - Value: `https://your-app.railway.app` (your Railway backend URL)
3. Redeploy frontend

### Troubleshooting

**Backend won't start:**
- Make sure Python 3.8+ is installed: `python --version` or `python3 --version`
- Ensure dependencies are installed: `pip install -r requirements.txt` in the `backend/` directory
- Check if port 5000 is available (not in use by another application)

**Download fails for MP3 format:**
- Install FFmpeg (see installation instructions above)

For more troubleshooting help, see [backend/README.md](backend/README.md).
