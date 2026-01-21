from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import yt_dlp
import os
import tempfile
import logging
from pathlib import Path
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# Get allowed origins from environment variable or use defaults
allowed_origins = os.environ.get('ALLOWED_ORIGINS', 
    'http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173').split(',')

# Configure CORS to allow requests from the React frontend
CORS(app, resources={
    r"/*": {
        "origins": allowed_origins,
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type"]
    }
})

# Create a unique temporary directory for downloads
TEMP_DIR = Path(tempfile.mkdtemp(prefix="protools360_"))
logger.info(f"Created temporary download directory: {TEMP_DIR}")

def sanitize_filename(filename):
    """Sanitize filename to prevent directory traversal"""
    # Remove any path separators and special characters
    filename = os.path.basename(filename)
    # Replace problematic characters
    filename = re.sub(r'[<>:"/\\|?*]', '_', filename)
    # Remove leading/trailing dots and spaces
    filename = filename.strip('. ')
    # Ensure filename is not empty
    if not filename:
        filename = "download"
    return filename

def format_duration(seconds):
    """Convert seconds to HH:MM:SS or MM:SS format"""
    if not seconds:
        return "00:00"
    
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    
    if hours > 0:
        return f"{hours:02d}:{minutes:02d}:{secs:02d}"
    else:
        return f"{minutes:02d}:{secs:02d}"

def get_format_selector(quality):
    """Get yt-dlp format selector based on quality preference"""
    format_map = {
        '1080p': 'bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080][ext=mp4]/best',
        '720p': 'bestvideo[height<=720][ext=mp4]+bestaudio[ext=m4a]/best[height<=720][ext=mp4]/best',
        '480p': 'bestvideo[height<=480][ext=mp4]+bestaudio[ext=m4a]/best[height<=480][ext=mp4]/best',
        '360p': 'bestvideo[height<=360][ext=mp4]+bestaudio[ext=m4a]/best[height<=360][ext=mp4]/best',
        'MP3': 'bestaudio[ext=m4a]/bestaudio/best'
    }
    return format_map.get(quality, 'best')

@app.route('/info', methods=['POST', 'OPTIONS'])
def get_video_info():
    """Extract video metadata without downloading"""
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        data = request.get_json()
        if not data or 'url' not in data:
            return jsonify({'error': 'URL is required'}), 400
        
        url = data['url']
        logger.info(f"Analyzing URL: {url}")
        
        ydl_opts = {
            'quiet': True,
            'no_warnings': True,
            'extract_flat': False,
            'extractor_args': {'youtube': {'skip': ['dash', 'hls']}},
            'no_check_certificate': True,
        }
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)
            
            # Get available formats
            formats = []
            if info.get('formats'):
                heights = set()
                for fmt in info['formats']:
                    height = fmt.get('height')
                    if height:
                        heights.add(height)
                
                # Determine available quality options
                if 1080 in heights or any(h >= 1080 for h in heights):
                    formats.append('1080p')
                if 720 in heights or any(h >= 720 for h in heights):
                    formats.append('720p')
                if 480 in heights or any(h >= 480 for h in heights):
                    formats.append('480p')
                if 360 in heights or any(h >= 360 for h in heights):
                    formats.append('360p')
            
            # Always include MP3 option for audio extraction
            formats.append('MP3')
            
            # If no video formats found, use defaults
            if len(formats) == 1:  # Only MP3
                formats = ['1080p', '720p', '480p', '360p', 'MP3']
            
            duration = info.get('duration', 0)
            duration_str = format_duration(duration)
            
            response = {
                'title': info.get('title', 'Unknown Title'),
                'duration': duration_str,
                'duration_string': duration_str,
                'thumbnail': info.get('thumbnail', ''),
                'formats': formats
            }
            
            logger.info(f"Successfully analyzed: {response['title']}")
            return jsonify(response), 200
            
    except Exception as e:
        logger.error(f"Error analyzing video: {str(e)}")
        return jsonify({'error': f'Failed to analyze video: {str(e)}'}), 500

@app.route('/download', methods=['POST', 'OPTIONS'])
def download_video():
    """Download video and return as file"""
    if request.method == 'OPTIONS':
        return '', 204
    
    temp_file = None
    try:
        data = request.get_json()
        if not data or 'url' not in data:
            return jsonify({'error': 'URL is required'}), 400
        
        url = data['url']
        quality = data.get('format', '720p')
        
        logger.info(f"Downloading URL: {url} with quality: {quality}")
        
        # Configure output template
        output_template = str(TEMP_DIR / '%(title)s.%(ext)s')
        
        ydl_opts = {
            'format': get_format_selector(quality),
            'outtmpl': output_template,
            'quiet': False,
            'no_warnings': False,
            'merge_output_format': 'mp4' if quality != 'MP3' else None,
            'extractor_args': {'youtube': {'skip': ['dash', 'hls']}},
            'no_check_certificate': True,
        }
        
        # For MP3, add post-processor
        if quality == 'MP3':
            ydl_opts['postprocessors'] = [{
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            }]
            ydl_opts['format'] = 'bestaudio/best'
        
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            # Download the video
            info = ydl.extract_info(url, download=True)
            
            # Get the downloaded file path
            if quality == 'MP3':
                filename = ydl.prepare_filename(info)
                # Replace extension with .mp3
                temp_file = os.path.splitext(filename)[0] + '.mp3'
            else:
                temp_file = ydl.prepare_filename(info)
            
            if not os.path.exists(temp_file):
                logger.error(f"Downloaded file not found: {temp_file}")
                return jsonify({'error': 'Download failed - file not created'}), 500
            
            # Get clean filename with sanitization
            clean_filename = sanitize_filename(os.path.basename(temp_file))
            
            logger.info(f"Successfully downloaded: {clean_filename}")
            
            # Send file and cleanup after
            response = send_file(
                temp_file,
                as_attachment=True,
                download_name=clean_filename,
                mimetype='audio/mpeg' if quality == 'MP3' else 'video/mp4'
            )
            
            # Register cleanup callback
            @response.call_on_close
            def cleanup():
                try:
                    if temp_file and os.path.exists(temp_file):
                        os.remove(temp_file)
                        logger.info(f"Cleaned up temporary file: {temp_file}")
                except (OSError, FileNotFoundError) as e:
                    logger.error(f"Error cleaning up file: {str(e)}")
            
            return response
            
    except Exception as e:
        logger.error(f"Error downloading video: {str(e)}")
        # Cleanup on error
        if temp_file and os.path.exists(temp_file):
            try:
                os.remove(temp_file)
            except (OSError, FileNotFoundError) as e:
                logger.error(f"Error removing temp file on error: {str(e)}")
        return jsonify({'error': f'Download failed: {str(e)}'}), 500

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Video Downloader Backend is running'}), 200

if __name__ == '__main__':
    # Get port from environment variable (Railway sets PORT)
    port = int(os.environ.get('PORT', 5000))
    logger.info(f"Starting Video Downloader Backend on http://0.0.0.0:{port}")
    logger.info(f"Temporary download directory: {TEMP_DIR}")
    
    # Get debug mode from environment variable (default: True for development)
    debug_mode = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug_mode)
