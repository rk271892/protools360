# Video Downloader Backend

This is a Flask-based backend service for the ProTools360 video downloader feature. It provides APIs for analyzing and downloading videos from various platforms including YouTube, Instagram, Twitter, Facebook, TikTok, and more.

## Features

- **Video Analysis**: Extract metadata (title, duration, thumbnail, available formats) without downloading
- **Video Download**: Download videos in multiple quality options (1080p, 720p, 480p, 360p)
- **Audio Extraction**: Download audio-only files as MP3
- **Multi-Platform Support**: Works with YouTube, Instagram, Twitter, Facebook, TikTok, and many other platforms
- **CORS Enabled**: Configured to work with the React frontend
- **Automatic Cleanup**: Temporary files are automatically cleaned up after download

## Prerequisites

- Python 3.8 or higher
- pip (Python package manager)

## Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install the required dependencies:
```bash
pip install -r requirements.txt
```

**Note**: On some systems, you may need to use `pip3` instead of `pip`.

## Running the Backend

Start the Flask server:

```bash
python engine.py
```

**Note**: On some systems, you may need to use `python3` instead of `python`.

The backend will start on `http://localhost:5000`.

## API Endpoints

### 1. Health Check
**GET** `/health`

Check if the backend is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Video Downloader Backend is running"
}
```

### 2. Get Video Info
**POST** `/info`

Analyze a video URL and return metadata without downloading.

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=..."
}
```

**Response:**
```json
{
  "title": "Video Title",
  "duration": "00:03:45",
  "duration_string": "3:45",
  "thumbnail": "https://...",
  "formats": ["1080p", "720p", "480p", "360p", "MP3"]
}
```

### 3. Download Video
**POST** `/download`

Download a video in the specified format.

**Request Body:**
```json
{
  "url": "https://www.youtube.com/watch?v=...",
  "format": "720p"
}
```

**Available Formats:**
- `1080p` - Full HD video
- `720p` - HD video
- `480p` - SD video
- `360p` - Low quality video
- `MP3` - Audio only (MP3 format)

**Response:**
Returns the video/audio file as a downloadable attachment.

## Supported Platforms

The backend uses `yt-dlp` which supports hundreds of platforms, including:

- YouTube
- Instagram
- Twitter/X
- Facebook
- TikTok
- Vimeo
- Dailymotion
- Reddit
- And many more...

For a full list of supported sites, visit: https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md

## Troubleshooting

### Port 5000 Already in Use

If you see an error that port 5000 is already in use, you can either:

1. Stop the process using port 5000
2. Change the port in `engine.py` (line at the end of the file):
```python
app.run(host='0.0.0.0', port=5001, debug=True)  # Changed to 5001
```
And update the frontend to use the new port.

### FFmpeg Not Found (for MP3 downloads)

MP3 downloads require FFmpeg to be installed on your system.

**Install FFmpeg:**
- **Windows**: Download from https://ffmpeg.org/download.html
- **macOS**: `brew install ffmpeg`
- **Linux**: `sudo apt-get install ffmpeg` or `sudo yum install ffmpeg`

### SSL Certificate Errors

If you encounter SSL certificate errors, you may need to update your Python certificates or disable SSL verification (not recommended for production).

## Development

The backend runs in debug mode by default, which provides:
- Auto-reload on code changes
- Detailed error messages
- Request logging

For production deployment, set `FLASK_DEBUG=False` environment variable.

## Deployment

This backend can be deployed to various platforms:

### Railway (Recommended)

**Quick Deploy:**

Railway deployment files are included (`Procfile`, `railway.json`, `runtime.txt`).

1. Create a Railway account at https://railway.app
2. Connect your GitHub repository
3. Set root directory to `backend`
4. Configure environment variables:
   - `FLASK_DEBUG=False`
   - `ALLOWED_ORIGINS=https://your-frontend.vercel.app`
5. Deploy!

**See [RAILWAY_DEPLOYMENT.md](RAILWAY_DEPLOYMENT.md) for detailed step-by-step instructions.**

### Other Platforms

- **Render**: Configure as a Python web service, set start command to `python engine.py`
- **Heroku**: Use included `Procfile`
- **VPS**: Run using `gunicorn` or similar WSGI server

### Environment Variables

For production, you may want to configure:
- `PORT`: Server port (default: 5000)
- `CORS_ORIGINS`: Allowed CORS origins (default: localhost:5173)

## License

This backend is part of the ProTools360 project.
