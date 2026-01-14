import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  Upload, Download, Undo, Redo, Crop as CropIcon, Sun, Contrast, Droplets, 
  Layers, Maximize, Scissors, Trash2, ChevronRight, Settings,
  RotateCw, FlipHorizontal, FlipVertical, Image as ImageIcon, Check, X,
  Monitor, Smartphone, Type, Palette, Layout, Move, MousePointer2, AlertCircle,
  Sparkles, Thermometer, Wind, Aperture, Zap, RefreshCw, Bold, Italic, AlignLeft, AlignCenter, AlignRight,
  ChevronUp, ChevronDown, ChevronsUp, ChevronsDown, Copy, Menu
} from 'lucide-react';

/**
 * ESTUDIO IMAGE ENGINE - ADVANCED WEBGL SHADERS WITH PROFESSIONAL FILTERS
 */
const VERTEX_SHADER = `
  attribute vec2 a_position;
  attribute vec2 a_texCoord;
  varying vec2 v_texCoord;
  void main() {
    gl_Position = vec4(a_position, 0, 1);
    v_texCoord = a_texCoord;
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D u_image;
  uniform vec2 u_textureSize;
  
  // Basic filters
  uniform float u_brightness;
  uniform float u_contrast;
  uniform float u_saturation;
  uniform float u_hue;
  uniform bool u_grayscale;
  uniform float u_blur;
  uniform float u_sharpen;
  
  // Advanced filters
  uniform float u_exposure;
  uniform float u_temperature;
  uniform float u_tint;
  uniform float u_vignette;
  uniform float u_grain;
  
  varying vec2 v_texCoord;

  // Random function for film grain
  float random(vec2 co) {
    return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453);
  }

  vec3 hueShift(vec3 color, float hue) {
    const vec3 k = vec3(0.57735, 0.57735, 0.57735);
    float cosAngle = cos(hue);
    return color * cosAngle + cross(k, color) * sin(hue) + k * dot(k, color) * (1.0 - cosAngle);
  }

  // Temperature and tint adjustment
  vec3 adjustTemperature(vec3 color, float temp, float tint) {
    color.r += temp;
    color.b -= temp;
    color.g += tint;
    return clamp(color, 0.0, 1.0);
  }

  // Vignette effect
  vec3 applyVignette(vec3 color, vec2 uv, float intensity) {
    vec2 position = uv - vec2(0.5);
    float dist = length(position);
    float vignette = smoothstep(0.8, 0.5 * (1.0 - intensity), dist);
    return color * vignette;
  }

  void main() {
    vec2 onePixel = vec2(1.0, 1.0) / u_textureSize;
    vec4 color = texture2D(u_image, v_texCoord);
    
    // Blur & Sharpen
    if (u_blur > 0.0 || u_sharpen > 0.0) {
      vec4 sum = texture2D(u_image, v_texCoord) * (1.0 + u_sharpen * 8.0);
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2(-1, -1)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2( 0, -1)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2( 1, -1)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2(-1,  0)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2( 1,  0)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2(-1,  1)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2( 0,  1)) * u_sharpen;
      sum -= texture2D(u_image, v_texCoord + onePixel * vec2( 1,  1)) * u_sharpen;
      
      if (u_blur > 0.0) {
        float b = u_blur * 2.0;
        vec4 blurSum = vec4(0.0);
        for (int i = -1; i <= 1; i++) {
          for (int j = -1; j <= 1; j++) {
            blurSum += texture2D(u_image, v_texCoord + onePixel * vec2(i, j) * b);
          }
        }
        color = mix(sum, blurSum / 9.0, 0.5);
      } else {
        color = sum;
      }
    }

    // Exposure
    color.rgb *= pow(2.0, u_exposure);

    // Temperature & Tint
    if (abs(u_temperature) > 0.01 || abs(u_tint) > 0.01) {
      color.rgb = adjustTemperature(color.rgb, u_temperature, u_tint);
    }

    // Brightness
    color.rgb += u_brightness;
    
    // Contrast
    color.rgb = (color.rgb - 0.5) * (u_contrast + 1.0) + 0.5;
    
    // Hue
    if (abs(u_hue) > 0.01) color.rgb = hueShift(color.rgb, u_hue);
    
    // Saturation
    float average = (color.r + color.g + color.b) / 3.0;
    color.rgb = mix(vec3(average), color.rgb, u_saturation + 1.0);

    // Grayscale
    if(u_grayscale) {
      float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
      color.rgb = vec3(gray);
    }

    // Vignette
    if (u_vignette > 0.0) {
      color.rgb = applyVignette(color.rgb, v_texCoord, u_vignette);
    }

    // Film grain
    if (u_grain > 0.0) {
      float noise = random(v_texCoord * u_textureSize) - 0.5;
      color.rgb += noise * u_grain;
    }

    // Clamp final values
    color.rgb = clamp(color.rgb, 0.0, 1.0);
    
    gl_FragColor = vec4(color.rgb, color.a);
  }
`;

// Filter Presets (Instagram-style)
const FILTER_PRESETS = {
  none: { name: 'Original', filters: { brightness: 0, contrast: 0, saturation: 0, hue: 0, grayscale: false, blur: 0, sharpen: 0, exposure: 0, temperature: 0, tint: 0, vignette: 0, grain: 0 } },
  vivid: { name: 'Vivid', filters: { brightness: 0.05, contrast: 0.2, saturation: 0.4, hue: 0, grayscale: false, blur: 0, sharpen: 0.15, exposure: 0.05, temperature: 0, tint: 0, vignette: 0, grain: 0 } },
  dramatic: { name: 'Dramatic', filters: { brightness: -0.1, contrast: 0.4, saturation: 0.1, hue: 0, grayscale: false, blur: 0, sharpen: 0.2, exposure: -0.1, temperature: -0.1, tint: 0, vignette: 0.4, grain: 0.02 } },
  vintage: { name: 'Vintage', filters: { brightness: 0.05, contrast: -0.1, saturation: -0.2, hue: 0, grayscale: false, blur: 0, sharpen: 0, exposure: 0.1, temperature: 0.2, tint: 0.1, vignette: 0.3, grain: 0.05 } },
  bw: { name: 'B&W', filters: { brightness: 0.05, contrast: 0.2, saturation: 0, hue: 0, grayscale: true, blur: 0, sharpen: 0.1, exposure: 0, temperature: 0, tint: 0, vignette: 0.15, grain: 0.03 } },
  cool: { name: 'Cool', filters: { brightness: 0.05, contrast: 0.1, saturation: -0.1, hue: 0, grayscale: false, blur: 0, sharpen: 0, exposure: 0, temperature: -0.3, tint: -0.1, vignette: 0, grain: 0 } },
  warm: { name: 'Warm', filters: { brightness: 0.08, contrast: 0.05, saturation: 0.15, hue: 0, grayscale: false, blur: 0, sharpen: 0, exposure: 0.05, temperature: 0.3, tint: 0.1, vignette: 0.1, grain: 0 } },
  fade: { name: 'Fade', filters: { brightness: 0.1, contrast: -0.2, saturation: -0.3, hue: 0, grayscale: false, blur: 0.5, sharpen: 0, exposure: 0.15, temperature: 0.1, tint: 0, vignette: 0.2, grain: 0.04 } }
};

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export default function App() {
  const [image, setImage] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('adjust');
  const [zoom, setZoom] = useState(0.8);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0, size: 0 });

  const [filters, setFilters] = useState({
    brightness: 0, contrast: 0, saturation: 0, hue: 0, grayscale: false, blur: 0, sharpen: 0, 
    exposure: 0, temperature: 0, tint: 0, vignette: 0, grain: 0
  });

  const [isCropping, setIsCropping] = useState(false);
  const [cropRect, setCropRect] = useState({ x: 10, y: 10, w: 80, h: 80 }); 
  const [aspectRatio, setAspectRatio] = useState('free'); 

  const [isDragging, setIsDragging] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportConfig, setExportConfig] = useState({ format: 'image/jpeg', quality: 0.9 });
  const [exportDimensions, setExportDimensions] = useState({ width: 0, height: 0, maintainAspectRatio: true });
  const [targetSizeKB, setTargetSizeKB] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showMobilePanel, setShowMobilePanel] = useState(false);
  const [bgThreshold, setBgThreshold] = useState(60);
  const [processingBg, setProcessingBg] = useState(false);
  const [feather, setFeather] = useState(8);
  const [aiModelLoaded, setAiModelLoaded] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProcessing, setAiProcessing] = useState(false);
  const aiSessionRef = useRef(null);

  // Text overlay states
  const [textOverlays, setTextOverlays] = useState([]);
  const [currentText, setCurrentText] = useState('');
  const [textStyle, setTextStyle] = useState({
    fontSize: 40,
    fontFamily: 'Arial',
    color: '#FFFFFF',
    bold: false,
    italic: false,
    underline: false,
    align: 'left',
    x: 50,
    y: 50,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadowColor: '#000000',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    opacity: 1,
    rotation: 0,
    backgroundColor: 'transparent',
    backgroundPadding: 5
  });
  const [selectedTextId, setSelectedTextId] = useState(null);
  const [isDraggingText, setIsDraggingText] = useState(false);
  const [isResizingText, setIsResizingText] = useState(false);
  const [showTextPreview, setShowTextPreview] = useState(false);
  const dragOffsetRef = useRef({ x: 0, y: 0 });
  const resizeStartRef = useRef({ mouseX: 0, mouseY: 0, fontSize: 0 });

  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const glRef = useRef(null);
  const programRef = useRef(null);
  const textureRef = useRef(null);

  const initWebGL = useCallback((canvas, imgElement) => {
    try {
      console.log("Initializing WebGL Engine...");
      const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, alpha: true });
      if (!gl) throw new Error("WebGL not supported.");

      const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (imgElement.naturalWidth > maxSize || imgElement.naturalHeight > maxSize) {
        throw new Error(`Resolution exceeds GPU limit: ${maxSize}px`);
      }

      const createShader = (gl, type, source) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          const info = gl.getShaderInfoLog(shader);
          gl.deleteShader(shader);
          throw new Error(`Shader error: ${info}`);
        }
        return shader;
      };

      const program = gl.createProgram();
      gl.attachShader(program, createShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
      gl.attachShader(program, createShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("Link error.");
      
      gl.useProgram(program);

      const positionBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

      const posLoc = gl.getAttribLocation(program, "a_position");
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

      const texCoordBuffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, texCoordBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0,0, 1,0, 0,1, 1,1]), gl.STATIC_DRAW);

      const texLoc = gl.getAttribLocation(program, "a_texCoord");
      gl.enableVertexAttribArray(texLoc);
      gl.vertexAttribPointer(texLoc, 2, gl.FLOAT, false, 0, 0);

      if (textureRef.current) gl.deleteTexture(textureRef.current);
      
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgElement);

      glRef.current = gl;
      programRef.current = program;
      textureRef.current = texture;
      
      console.log("WebGL Engine ready.");
      // Trigger initial draw
      renderWebGL();
    } catch (err) {
      console.error("Critical WebGL Failure:", err);
      setError(err.message);
      setLoading(false);
    }
  }, []);

  const renderWebGL = useCallback(() => {
    const gl = glRef.current;
    if (!gl || !image) return;

    try {
      const program = programRef.current;
      gl.useProgram(program);

      // ensure canvas matches display size and device pixel ratio for sharp rendering
      const canvas = gl.canvas;
      const dpr = Math.max(1, window.devicePixelRatio || 1);
      const displayWidth = Math.floor(canvas.clientWidth * dpr);
      const displayHeight = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== displayWidth || canvas.height !== displayHeight) {
        canvas.width = displayWidth;
        canvas.height = displayHeight;
      }
      
      // Re-bind texture unit 0
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, textureRef.current);
      gl.uniform1i(gl.getUniformLocation(program, "u_image"), 0);

      gl.uniform2f(gl.getUniformLocation(program, "u_textureSize"), image.naturalWidth, image.naturalHeight);
      gl.uniform1f(gl.getUniformLocation(program, "u_brightness"), filters.brightness);
      gl.uniform1f(gl.getUniformLocation(program, "u_contrast"), filters.contrast);
      gl.uniform1f(gl.getUniformLocation(program, "u_saturation"), filters.saturation);
      gl.uniform1f(gl.getUniformLocation(program, "u_hue"), filters.hue);
      gl.uniform1f(gl.getUniformLocation(program, "u_blur"), filters.blur);
      gl.uniform1f(gl.getUniformLocation(program, "u_sharpen"), filters.sharpen);
      gl.uniform1f(gl.getUniformLocation(program, "u_exposure"), filters.exposure || 0);
      gl.uniform1f(gl.getUniformLocation(program, "u_temperature"), filters.temperature || 0);
      gl.uniform1f(gl.getUniformLocation(program, "u_tint"), filters.tint || 0);
      gl.uniform1f(gl.getUniformLocation(program, "u_vignette"), filters.vignette || 0);
      gl.uniform1f(gl.getUniformLocation(program, "u_grain"), filters.grain || 0);
      gl.uniform1i(gl.getUniformLocation(program, "u_grayscale"), filters.grayscale ? 1 : 0);

      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.clearColor(0,0,0,0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // Render text overlays on top of WebGL output
      if (textOverlays.length > 0 || (showTextPreview && currentText.trim() && activeTab === 'text')) {
        const ctx2d = document.createElement('canvas').getContext('2d');
        ctx2d.canvas.width = gl.canvas.width;
        ctx2d.canvas.height = gl.canvas.height;
        
        // Copy current WebGL content
        ctx2d.drawImage(gl.canvas, 0, 0);
        
        // Draw live preview text (being edited)
        if (showTextPreview && currentText.trim() && activeTab === 'text') {
          const fontStyle = `${textStyle.bold ? 'bold' : ''} ${textStyle.italic ? 'italic' : ''} ${textStyle.fontSize}px ${textStyle.fontFamily}`;
          ctx2d.font = fontStyle.trim();
          ctx2d.textAlign = textStyle.align;
          ctx2d.textBaseline = 'top';
          
          const x = (textStyle.x / 100) * gl.canvas.width;
          const y = (textStyle.y / 100) * gl.canvas.height;
          
          ctx2d.save();
          ctx2d.translate(x, y);
          ctx2d.rotate((textStyle.rotation * Math.PI) / 180);
          ctx2d.globalAlpha = textStyle.opacity * 0.8;
          
          const metrics = ctx2d.measureText(currentText);
          const textWidth = metrics.width;
          const textHeight = textStyle.fontSize * 1.2;
          const padding = textStyle.backgroundPadding || 5;
          
          // Draw background
          if (textStyle.backgroundColor && textStyle.backgroundColor !== 'transparent') {
            ctx2d.fillStyle = textStyle.backgroundColor;
            ctx2d.fillRect(-padding, -padding, textWidth + padding * 2, textHeight + padding * 2);
          }
          
          // Draw shadow
          if (textStyle.shadowBlur > 0) {
            ctx2d.shadowColor = textStyle.shadowColor;
            ctx2d.shadowBlur = textStyle.shadowBlur;
            ctx2d.shadowOffsetX = textStyle.shadowOffsetX;
            ctx2d.shadowOffsetY = textStyle.shadowOffsetY;
          }
          
          // Draw stroke/outline
          if (textStyle.strokeWidth > 0) {
            ctx2d.strokeStyle = textStyle.strokeColor;
            ctx2d.lineWidth = textStyle.strokeWidth;
            ctx2d.lineJoin = 'round';
            ctx2d.miterLimit = 2;
            ctx2d.strokeText(currentText, 0, 0);
          }
          
          // Draw fill
          ctx2d.fillStyle = textStyle.color;
          ctx2d.fillText(currentText, 0, 0);
          
          // Draw underline
          if (textStyle.underline) {
            ctx2d.shadowColor = 'transparent';
            ctx2d.shadowBlur = 0;
            ctx2d.strokeStyle = textStyle.color;
            ctx2d.lineWidth = Math.max(1, textStyle.fontSize * 0.05);
            ctx2d.beginPath();
            ctx2d.moveTo(0, textHeight * 0.9);
            ctx2d.lineTo(textWidth, textHeight * 0.9);
            ctx2d.stroke();
          }
          
          ctx2d.restore();
          
          // Draw preview border
          ctx2d.strokeStyle = '#10B981';
          ctx2d.lineWidth = 2;
          ctx2d.setLineDash([5, 5]);
          ctx2d.strokeRect(x - 5, y - 5, textWidth + 10, textHeight + 10);
          ctx2d.setLineDash([]);
        }
        
        // Draw text overlays
        textOverlays.forEach(text => {
          const fontStyle = `${text.bold ? 'bold' : ''} ${text.italic ? 'italic' : ''} ${text.fontSize}px ${text.fontFamily}`;
          ctx2d.font = fontStyle.trim();
          ctx2d.textAlign = text.align;
          ctx2d.textBaseline = 'top';
          
          const x = (text.x / 100) * gl.canvas.width;
          const y = (text.y / 100) * gl.canvas.height;
          
          ctx2d.save();
          ctx2d.translate(x, y);
          ctx2d.rotate((text.rotation || 0) * Math.PI / 180);
          ctx2d.globalAlpha = text.opacity || 1;
          
          const metrics = ctx2d.measureText(text.content);
          const textWidth = metrics.width;
          const textHeight = text.fontSize * 1.2;
          const padding = text.backgroundPadding || 5;
          
          // Draw background
          if (text.backgroundColor && text.backgroundColor !== 'transparent') {
            ctx2d.fillStyle = text.backgroundColor;
            ctx2d.fillRect(-padding, -padding, textWidth + padding * 2, textHeight + padding * 2);
          }
          
          // Draw shadow
          if (text.shadowBlur > 0) {
            ctx2d.shadowColor = text.shadowColor;
            ctx2d.shadowBlur = text.shadowBlur;
            ctx2d.shadowOffsetX = text.shadowOffsetX;
            ctx2d.shadowOffsetY = text.shadowOffsetY;
          }
          
          // Draw stroke/outline
          if (text.strokeWidth > 0) {
            ctx2d.strokeStyle = text.strokeColor;
            ctx2d.lineWidth = text.strokeWidth;
            ctx2d.lineJoin = 'round';
            ctx2d.miterLimit = 2;
            ctx2d.strokeText(text.content, 0, 0);
          }
          
          // Draw fill
          ctx2d.fillStyle = text.color;
          ctx2d.fillText(text.content, 0, 0);
          
          // Draw underline
          if (text.underline) {
            ctx2d.shadowColor = 'transparent';
            ctx2d.shadowBlur = 0;
            ctx2d.strokeStyle = text.color;
            ctx2d.lineWidth = Math.max(1, text.fontSize * 0.05);
            ctx2d.beginPath();
            ctx2d.moveTo(0, textHeight * 0.9);
            ctx2d.lineTo(textWidth, textHeight * 0.9);
            ctx2d.stroke();
          }
          
          ctx2d.restore();
          
          // Draw selection indicator for selected text
          if (text.id === selectedTextId && activeTab === 'text') {
            ctx2d.font = fontStyle.trim();
            const metrics = ctx2d.measureText(text.content);
            const width = metrics.width;
            const height = text.fontSize * 1.2;
            const padding = 8;
            
            ctx2d.save();
            ctx2d.translate(x, y);
            ctx2d.rotate((text.rotation || 0) * Math.PI / 180);
            
            // Selection box
            ctx2d.strokeStyle = '#3B82F6';
            ctx2d.lineWidth = 2;
            ctx2d.setLineDash([5, 5]);
            ctx2d.strokeRect(-padding, -padding, width + padding * 2, height + padding * 2);
            ctx2d.setLineDash([]);
            
            // Corner handles
            const handleSize = 10;
            ctx2d.fillStyle = '#3B82F6';
            ctx2d.fillRect(-padding - handleSize/2, -padding - handleSize/2, handleSize, handleSize);
            ctx2d.fillRect(width + padding - handleSize/2, -padding - handleSize/2, handleSize, handleSize);
            ctx2d.fillRect(-padding - handleSize/2, height + padding - handleSize/2, handleSize, handleSize);
            ctx2d.fillRect(width + padding - handleSize/2, height + padding - handleSize/2, handleSize, handleSize);
            
            // Rotation handle
            ctx2d.beginPath();
            ctx2d.arc(width / 2, -padding - 20, 6, 0, Math.PI * 2);
            ctx2d.fillStyle = '#10B981';
            ctx2d.fill();
            ctx2d.strokeStyle = '#FFF';
            ctx2d.lineWidth = 2;
            ctx2d.stroke();
            
            ctx2d.restore();
          }
        });
        
        // Draw back to WebGL canvas
        const tempTexture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tempTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ctx2d.canvas);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        gl.deleteTexture(tempTexture);
      }
    } catch (err) {
      console.error("Render Loop Failure:", err);
    }
  }, [filters, image, textOverlays, selectedTextId, activeTab, currentText, textStyle, showTextPreview]);

  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    glRef.current = null;
  }, [image]);

  useEffect(() => {
    if (image && canvasRef.current && !glRef.current) {
      initWebGL(canvasRef.current, image);
    }
  }, [image, initWebGL]);

  // Make canvas responsive to window size / orientation and touch-friendly
  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      // style: keep max width 100% and auto height to preserve aspect
      canvas.style.maxWidth = '100%';
      canvas.style.height = 'auto';
      // if GL is initialized, trigger a redraw which will resize internal buffer
      renderWebGL();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    // call once to apply
    handleResize();
    return () => { window.removeEventListener('resize', handleResize); window.removeEventListener('orientationchange', handleResize); };
  }, [renderWebGL]);

  const handleCanvasTouch = useCallback((e) => {
    // Prevent the browser from scrolling when interacting with the canvas
    if (e.cancelable) e.preventDefault();
  }, []);

  const handleWheel = useCallback((e) => {
    // zoom with wheel while preventing page scroll
    e.preventDefault();
    const delta = e.deltaY || e.detail || 0;
    setZoom(z => {
      const nz = z - delta * 0.001;
      return Math.max(0.1, Math.min(3, nz));
    });
  }, []);

  useEffect(() => { renderWebGL(); }, [filters, renderWebGL]);

  const handleImageUpload = (file) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError("Please upload an image file.");
      return;
    }
    
    setLoading(true);
    const reader = new FileReader();
    reader.onerror = () => { setError("Failed to read file."); setLoading(false); };
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => { setError("Failed to decode image."); setLoading(false); };
      img.onload = () => {
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight, size: file.size });
        setImage(img);
        const defaultFilters = { brightness: 0, contrast: 0, saturation: 0, hue: 0, grayscale: false, blur: 0, sharpen: 0, exposure: 0, temperature: 0, tint: 0, vignette: 0, grain: 0 };
        setFilters(defaultFilters);
        setHistory([{ filters: defaultFilters, imgSrc: img.src, dimensions: { width: img.width, height: img.height, size: file.size } }]);
        setHistoryIndex(0);
        setLoading(false);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  };

  const applyTransformation = (type) => {
    if (!image) return;
    setLoading(true);
    try {
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      if (type === 'rotate') {
        tempCanvas.width = image.naturalHeight; tempCanvas.height = image.naturalWidth;
        ctx.translate(tempCanvas.width / 2, tempCanvas.height / 2);
        ctx.rotate(Math.PI / 2);
        ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
      } else if (type === 'flipH') {
        tempCanvas.width = image.naturalWidth; tempCanvas.height = image.naturalHeight;
        ctx.translate(tempCanvas.width, 0); ctx.scale(-1, 1);
        ctx.drawImage(image, 0, 0);
      } else if (type === 'flipV') {
        tempCanvas.width = image.naturalWidth; tempCanvas.height = image.naturalHeight;
        ctx.translate(0, tempCanvas.height); ctx.scale(1, -1);
        ctx.drawImage(image, 0, 0);
      }
      const newDataUrl = tempCanvas.toDataURL();
      const newImg = new Image();
      newImg.onload = () => {
        setImage(newImg);
        setDimensions({ width: newImg.width, height: newImg.height, size: dimensions.size });
        glRef.current = null;
        addToHistory({ imgSrc: newDataUrl, dimensions: { width: newImg.width, height: newImg.height, size: dimensions.size } });
        setLoading(false);
      };
      newImg.src = newDataUrl;
    } catch (err) { setLoading(false); }
  };

  const commitCrop = () => {
    if (!image || !canvasRef.current) return;
    setLoading(true);
    try {
      const canvas = canvasRef.current;
      // calculate using displayed size -> map to image pixels
      const disp = canvas.getBoundingClientRect();
      const dispW = disp.width || canvas.width;
      const dispH = disp.height || canvas.height;
      const scaleX = image.naturalWidth / dispW;
      const scaleY = image.naturalHeight / dispH;
      const cropX_disp = (cropRect.x / 100) * dispW;
      const cropY_disp = (cropRect.y / 100) * dispH;
      const cropW_disp = (cropRect.w / 100) * dispW;
      const cropH_disp = (cropRect.h / 100) * dispH;
      const cropX = Math.round(cropX_disp * scaleX);
      const cropY = Math.round(cropY_disp * scaleY);
      const cropW = Math.max(1, Math.round(cropW_disp * scaleX));
      const cropH = Math.max(1, Math.round(cropH_disp * scaleY));
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = cropW;
      tempCanvas.height = cropH;
      const ctx = tempCanvas.getContext('2d');
      ctx.drawImage(image, cropX, cropY, cropW, cropH, 0, 0, tempCanvas.width, tempCanvas.height);
      const croppedDataUrl = tempCanvas.toDataURL();
      const newImg = new Image();
      newImg.onload = () => {
        setImage(newImg);
        setDimensions({ width: newImg.width, height: newImg.height, size: dimensions.size });
        glRef.current = null;
        setIsCropping(false);
        setCropRect({ x: 10, y: 10, w: 80, h: 80 });
        addToHistory({ imgSrc: croppedDataUrl, dimensions: { width: newImg.width, height: newImg.height, size: dimensions.size } });
        setLoading(false);
      };
      newImg.src = croppedDataUrl;
    } catch (err) { setLoading(false); }
  };

  const addToHistory = (overrides = {}) => {
    const snapshot = {
      filters: overrides.filters || { ...filters },
      imgSrc: overrides.imgSrc || image.src,
      dimensions: overrides.dimensions || { ...dimensions }
    };
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(snapshot);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const undo = () => {
    if (historyIndex > 0) {
      const prev = history[historyIndex - 1];
      setFilters(prev.filters);
      if (prev.imgSrc !== image.src) {
        const img = new Image();
        img.onload = () => { setImage(img); setDimensions(prev.dimensions); glRef.current = null; };
        img.src = prev.imgSrc;
      }
      setHistoryIndex(historyIndex - 1);
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      const next = history[historyIndex + 1];
      setFilters(next.filters);
      if (next.imgSrc !== image.src) {
        const img = new Image();
        img.onload = () => { setImage(img); setDimensions(next.dimensions); glRef.current = null; };
        img.src = next.imgSrc;
      }
      setHistoryIndex(historyIndex + 1);
    }
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (glRef.current) glRef.current.finish();
    
    // Create a temporary canvas with custom dimensions
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = exportDimensions.width;
    exportCanvas.height = exportDimensions.height;
    const ctx = exportCanvas.getContext('2d');
    
    // Draw the original canvas scaled to new dimensions
    ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, 0, 0, exportDimensions.width, exportDimensions.height);
    
    const link = document.createElement('a');
    link.download = `estudio-${Date.now()}.${exportConfig.format.split('/')[1]}`;
    link.href = exportCanvas.toDataURL(exportConfig.format, exportConfig.quality);
    link.click();
    setShowExportModal(false);
  };

  const estimateDataURLBytes = (dataURL) => {
    if (!dataURL) return 0;
    const base64 = dataURL.split(',')[1] || '';
    return Math.ceil((base64.length * 3) / 4);
  };

  const adjustExportSize = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const fmt = exportConfig.format;
    if (fmt === 'image/png') {
      setError('PNG is lossless — try JPEG or WEBP to control file size.');
      return;
    }
    const target = parseInt(targetSizeKB, 10);
    if (!target || target <= 0) return;

    const targetBytes = target * 1024;
    let lo = 0.1, hi = 1.0;
    let best = { q: exportConfig.quality, diff: Infinity, bytes: 0 };

    for (let i = 0; i < 12; i++) {
      const q = (lo + hi) / 2;
      const data = canvas.toDataURL(fmt, q);
      const bytes = estimateDataURLBytes(data);
      const diff = bytes - targetBytes;
      if (Math.abs(diff) < best.diff) best = { q, diff: Math.abs(diff), bytes };
      if (Math.abs(diff) <= Math.max(1024, Math.round(targetBytes * 0.03))) break;
      if (bytes > targetBytes) hi = q; else lo = q;
    }

    setExportConfig(c => ({ ...c, quality: Math.max(0.01, Math.min(1, best.q)) }));
    setError(null);
  };

  const colorDist = (r1,g1,b1, r2,g2,b2) => {
    const dr = r1-r2, dg = g1-g2, db = b1-b2;
    return Math.sqrt(dr*dr + dg*dg + db*db);
  };

  const floodFillMask = (imgd, w, h, threshold) => {
    const data = imgd.data;
    const visited = new Uint8Array(w*h);
    const mask = new Uint8ClampedArray(w*h);
    const stack = [];

    const box = Math.max(2, Math.floor(Math.min(w,h)*0.02));
    const sample = (sx,sy) => {
      let r=0,g=0,b=0,c=0;
      for (let y=sy; y<Math.min(h, sy+box); y++){
        for (let x=sx; x<Math.min(w, sx+box); x++){
          const i = (y*w + x)*4; r+=data[i]; g+=data[i+1]; b+=data[i+2]; c++;
        }
      }
      return [Math.round(r/c), Math.round(g/c), Math.round(b/c)];
    };

    const corners = [ [0,0], [Math.max(0,w-box),0], [0,Math.max(0,h-box)], [Math.max(0,w-box),Math.max(0,h-box)] ];
    for (const [cx,cy] of corners) {
      const [sr,sg,sb] = sample(cx,cy);
      for (let yy=cy; yy<Math.min(h, cy+box); yy++) for (let xx=cx; xx<Math.min(w, cx+box); xx++) {
        const idx = yy*w + xx; const di = idx*4;
        const d = colorDist(data[di], data[di+1], data[di+2], sr, sg, sb);
        if (d <= threshold) { visited[idx]=1; stack.push(idx); }
      }
    }

    while(stack.length){
      const idx = stack.pop();
      const x = idx % w, y = Math.floor(idx / w);
      mask[idx] = 0;
      const neighbors = [ [x+1,y],[x-1,y],[x,y+1],[x,y-1] ];
      for (const [nx,ny] of neighbors){
        if (nx<0||ny<0||nx>=w||ny>=h) continue;
        const nidx = ny*w + nx;
        if (visited[nidx]) continue;
        const di = nidx*4;
        const d = colorDist(data[di], data[di+1], data[di+2], data[idx*4], data[idx*4+1], data[idx*4+2]);
        if (d <= threshold) { visited[nidx]=1; stack.push(nidx); }
      }
    }

    for (let i=0;i<w*h;i++) if (mask[i] === 0) mask[i]=0; else mask[i]=255;
    return mask;
  };

  const boxBlurMask = (mask, w, h, radius) => {
    if (radius <= 0) return mask;
    const tmp = new Uint8ClampedArray(w*h);
    const r = Math.max(1, Math.round(radius));
    for (let y=0;y<h;y++){
      let sum=0; let count=0;
      for (let x=-r;x<w+r;x++){
        const addX = x + r;
        if (addX>=0 && addX<w) { sum += mask[y*w + addX]; count++; }
        const remX = x - r - 1;
        if (remX>=0 && remX<w) { sum -= mask[y*w + remX]; count--; }
        if (x>=0 && x<w) tmp[y*w + x] = Math.round(sum / count);
      }
    }
    const out = new Uint8ClampedArray(w*h);
    for (let x=0;x<w;x++){
      let sum=0; let count=0;
      for (let y=-r;y<h+r;y++){
        const addY = y + r;
        if (addY>=0 && addY<h) { sum += tmp[addY*w + x]; count++; }
        const remY = y - r - 1;
        if (remY>=0 && remY<h) { sum -= tmp[remY*w + x]; count--; }
        if (y>=0 && y<h) out[y*w + x] = Math.round(sum / count);
      }
    }
    return out;
  };

  const removeBackground = async () => {
    if (!image) return;
    setProcessingBg(true);
    try {
      const w = image.naturalWidth, h = image.naturalHeight;
      const temp = document.createElement('canvas'); temp.width = w; temp.height = h;
      const ctx = temp.getContext('2d');
      ctx.drawImage(image,0,0,w,h);
      const imgd = ctx.getImageData(0,0,w,h);
      const threshold = Number(bgThreshold) || 60;
      let mask = floodFillMask(imgd, w, h, threshold);
      const blurred = boxBlurMask(mask, w, h, Number(feather) || 8);
      const out = ctx.createImageData(w,h);
      const src = imgd.data;
      for (let i=0;i<w*h;i++){
        out.data[i*4+0] = src[i*4+0];
        out.data[i*4+1] = src[i*4+1];
        out.data[i*4+2] = src[i*4+2];
        out.data[i*4+3] = blurred[i];
      }
      ctx.putImageData(out,0,0);
      const png = temp.toDataURL('image/png');
      const newImg = new Image();
      newImg.onload = () => {
        setImage(newImg);
        setDimensions({ width: newImg.width, height: newImg.height, size: Math.round((png.length*3)/4) });
        glRef.current = null;
        addToHistory({ imgSrc: png, dimensions: { width: newImg.width, height: newImg.height, size: Math.round((png.length*3)/4) } });
        setProcessingBg(false);
      };
      newImg.src = png;
    } catch (err) {
      setProcessingBg(false);
      setError('Background removal failed.');
    }
  };

  const addTextOverlay = () => {
    if (!currentText.trim()) return;
    
    if (selectedTextId) {
      // Update existing text
      updateTextOverlay(selectedTextId, {
        content: currentText,
        ...textStyle
      });
      setSelectedTextId(null);
      setCurrentText('');
      setShowTextPreview(false);
    } else {
      // Add new text
      const newTextOverlay = {
        id: Date.now(),
        content: currentText,
        ...textStyle
      };
      setTextOverlays([...textOverlays, newTextOverlay]);
      setCurrentText('');
      setShowTextPreview(false);
    }
    addToHistory();
  };

  const updateTextOverlay = (id, updates) => {
    setTextOverlays(textOverlays.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTextOverlay = (id) => {
    setTextOverlays(textOverlays.filter(t => t.id !== id));
    setSelectedTextId(null);
    addToHistory();
  };

  const applyTextsToImage = () => {
    if (!image || textOverlays.length === 0) return;
    setLoading(true);
    try {
      const tempCanvas = document.createElement('canvas');
      const ctx = tempCanvas.getContext('2d');
      tempCanvas.width = image.naturalWidth;
      tempCanvas.height = image.naturalHeight;
      
      // Draw current image
      ctx.drawImage(canvasRef.current, 0, 0, tempCanvas.width, tempCanvas.height);
      
      // Draw all text overlays
      textOverlays.forEach(text => {
        const fontStyle = `${text.bold ? 'bold' : ''} ${text.italic ? 'italic' : ''} ${text.fontSize}px ${text.fontFamily}`;
        ctx.font = fontStyle.trim();
        ctx.textAlign = text.align;
        ctx.textBaseline = 'top';
        
        const x = (text.x / 100) * tempCanvas.width;
        const y = (text.y / 100) * tempCanvas.height;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((text.rotation || 0) * Math.PI / 180);
        ctx.globalAlpha = text.opacity || 1;
        
        const metrics = ctx.measureText(text.content);
        const textWidth = metrics.width;
        const textHeight = text.fontSize * 1.2;
        const padding = text.backgroundPadding || 5;
        
        // Draw background
        if (text.backgroundColor && text.backgroundColor !== 'transparent') {
          ctx.fillStyle = text.backgroundColor;
          ctx.fillRect(-padding, -padding, textWidth + padding * 2, textHeight + padding * 2);
        }
        
        // Draw shadow
        if (text.shadowBlur > 0) {
          ctx.shadowColor = text.shadowColor;
          ctx.shadowBlur = text.shadowBlur;
          ctx.shadowOffsetX = text.shadowOffsetX;
          ctx.shadowOffsetY = text.shadowOffsetY;
        }
        
        // Draw stroke
        if (text.strokeWidth > 0) {
          ctx.strokeStyle = text.strokeColor;
          ctx.lineWidth = text.strokeWidth;
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;
          ctx.strokeText(text.content, 0, 0);
        }
        
        // Draw fill
        ctx.fillStyle = text.color;
        ctx.fillText(text.content, 0, 0);
        
        // Draw underline
        if (text.underline) {
          ctx.shadowColor = 'transparent';
          ctx.shadowBlur = 0;
          ctx.strokeStyle = text.color;
          ctx.lineWidth = Math.max(1, text.fontSize * 0.05);
          ctx.beginPath();
          ctx.moveTo(0, textHeight * 0.9);
          ctx.lineTo(textWidth, textHeight * 0.9);
          ctx.stroke();
        }
        
        ctx.restore();
      });
      
      const newDataUrl = tempCanvas.toDataURL();
      const newImg = new Image();
      newImg.onload = () => {
        setImage(newImg);
        glRef.current = null;
        setTextOverlays([]);
        addToHistory({ imgSrc: newDataUrl });
        setLoading(false);
      };
      newImg.src = newDataUrl;
    } catch (err) {
      console.error('Failed to apply text', err);
      setLoading(false);
    }
  };

  // Text dragging and resizing functions
  const getTextBounds = (text, canvasWidth, canvasHeight) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const fontStyle = `${text.bold ? 'bold' : ''} ${text.italic ? 'italic' : ''} ${text.fontSize}px ${text.fontFamily}`;
    ctx.font = fontStyle.trim();
    const metrics = ctx.measureText(text.content);
    const width = metrics.width;
    const height = text.fontSize * 1.2;
    
    const x = (text.x / 100) * canvasWidth;
    const y = (text.y / 100) * canvasHeight;
    
    return { x, y, width, height };
  };

  const isPointInResizeHandle = (px, py, text, canvasWidth, canvasHeight) => {
    const bounds = getTextBounds(text, canvasWidth, canvasHeight);
    const handleSize = 12;
    const padding = 8;
    
    // Check all four corners
    const corners = [
      { x: bounds.x - padding, y: bounds.y - padding }, // top-left
      { x: bounds.x + bounds.width + padding, y: bounds.y - padding }, // top-right
      { x: bounds.x - padding, y: bounds.y + bounds.height + padding }, // bottom-left
      { x: bounds.x + bounds.width + padding, y: bounds.y + bounds.height + padding } // bottom-right
    ];
    
    for (const corner of corners) {
      if (px >= corner.x - handleSize/2 && px <= corner.x + handleSize/2 &&
          py >= corner.y - handleSize/2 && py <= corner.y + handleSize/2) {
        return true;
      }
    }
    return false;
  };

  const isPointInText = (px, py, text, canvasWidth, canvasHeight) => {
    const bounds = getTextBounds(text, canvasWidth, canvasHeight);
    return px >= bounds.x && px <= bounds.x + bounds.width &&
           py >= bounds.y && py <= bounds.y + bounds.height;
  };

  const handleTextMouseDown = (e) => {
    if (!canvasRef.current || textOverlays.length === 0 || activeTab !== 'text' || isCropping) return;
    
    // Handle both mouse and touch events
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;
    
    // Convert to canvas coordinates
    const canvasX = (mouseX / rect.width) * canvas.width;
    const canvasY = (mouseY / rect.height) * canvas.height;
    
    // Check from top to bottom (reverse order so top text is selected first)
    for (let i = textOverlays.length - 1; i >= 0; i--) {
      const text = textOverlays[i];
      
      // Check if clicking on resize handle first
      if (text.id === selectedTextId && isPointInResizeHandle(canvasX, canvasY, text, canvas.width, canvas.height)) {
        setIsResizingText(true);
        resizeStartRef.current = {
          mouseX: canvasX,
          mouseY: canvasY,
          fontSize: text.fontSize
        };
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      
      // Then check if clicking on text body
      if (isPointInText(canvasX, canvasY, text, canvas.width, canvas.height)) {
        setSelectedTextId(text.id);
        setIsDraggingText(true);
        const bounds = getTextBounds(text, canvas.width, canvas.height);
        dragOffsetRef.current = {
          x: canvasX - bounds.x,
          y: canvasY - bounds.y
        };
        e.preventDefault();
        e.stopPropagation();
        return;
      }
    }
    
    // Clicked on empty space - deselect
    setSelectedTextId(null);
  };

  const handleTextMouseMove = (e) => {
    if (!canvasRef.current || !selectedTextId) return;
    
    // Handle both mouse and touch events
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mouseX = clientX - rect.left;
    const mouseY = clientY - rect.top;
    
    // Convert to canvas coordinates
    const canvasX = (mouseX / rect.width) * canvas.width;
    const canvasY = (mouseY / rect.height) * canvas.height;
    
    if (isResizingText) {
      // Calculate distance moved
      const deltaX = canvasX - resizeStartRef.current.mouseX;
      const deltaY = canvasY - resizeStartRef.current.mouseY;
      const delta = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
      
      // Determine if we're increasing or decreasing size based on direction
      const isIncreasing = deltaX + deltaY > 0;
      const scaleFactor = isIncreasing ? 1 : -1;
      
      // Calculate new font size
      const newFontSize = Math.max(12, Math.min(200, resizeStartRef.current.fontSize + (delta * scaleFactor * 0.5)));
      
      updateTextOverlay(selectedTextId, { fontSize: Math.round(newFontSize) });
      setTextStyle(prev => ({ ...prev, fontSize: Math.round(newFontSize) }));
      
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    
    if (isDraggingText) {
      const newX = ((canvasX - dragOffsetRef.current.x) / canvas.width) * 100;
      const newY = ((canvasY - dragOffsetRef.current.y) / canvas.height) * 100;
      
      // Clamp to canvas bounds
      const clampedX = Math.max(0, Math.min(95, newX));
      const clampedY = Math.max(0, Math.min(95, newY));
      
      updateTextOverlay(selectedTextId, { x: clampedX, y: clampedY });
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const handleTextMouseUp = () => {
    if (isDraggingText || isResizingText) {
      setIsDraggingText(false);
      setIsResizingText(false);
      addToHistory();
    }
  };

  const moveTextLayer = (id, direction) => {
    const index = textOverlays.findIndex(t => t.id === id);
    if (index === -1) return;
    
    const newOverlays = [...textOverlays];
    if (direction === 'up' && index < textOverlays.length - 1) {
      [newOverlays[index], newOverlays[index + 1]] = [newOverlays[index + 1], newOverlays[index]];
    } else if (direction === 'down' && index > 0) {
      [newOverlays[index], newOverlays[index - 1]] = [newOverlays[index - 1], newOverlays[index]];
    } else if (direction === 'front') {
      const text = newOverlays.splice(index, 1)[0];
      newOverlays.push(text);
    } else if (direction === 'back') {
      const text = newOverlays.splice(index, 1)[0];
      newOverlays.unshift(text);
    }
    setTextOverlays(newOverlays);
    addToHistory();
  };

  const duplicateText = (id) => {
    const text = textOverlays.find(t => t.id === id);
    if (!text) return;
    const newText = {
      ...text,
      id: Date.now(),
      x: text.x + 5,
      y: text.y + 5
    };
    setTextOverlays([...textOverlays, newText]);
    setSelectedTextId(newText.id);
    addToHistory();
  };

  const loadU2NetModel = async (modelUrl = '/models/u2netp.onnx') => {
    if (aiSessionRef.current) return setAiModelLoaded(true);
    setAiLoading(true);
    try {
      // Try local package import first (after `npm install`), then global, then CDN
      let ort;
      try {
        const modLocal = await import('onnxruntime-web');
        ort = (modLocal && modLocal.default) ? modLocal.default : modLocal;
        console.log('onnxruntime-web: loaded from local package');
        if (ort && ort.env && ort.env.wasm) {
          // prefer CDN for wasm assets to avoid dev-server transform issues
          ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/';
          console.log('onnxruntime-web: wasmPaths set to CDN');
        }
      } catch (localErr) {
        console.warn('onnxruntime-web local import failed:', localErr && localErr.message ? localErr.message : localErr);
        if (typeof window !== 'undefined' && window.ort) {
          ort = window.ort;
          console.log('onnxruntime-web: using window.ort');
        } else {
          const modCdn = await import('https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/ort.min.js');
          ort = (modCdn && modCdn.default) ? modCdn.default : modCdn;
          console.log('onnxruntime-web: loaded from CDN');
          if (ort && ort.env && ort.env.wasm) {
            ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web/dist/';
          }
        }
      }

      if (!ort || !ort.InferenceSession || !ort.InferenceSession.create) throw new Error('onnxruntime not available');
      // verify model is reachable
      try {
        const r = await fetch(modelUrl, { method: 'HEAD' });
        if (!r.ok) throw new Error(`Model not found at ${modelUrl} (status ${r.status})`);
      } catch (e) {
        throw new Error(`Failed to fetch model at ${modelUrl}: ${e.message}`);
      }

      const session = await ort.InferenceSession.create(modelUrl);
      aiSessionRef.current = { ort, session };
      setAiModelLoaded(true);
      setError(null);
    } catch (err) {
      console.error('Failed to load ONNX model', err);
      if (err.message && err.message.includes('protobuf')) {
        setError('Model file corrupt or not an ONNX file. Ensure `/public/models/u2netp.onnx` is a valid ONNX model.');
      } else if (err.message && err.message.includes('Model not found')) {
        setError(err.message);
      } else {
        setError('Failed to load AI model. Place `u2netp.onnx` in `public/models/` and ensure runtime is available.');
      }
    } finally {
      setAiLoading(false);
    }
  };

  const runU2Net = async () => {
    if (!image) return;
    if (!aiSessionRef.current) { setError('AI model not loaded. Click "Load Model" first.'); return; }
    setAiProcessing(true);
    try {
      const { ort, session } = aiSessionRef.current;
      const MODEL_SIZE = 320;
      const inCanvas = document.createElement('canvas');
      inCanvas.width = MODEL_SIZE; inCanvas.height = MODEL_SIZE;
      const ictx = inCanvas.getContext('2d');
      ictx.drawImage(image, 0, 0, MODEL_SIZE, MODEL_SIZE);
      const id = ictx.getImageData(0,0,MODEL_SIZE,MODEL_SIZE).data;
      const floats = new Float32Array(1*3*MODEL_SIZE*MODEL_SIZE);
      let ptr = 0;
      for (let c=0;c<3;c++){
        for (let y=0;y<MODEL_SIZE;y++){
          for (let x=0;x<MODEL_SIZE;x++){
            const i = (y*MODEL_SIZE + x)*4;
            const v = id[i + (2-c)] / 255.0;
            floats[ptr++] = v;
          }
        }
      }
      const inputName = session.inputNames && session.inputNames[0];
      const tensor = new ort.Tensor('float32', floats, [1,3,MODEL_SIZE,MODEL_SIZE]);
      const feeds = {};
      feeds[inputName] = tensor;
      const results = await session.run(feeds);
      const outName = session.outputNames && session.outputNames[0];
      const outTensor = results[outName];
      const maskData = outTensor.data;
      const maskCanvas = document.createElement('canvas'); maskCanvas.width = MODEL_SIZE; maskCanvas.height = MODEL_SIZE;
      const mctx = maskCanvas.getContext('2d');
      const maskImage = mctx.createImageData(MODEL_SIZE, MODEL_SIZE);
      for (let i=0;i<MODEL_SIZE*MODEL_SIZE;i++){
        const v = maskData[i];
        const a = Math.max(0, Math.min(1, v));
        const iv = Math.round(a * 255);
        maskImage.data[i*4+0] = iv;
        maskImage.data[i*4+1] = iv;
        maskImage.data[i*4+2] = iv;
        maskImage.data[i*4+3] = 255;
      }
      mctx.putImageData(maskImage, 0, 0);
      const finalMaskCanvas = document.createElement('canvas'); finalMaskCanvas.width = image.naturalWidth; finalMaskCanvas.height = image.naturalHeight;
      const fctx = finalMaskCanvas.getContext('2d');
      fctx.drawImage(maskCanvas, 0, 0, image.naturalWidth, image.naturalHeight);
      const maskImgData = fctx.getImageData(0,0,image.naturalWidth, image.naturalHeight).data;
      const temp = document.createElement('canvas'); temp.width = image.naturalWidth; temp.height = image.naturalHeight;
      const ctx = temp.getContext('2d');
      ctx.drawImage(image,0,0,temp.width,temp.height);
      const src = ctx.getImageData(0,0,temp.width,temp.height);
      for (let i=0;i<temp.width*temp.height;i++){
        const a = maskImgData[i*4];
        src.data[i*4+3] = a;
      }
      ctx.putImageData(src,0,0);
      const png = temp.toDataURL('image/png');
      const newImg = new Image();
      newImg.onload = () => {
        setImage(newImg);
        setDimensions({ width: newImg.width, height: newImg.height, size: Math.round((png.length*3)/4) });
        glRef.current = null;
        addToHistory({ imgSrc: png, dimensions: { width: newImg.width, height: newImg.height, size: Math.round((png.length*3)/4) } });
        setAiProcessing(false);
      };
      newImg.src = png;
    } catch (err) {
      console.error('AI remove failed', err);
      setError('AI background removal failed. Check console for details.');
      setAiProcessing(false);
    }
  };

  return (
    <div className="h-screen bg-slate-950 text-slate-200 font-sans flex flex-col overflow-hidden">
      <header className="h-12 lg:h-14 border-b border-slate-800/50 flex items-center justify-between px-3 md:px-6 bg-slate-900/80 backdrop-blur-xl z-50 flex-shrink-0">
        <div className="flex items-center gap-2 md:gap-4">
          <div className="w-7 h-7 md:w-8 md:h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/20">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/>
              <path d="M9 9h6M9 15h4"/>
            </svg>
          </div>
          <h1 className="font-bold text-xs md:text-sm tracking-[0.2em] uppercase bg-gradient-to-r from-white via-blue-200 to-purple-300 bg-clip-text text-transparent">
            ESTUDIO
          </h1>
          <div className="hidden lg:flex items-center gap-2 ml-2">
            <div className="h-4 w-px bg-slate-700" />
            <button onClick={undo} disabled={historyIndex <= 0} className="p-1.5 hover:bg-slate-800 rounded-lg disabled:opacity-20 transition-all"><Undo size={16}/></button>
            <button onClick={redo} disabled={historyIndex >= history.length - 1} className="p-1.5 hover:bg-slate-800 rounded-lg disabled:opacity-20 transition-all"><Redo size={16}/></button>
          </div>
        </div>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="hidden lg:flex flex-col items-end text-[10px] font-mono text-slate-500">
             <span>{dimensions.width}x{dimensions.height} PX</span>
             <span>{formatBytes(dimensions.size)}</span>
          </div>
          <button onClick={() => { 
            const canvas = canvasRef.current;
            if (canvas) {
              setExportDimensions({ width: canvas.width, height: canvas.height, maintainAspectRatio: true });
            }
            setShowExportModal(true);
          }} disabled={!image} className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 disabled:from-slate-800 disabled:to-slate-800 px-3 md:px-4 py-2 md:py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 md:gap-2 shadow-lg shadow-blue-500/20 transition-all active:scale-95">
            <Download size={14} /> <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex w-72 border-r border-slate-800/50 bg-slate-900/50 backdrop-blur-xl flex-col shrink-0 h-full">
          <nav className="p-3 flex flex-col gap-1.5 border-b border-slate-800/50 flex-shrink-0">
            {[
              { id: 'presets', icon: Sparkles, label: 'Presets' },
              { id: 'adjust', icon: Sun, label: 'Adjust' },
              { id: 'crop', icon: CropIcon, label: 'Transform' },
              { id: 'text', icon: Type, label: 'Text' },
              { id: 'ai', icon: Scissors, label: 'AI' }
            ].map(tab => (
              <button 
                key={tab.id}
                onClick={() => { 
                  setActiveTab(tab.id); 
                  setIsCropping(tab.id === 'crop');
                }}
                className={`flex items-center gap-3 p-3.5 rounded-xl transition-all group ${
                  activeTab === tab.id 
                    ? 'bg-gradient-to-r from-blue-600/20 to-blue-500/10 text-blue-400 shadow-lg shadow-blue-500/10' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                }`}
                aria-label={tab.label}
              >
                <tab.icon size={20} className={activeTab === tab.id ? '' : 'group-hover:scale-110 transition-transform'} />
                <span className="text-xs font-bold uppercase tracking-wider">{tab.label}</span>
              </button>
            ))}  
          </nav>

          <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6 min-h-0">
            {activeTab === 'presets' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="text-xs text-slate-400 uppercase tracking-widest mb-4">Quick Filters</div>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(FILTER_PRESETS).map(([key, preset]) => (
                    <button
                      key={key}
                      onClick={() => { setFilters(preset.filters); addToHistory(); }}
                      className="relative overflow-hidden rounded-xl p-4 bg-slate-800 hover:bg-slate-700 text-left transition-all group"
                    >
                      <div className="text-xs font-bold">{preset.name}</div>
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => { setFilters(FILTER_PRESETS.none.filters); addToHistory(); }}
                  className="w-full py-3 bg-slate-800/50 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-400 flex items-center justify-center gap-2"
                >
                  <RefreshCw size={14} /> Reset All Filters
                </button>
              </div>
            )}
            
            {activeTab === 'adjust' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                {/* Basic Adjustments */}
                <div>
                  <div className="text-xs text-slate-400 uppercase tracking-widest mb-4">Basic</div>
                  <div className="space-y-4">
                    <AdjustmentSlider label="Brightness" icon={Sun} value={filters.brightness} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, brightness: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Contrast" icon={Contrast} value={filters.contrast} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, contrast: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Saturation" icon={Droplets} value={filters.saturation} min={-1} max={1} onChange={v => setFilters(f => ({...f, saturation: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Exposure" icon={Zap} value={filters.exposure || 0} min={-1} max={1} onChange={v => setFilters(f => ({...f, exposure: v}))} onFinal={addToHistory} />
                  </div>
                </div>

                {/* Color Temperature */}
                <div className="pt-6 border-t border-slate-800">
                  <div className="text-xs text-slate-400 uppercase tracking-widest mb-4">Color</div>
                  <div className="space-y-4">
                    <AdjustmentSlider label="Temperature" icon={Thermometer} value={filters.temperature || 0} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, temperature: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Tint" icon={Palette} value={filters.tint || 0} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, tint: v}))} onFinal={addToHistory} />
                  </div>
                </div>

                {/* Effects */}
                <div className="pt-6 border-t border-slate-800">
                  <div className="text-xs text-slate-400 uppercase tracking-widest mb-4">Effects</div>
                  <div className="space-y-4">
                    <AdjustmentSlider label="Sharpen" icon={Maximize} value={filters.sharpen} min={0} max={0.5} step={0.01} onChange={v => setFilters(f => ({...f, sharpen: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Blur" icon={Wind} value={filters.blur} min={0} max={5} step={0.1} onChange={v => setFilters(f => ({...f, blur: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Vignette" icon={Aperture} value={filters.vignette || 0} min={0} max={1} step={0.01} onChange={v => setFilters(f => ({...f, vignette: v}))} onFinal={addToHistory} />
                    <AdjustmentSlider label="Grain" icon={Layers} value={filters.grain || 0} min={0} max={0.2} step={0.01} onChange={v => setFilters(f => ({...f, grain: v}))} onFinal={addToHistory} />
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'crop' && (
              <div className="space-y-4 animate-in fade-in slide-in-from-left-2 duration-300">
                <button onClick={() => applyTransformation('rotate')} className="w-full flex items-center justify-between p-4 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all">
                  <div className="flex items-center gap-3 text-xs font-bold"><RotateCw size={16} /> Rotate 90°</div>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => applyTransformation('flipH')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-bold flex flex-col items-center gap-2"><FlipHorizontal size={16}/> Flip H</button>
                  <button onClick={() => applyTransformation('flipV')} className="p-4 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-bold flex flex-col items-center gap-2"><FlipVertical size={16}/> Flip V</button>
                </div>
                {isCropping && (
                  <div className="mt-8 p-4 bg-slate-800/50 rounded-2xl border border-slate-700 space-y-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 text-center">Aspect Ratio</p>
                    <div className="grid grid-cols-2 gap-2">
                      {['free', '1:1', '4:3', '16:9'].map(ratio => (
                        <button key={ratio} onClick={() => setAspectRatio(ratio)} className={`py-2 text-[10px] font-bold rounded-lg border ${aspectRatio === ratio ? 'bg-blue-600 border-blue-600' : 'bg-slate-900 border-slate-700'}`}>{ratio.toUpperCase()}</button>
                      ))}
                    </div>
                    <button onClick={commitCrop} className="w-full py-4 bg-blue-600 rounded-xl text-xs font-bold shadow-lg">Apply Crop</button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'text' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="space-y-4">
                  <div className="text-xs text-slate-400 uppercase tracking-widest mb-4">Add Text</div>
                  
                  <div className="space-y-3">
                    {selectedTextId && (
                      <div className="p-2 bg-blue-600/20 border border-blue-500 rounded-lg mb-3">
                        <div className="text-xs font-bold text-blue-400 mb-1">✏️ Editing Text</div>
                        <div className="text-[10px] text-blue-300">Changes apply to selected text in real-time</div>
                        <button
                          onClick={() => { setSelectedTextId(null); setCurrentText(''); setShowTextPreview(false); }}
                          className="mt-2 text-[10px] text-blue-400 hover:text-blue-300 underline"
                        >
                          Clear selection & create new text
                        </button>
                      </div>
                    )}
                    <textarea
                      value={currentText}
                      onChange={(e) => { 
                        setCurrentText(e.target.value); 
                        if (selectedTextId) {
                          updateTextOverlay(selectedTextId, { content: e.target.value });
                        } else {
                          setShowTextPreview(true); 
                        }
                      }}
                      onFocus={() => !selectedTextId && setShowTextPreview(true)}
                      placeholder="Enter your text..."
                      className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-blue-500"
                      rows={3}
                    />
                    
                    <div className="space-y-3">
                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Font Family</label>
                        <select
                          value={textStyle.fontFamily}
                          onChange={(e) => { 
                            const newVal = e.target.value;
                            setTextStyle({...textStyle, fontFamily: newVal}); 
                            if (selectedTextId) {
                              updateTextOverlay(selectedTextId, { fontFamily: newVal });
                            } else {
                              setShowTextPreview(true); 
                            }
                          }}
                          className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                        >
                          <option value="Arial">Arial</option>
                          <option value="Helvetica">Helvetica</option>
                          <option value="Times New Roman">Times New Roman</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Courier New">Courier New</option>
                          <option value="Verdana">Verdana</option>
                          <option value="Impact">Impact</option>
                          <option value="Comic Sans MS">Comic Sans MS</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Font Size: {textStyle.fontSize}px</label>
                        <input
                          type="range"
                          min="12"
                          max="200"
                          value={textStyle.fontSize}
                          onChange={(e) => { 
                            const newVal = parseInt(e.target.value);
                            setTextStyle({...textStyle, fontSize: newVal}); 
                            if (selectedTextId) {
                              updateTextOverlay(selectedTextId, { fontSize: newVal });
                            } else {
                              setShowTextPreview(true); 
                            }
                          }}
                          className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Color</label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={textStyle.color}
                            onChange={(e) => { 
                              const newVal = e.target.value;
                              setTextStyle({...textStyle, color: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { color: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className="w-12 h-10 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer"
                          />
                          <input
                            type="text"
                            value={textStyle.color}
                            onChange={(e) => { 
                              const newVal = e.target.value;
                              setTextStyle({...textStyle, color: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { color: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                          <span>Background Color</span>
                          <button
                            onClick={() => {
                              const newVal = textStyle.backgroundColor === 'transparent' ? '#000000' : 'transparent';
                              setTextStyle({...textStyle, backgroundColor: newVal});
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { backgroundColor: newVal });
                              } else {
                                setShowTextPreview(true);
                              }
                            }}
                            className="text-[9px] text-blue-400 hover:text-blue-300"
                          >
                            {textStyle.backgroundColor === 'transparent' ? 'Enable' : 'Disable'}
                          </button>
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="color"
                            value={textStyle.backgroundColor === 'transparent' ? '#000000' : textStyle.backgroundColor}
                            onChange={(e) => { 
                              const newVal = e.target.value;
                              setTextStyle({...textStyle, backgroundColor: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { backgroundColor: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            disabled={textStyle.backgroundColor === 'transparent'}
                            className="w-12 h-10 bg-slate-800 border border-slate-700 rounded-lg cursor-pointer disabled:opacity-50"
                          />
                          <input
                            type="range"
                            min="0"
                            max="20"
                            value={textStyle.backgroundPadding}
                            onChange={(e) => {
                              const newVal = parseInt(e.target.value);
                              setTextStyle({...textStyle, backgroundPadding: newVal});
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { backgroundPadding: newVal });
                              } else {
                                setShowTextPreview(true);
                              }
                            }}
                            disabled={textStyle.backgroundColor === 'transparent'}
                            className="flex-1 accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
                            title="Padding"
                          />
                          <span className="text-[10px] text-slate-500 w-8 text-right">{textStyle.backgroundPadding}px</span>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Text Style</label>
                        <div className="grid grid-cols-3 gap-2">
                          <button
                            onClick={() => { 
                              const newVal = !textStyle.bold;
                              setTextStyle({...textStyle, bold: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { bold: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className={`p-2 rounded-lg border flex items-center justify-center ${textStyle.bold ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                          >
                            <Bold size={16} />
                          </button>
                          <button
                            onClick={() => { 
                              const newVal = !textStyle.italic;
                              setTextStyle({...textStyle, italic: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { italic: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className={`p-2 rounded-lg border flex items-center justify-center ${textStyle.italic ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                          >
                            <Italic size={16} />
                          </button>
                          <button
                            onClick={() => { 
                              const newVal = !textStyle.underline;
                              setTextStyle({...textStyle, underline: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { underline: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className={`p-2 rounded-lg border flex items-center justify-center ${textStyle.underline ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                            title="Underline"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M6 4v7a6 6 0 0 0 12 0V4"/>
                              <line x1="4" y1="21" x2="20" y2="21"/>
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Text Align</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['left', 'center', 'right'].map(align => {
                            const Icon = align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                            return (
                              <button
                                key={align}
                                onClick={() => { 
                                  setTextStyle({...textStyle, align}); 
                                  if (selectedTextId) {
                                    updateTextOverlay(selectedTextId, { align });
                                  } else {
                                    setShowTextPreview(true); 
                                  }
                                }}
                                className={`p-2 rounded-lg border flex items-center justify-center ${textStyle.align === align ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                              >
                                <Icon size={16} />
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Position X: {textStyle.x}%</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={textStyle.x}
                          onChange={(e) => { 
                            const newVal = parseInt(e.target.value);
                            setTextStyle({...textStyle, x: newVal}); 
                            if (selectedTextId) {
                              updateTextOverlay(selectedTextId, { x: newVal });
                            } else {
                              setShowTextPreview(true); 
                            }
                          }}
                          className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-mono text-slate-400 mb-1 block">Position Y: {textStyle.y}%</label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={textStyle.y}
                          onChange={(e) => { 
                            const newVal = parseInt(e.target.value);
                            setTextStyle({...textStyle, y: newVal}); 
                            if (selectedTextId) {
                              updateTextOverlay(selectedTextId, { y: newVal });
                            } else {
                              setShowTextPreview(true); 
                            }
                          }}
                          className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Advanced Text Effects */}
                    <div className="pt-4 border-t border-slate-700">
                      <div className="text-xs text-slate-400 uppercase tracking-widest mb-3">Effects</div>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="text-[10px] font-mono text-slate-400 mb-1 block">Opacity: {Math.round(textStyle.opacity * 100)}%</label>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.01"
                            value={textStyle.opacity}
                            onChange={(e) => { 
                              const newVal = parseFloat(e.target.value);
                              setTextStyle({...textStyle, opacity: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { opacity: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-slate-400 mb-1 block">Rotation: {textStyle.rotation}°</label>
                          <input
                            type="range"
                            min="-180"
                            max="180"
                            value={textStyle.rotation}
                            onChange={(e) => { 
                              const newVal = parseInt(e.target.value);
                              setTextStyle({...textStyle, rotation: newVal}); 
                              if (selectedTextId) {
                                updateTextOverlay(selectedTextId, { rotation: newVal });
                              } else {
                                setShowTextPreview(true); 
                              }
                            }}
                            className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                            <span>Stroke/Outline</span>
                            <span>{textStyle.strokeWidth}px</span>
                          </label>
                          <div className="flex gap-2 mb-2">
                            <input
                              type="color"
                              value={textStyle.strokeColor}
                              onChange={(e) => { 
                                const newVal = e.target.value;
                                setTextStyle({...textStyle, strokeColor: newVal}); 
                                if (selectedTextId) {
                                  updateTextOverlay(selectedTextId, { strokeColor: newVal });
                                } else {
                                  setShowTextPreview(true); 
                                }
                              }}
                              className="w-10 h-8 bg-slate-800 border border-slate-700 rounded cursor-pointer"
                            />
                            <input
                              type="range"
                              min="0"
                              max="20"
                              value={textStyle.strokeWidth}
                              onChange={(e) => { 
                                const newVal = parseInt(e.target.value);
                                setTextStyle({...textStyle, strokeWidth: newVal}); 
                                if (selectedTextId) {
                                  updateTextOverlay(selectedTextId, { strokeWidth: newVal });
                                } else {
                                  setShowTextPreview(true); 
                                }
                              }}
                              className="flex-1 accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                            <span>Shadow</span>
                            <span>Blur: {textStyle.shadowBlur}px</span>
                          </label>
                          <div className="flex gap-2 mb-2">
                            <input
                              type="color"
                              value={textStyle.shadowColor}
                              onChange={(e) => { 
                                const newVal = e.target.value;
                                setTextStyle({...textStyle, shadowColor: newVal}); 
                                if (selectedTextId) {
                                  updateTextOverlay(selectedTextId, { shadowColor: newVal });
                                } else {
                                  setShowTextPreview(true); 
                                }
                              }}
                              className="w-10 h-8 bg-slate-800 border border-slate-700 rounded cursor-pointer"
                            />
                            <input
                              type="range"
                              min="0"
                              max="50"
                              value={textStyle.shadowBlur}
                              onChange={(e) => { 
                                const newVal = parseInt(e.target.value);
                                setTextStyle({...textStyle, shadowBlur: newVal}); 
                                if (selectedTextId) {
                                  updateTextOverlay(selectedTextId, { shadowBlur: newVal });
                                } else {
                                  setShowTextPreview(true); 
                                }
                              }}
                              className="flex-1 accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[9px] text-slate-500 mb-1 block">Offset X: {textStyle.shadowOffsetX}</label>
                              <input
                                type="range"
                                min="-50"
                                max="50"
                                value={textStyle.shadowOffsetX}
                                onChange={(e) => { 
                                  const newVal = parseInt(e.target.value);
                                  setTextStyle({...textStyle, shadowOffsetX: newVal}); 
                                  if (selectedTextId) {
                                    updateTextOverlay(selectedTextId, { shadowOffsetX: newVal });
                                  } else {
                                    setShowTextPreview(true); 
                                  }
                                }}
                                className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] text-slate-500 mb-1 block">Offset Y: {textStyle.shadowOffsetY}</label>
                              <input
                                type="range"
                                min="-50"
                                max="50"
                                value={textStyle.shadowOffsetY}
                                onChange={(e) => { 
                                  const newVal = parseInt(e.target.value);
                                  setTextStyle({...textStyle, shadowOffsetY: newVal}); 
                                  if (selectedTextId) {
                                    updateTextOverlay(selectedTextId, { shadowOffsetY: newVal });
                                  } else {
                                    setShowTextPreview(true); 
                                  }
                                }}
                                className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={addTextOverlay}
                      disabled={!currentText.trim()}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:opacity-50 rounded-xl text-xs font-bold shadow-lg"
                    >
                      {selectedTextId ? '✓ Update Text' : '+ Add Text to Image'}
                    </button>
                  </div>
                </div>

                {textOverlays.length > 0 && (
                  <div className="pt-6 border-t border-slate-800 space-y-3">
                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-2">Active Text Overlays ({textOverlays.length})</div>
                    <div className="text-[10px] text-slate-500 mb-2 italic">💡 Click & drag text on image to reposition</div>
                    {textOverlays.map((text, index) => (
                      <div 
                        key={text.id} 
                        onClick={() => setSelectedTextId(text.id)}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          text.id === selectedTextId 
                            ? 'bg-blue-600/20 border-blue-500' 
                            : 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold truncate">{text.content}</div>
                            <div className="text-[10px] text-slate-500 mt-1">{text.fontSize}px {text.fontFamily}</div>
                          </div>
                          <div className="flex gap-1 ml-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); duplicateText(text.id); }}
                              className="p-1 hover:bg-blue-600/20 rounded text-blue-400"
                              title="Duplicate"
                            >
                              <Copy size={14} />
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteTextOverlay(text.id); }}
                              className="p-1 hover:bg-red-600/20 rounded text-red-400"
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="flex gap-1 mt-2">
                          <button
                            onClick={(e) => { e.stopPropagation(); moveTextLayer(text.id, 'front'); }}
                            className="flex-1 py-1 px-2 bg-slate-700/50 hover:bg-slate-700 rounded text-[9px] font-bold flex items-center justify-center gap-1"
                            title="Bring to Front"
                          >
                            <ChevronsUp size={12} /> Front
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); moveTextLayer(text.id, 'up'); }}
                            className="flex-1 py-1 px-2 bg-slate-700/50 hover:bg-slate-700 rounded text-[9px] font-bold flex items-center justify-center gap-1"
                            title="Move Up"
                          >
                            <ChevronUp size={12} /> Up
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); moveTextLayer(text.id, 'down'); }}
                            className="flex-1 py-1 px-2 bg-slate-700/50 hover:bg-slate-700 rounded text-[9px] font-bold flex items-center justify-center gap-1"
                            title="Move Down"
                          >
                            <ChevronDown size={12} /> Down
                          </button>
                          <button
                            onClick={(e) => { e.stopPropagation(); moveTextLayer(text.id, 'back'); }}
                            className="flex-1 py-1 px-2 bg-slate-700/50 hover:bg-slate-700 rounded text-[9px] font-bold flex items-center justify-center gap-1"
                            title="Send to Back"
                          >
                            <ChevronsDown size={12} /> Back
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={applyTextsToImage}
                      className="w-full py-3 bg-green-600 hover:bg-green-500 rounded-xl text-xs font-bold shadow-lg"
                    >
                      Apply All Text Permanently
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ai' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-left-2 duration-300">
                <div className="p-4 bg-slate-800/50 rounded-2xl border border-slate-700 space-y-4">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2 text-center">Background Removal</p>
                    <div className="space-y-2">
                      <label className="text-[10px] font-mono text-slate-400">Threshold</label>
                      <input type="range" min="1" max="255" step="1" value={bgThreshold} onChange={e => setBgThreshold(e.target.value)} className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
                      <div className="flex items-center justify-between text-[10px] text-slate-500"><span>Lower</span><span>{bgThreshold}</span><span>Higher</span></div>
                      <label className="text-[10px] font-mono text-slate-400">Feather</label>
                      <input type="range" min="0" max="64" step="1" value={feather} onChange={e => setFeather(e.target.value)} className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
                      <div className="flex items-center justify-between text-[10px] text-slate-500"><span>Hard</span><span>{feather}px</span><span>Soft</span></div>
                      <div className="flex gap-2">
                        <button onClick={removeBackground} disabled={!image || processingBg} className="flex-1 py-3 bg-blue-600 rounded-xl text-xs font-bold shadow-lg">Classic Remove</button>
                        <button onClick={() => { setImage(null); setError(null); }} className="flex-1 py-3 text-xs font-bold bg-slate-800 rounded-xl">Reset</button>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <button onClick={() => loadU2NetModel()} disabled={aiLoading || aiModelLoaded} className={`col-span-1 py-2 text-[10px] font-bold rounded-lg border ${aiModelLoaded ? 'bg-slate-700 border-slate-600' : 'bg-slate-900 border-slate-700'}`}>{aiLoading ? 'Loading...' : (aiModelLoaded ? 'Model Loaded' : 'Load U2-Net')}</button>
                        <button onClick={runU2Net} disabled={!image || !aiModelLoaded || aiProcessing} className={`col-span-2 py-2 text-[10px] font-bold rounded-lg ${(!aiModelLoaded || aiProcessing) ? 'bg-slate-800' : 'bg-blue-600'}`}>{aiProcessing ? 'Processing...' : 'AI Remove (U2-Net)'}</button>
                      </div>
                      {processingBg && <div className="text-[12px] font-mono text-slate-400">Processing background removal...</div>}
                      {aiProcessing && <div className="text-[12px] font-mono text-slate-400">Running AI model (this may take a few seconds)...</div>}
                    </div>
                </div>
              </div>
            )}
          </div>
        </aside>

        <section className="flex-1 relative bg-slate-950 flex items-center justify-center p-4 sm:p-8 overflow-hidden z-0 min-w-0" 
          style={{ touchAction: 'manipulation' }}
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={e => { e.preventDefault(); setIsDragging(false); handleImageUpload(e.dataTransfer.files[0]); }}
        >
          {loading && (
            <div className="absolute inset-0 z-50 bg-slate-950/80 flex flex-col items-center justify-center">
              <div className="w-10 h-10 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin mb-4" />
              <div className="text-xs font-bold text-blue-400 uppercase tracking-widest">Processing...</div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 z-50 bg-slate-950/90 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
               <AlertCircle size={32} className="text-red-500 mb-4" />
               <h3 className="text-xl font-bold mb-2">Error</h3>
               <p className="text-slate-400 text-sm max-w-sm mb-8 leading-relaxed">{error}</p>
               <button onClick={() => { setImage(null); setError(null); }} className="px-6 py-2 bg-slate-800 rounded-xl text-xs font-bold">Go Back</button>
            </div>
          )}

          {!image && !error ? (
            <div onClick={() => fileInputRef.current?.click()} className={`max-w-md w-full border-2 border-dashed rounded-[2.5rem] p-8 md:p-16 flex flex-col items-center cursor-pointer transition-all hover:bg-blue-600/5 ${isDragging ? 'border-blue-500 bg-blue-600/10 scale-105' : 'border-slate-800'}`}>
              <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-800 rounded-3xl flex items-center justify-center mb-4 md:mb-6"><Upload className="text-slate-500" /></div>
              <h3 className="text-lg md:text-xl font-bold mb-2 text-center">Drop Image Here</h3>
              <p className="text-slate-500 text-sm text-center mb-4 md:mb-8">Support for 50MB JPG/PNG/WEBP.</p>
              <input ref={fileInputRef} type="file" className="hidden" accept="image/*" onChange={e => handleImageUpload(e.target.files[0])} />
            </div>
          ) : !error && (
            <div 
              className="relative group flex items-center justify-center w-full h-full" 
              style={{ 
                maxWidth: '100%',
                maxHeight: '100%',
                width: 'auto',
                height: 'auto',
                transform: `scale(${zoom})`, 
                transformOrigin: 'center center',
                transition: 'transform 0.3s',
                overflow: 'hidden'
              }}
            >
              <canvas
                ref={canvasRef}
                className="shadow-2xl shadow-black/50 ring-1 ring-white/5 max-w-full max-h-full rounded-lg"
                style={{ 
                  width: 'auto', 
                  height: 'auto', 
                  maxWidth: '100%',
                  maxHeight: 'calc(100vh - 10rem)',
                  touchAction: 'none',
                  cursor: activeTab === 'text' && textOverlays.length > 0 && !isCropping ? 
                    (isResizingText ? 'nwse-resize' : isDraggingText ? 'grabbing' : 'grab') : 'default'
                }}
                onWheel={handleWheel}
                onMouseDown={handleTextMouseDown}
                onMouseMove={handleTextMouseMove}
                onMouseUp={handleTextMouseUp}
                onMouseLeave={handleTextMouseUp}
                onTouchStart={(e) => {
                  handleCanvasTouch(e);
                  handleTextMouseDown(e);
                }}
                onTouchMove={(e) => {
                  handleCanvasTouch(e);
                  handleTextMouseMove(e);
                }}
                onTouchEnd={handleTextMouseUp}
              />
              {isCropping && <div className="absolute inset-0 z-10"><CropOverlay rect={cropRect} setRect={setCropRect} aspectRatio={aspectRatio} parentSize={{ w: dimensions.width, h: dimensions.height }} /></div>}
            </div>
          )}

          {image && !error && (
            <div className="hidden lg:flex absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-slate-700/50 backdrop-blur-xl px-4 py-2 rounded-2xl items-center gap-3 shadow-2xl z-40">
              <button 
                onClick={() => setZoom(z => Math.max(0.1, z - 0.1))} 
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-all active:scale-95"
              >
                <Minus size={16}/>
              </button>
              <span className="text-xs font-mono font-bold text-slate-300 w-14 text-center">{Math.round(zoom * 100)}%</span>
              <button 
                onClick={() => setZoom(z => Math.min(3, z + 0.1))} 
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-slate-200 transition-all active:scale-95"
              >
                <Plus size={16}/>
              </button>
              <div className="h-4 w-px bg-slate-700/50" />
              <button 
                onClick={() => setZoom(0.8)} 
                className="text-xs font-bold text-blue-400 hover:text-blue-300 uppercase px-3 py-1 rounded-lg hover:bg-slate-800 transition-all"
              >
                Fit
              </button>
            </div>
          )}
        </section>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900/95 backdrop-blur-xl border-t border-slate-800/50 safe-area-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {[
            { id: 'presets', icon: Sparkles, label: 'Filters' },
            { id: 'adjust', icon: Sun, label: 'Adjust' },
            { id: 'crop', icon: CropIcon, label: 'Transform' },
            { id: 'text', icon: Type, label: 'Text' },
            { id: 'ai', icon: Scissors, label: 'AI' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setIsCropping(tab.id === 'crop');
                setShowMobilePanel(true);
              }}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl min-w-[64px] transition-all active:scale-95 ${
                activeTab === tab.id
                  ? 'text-blue-400'
                  : 'text-slate-400'
              }`}
            >
              <tab.icon size={22} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
              <span className="text-[10px] font-semibold">{tab.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile Bottom Sheet Panel */}
      {showMobilePanel && (
        <>
          <div 
            className="lg:hidden fixed inset-0 bg-black/40 z-[60] animate-in fade-in duration-200"
            onClick={() => setShowMobilePanel(false)}
          />
          <div className="lg:hidden fixed inset-x-0 bottom-0 z-[70] bg-slate-900 rounded-t-3xl shadow-2xl animate-in slide-in-from-bottom duration-300 max-h-[70vh] flex flex-col">
            {/* Handle bar */}
            <div className="flex items-center justify-center py-3 border-b border-slate-800/50">
              <div className="w-12 h-1 bg-slate-700 rounded-full"></div>
            </div>
            
            {/* Panel header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/50">
              <h3 className="text-sm font-bold uppercase tracking-wider">
                {activeTab === 'presets' && 'Filters'}
                {activeTab === 'adjust' && 'Adjust'}
                {activeTab === 'crop' && 'Transform'}
                {activeTab === 'text' && 'Text'}
                {activeTab === 'ai' && 'AI Tools'}
              </h3>
              <button 
                onClick={() => setShowMobilePanel(false)}
                className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Panel content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 pb-24">
              {activeTab === 'presets' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(FILTER_PRESETS).map(([key, preset]) => (
                      <button
                        key={key}
                        onClick={() => { 
                          setFilters(preset.filters); 
                          addToHistory();
                          setShowMobilePanel(false);
                        }}
                        className="relative overflow-hidden rounded-2xl p-4 bg-gradient-to-br from-slate-800 to-slate-900 active:scale-95 transition-all shadow-lg"
                      >
                        <div className="text-xs font-bold">{preset.name}</div>
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-blue-600/20"></div>
                      </button>
                    ))}
                  </div>
                  <button 
                    onClick={() => { 
                      setFilters(FILTER_PRESETS.none.filters); 
                      addToHistory();
                      setShowMobilePanel(false);
                    }}
                    className="w-full py-4 bg-slate-800/50 rounded-2xl text-sm font-bold text-slate-400 flex items-center justify-center gap-2 active:scale-95 transition-all"
                  >
                    <RefreshCw size={16} /> Reset Filters
                  </button>
                </div>
              )}

              {activeTab === 'adjust' && (
                <div className="space-y-5">
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-3">Basic</div>
                    <div className="space-y-4">
                      <AdjustmentSlider label="Brightness" icon={Sun} value={filters.brightness} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, brightness: v}))} onFinal={addToHistory} />
                      <AdjustmentSlider label="Contrast" icon={Contrast} value={filters.contrast} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, contrast: v}))} onFinal={addToHistory} />
                      <AdjustmentSlider label="Saturation" icon={Droplets} value={filters.saturation} min={-1} max={1} onChange={v => setFilters(f => ({...f, saturation: v}))} onFinal={addToHistory} />
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-widest mb-3">Advanced</div>
                    <div className="space-y-4">
                      <AdjustmentSlider label="Exposure" icon={Sun} value={filters.exposure} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, exposure: v}))} onFinal={addToHistory} />
                      <AdjustmentSlider label="Temperature" icon={Thermometer} value={filters.temperature} min={-0.5} max={0.5} onChange={v => setFilters(f => ({...f, temperature: v}))} onFinal={addToHistory} />
                      <AdjustmentSlider label="Blur" icon={Droplets} value={filters.blur} min={0} max={20} onChange={v => setFilters(f => ({...f, blur: v}))} onFinal={addToHistory} />
                      <AdjustmentSlider label="Sharpen" icon={Zap} value={filters.sharpen} min={0} max={2} onChange={v => setFilters(f => ({...f, sharpen: v}))} onFinal={addToHistory} />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'crop' && (
                <div className="space-y-4">
                  {!isCropping ? (
                    <>
                      <button
                        onClick={() => setIsCropping(true)}
                        className="w-full p-4 bg-gradient-to-r from-blue-600 to-blue-500 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg"
                      >
                        <CropIcon size={20} /> Start Cropping
                      </button>
                      
                      <div className="border-t border-slate-800 pt-4">
                        <div className="text-xs text-slate-400 uppercase mb-3">Transforms</div>
                        <button 
                          onClick={() => { 
                            applyTransformation('rotate'); 
                            setShowMobilePanel(false);
                          }} 
                          className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-slate-800 to-slate-900 rounded-2xl active:scale-95 transition-all mb-3"
                        >
                          <div className="flex items-center gap-3 text-sm font-bold">
                            <RotateCw size={20} /> Rotate 90°
                          </div>
                        </button>
                        <div className="grid grid-cols-2 gap-3">
                          <button 
                            onClick={() => { 
                              applyTransformation('flipH'); 
                              setShowMobilePanel(false);
                            }} 
                            className="p-4 bg-slate-800 rounded-2xl text-xs font-bold flex flex-col items-center gap-2 active:scale-95 transition-all"
                          >
                            <FlipHorizontal size={20}/> Flip H
                          </button>
                          <button 
                            onClick={() => { 
                              applyTransformation('flipV'); 
                              setShowMobilePanel(false);
                            }} 
                            className="p-4 bg-slate-800 rounded-2xl text-xs font-bold flex flex-col items-center gap-2 active:scale-95 transition-all"
                          >
                            <FlipVertical size={20}/> Flip V
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-sm text-slate-300 mb-3">Adjust the crop area on the image, then apply.</div>
                      <div>
                        <label className="text-xs text-slate-400 mb-2 block">Aspect Ratio</label>
                        <select
                          value={aspectRatio}
                          onChange={(e) => setAspectRatio(e.target.value)}
                          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 mb-3"
                        >
                          <option value="free">Free</option>
                          <option value="1:1">1:1 (Square)</option>
                          <option value="4:3">4:3</option>
                          <option value="16:9">16:9</option>
                          <option value="3:2">3:2</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => {
                            commitCrop();
                            setIsCropping(false);
                            setShowMobilePanel(false);
                          }}
                          className="py-3 bg-gradient-to-r from-blue-600 to-blue-500 rounded-xl text-sm font-bold active:scale-95 transition-all"
                        >
                          Apply Crop
                        </button>
                        <button
                          onClick={() => {
                            setIsCropping(false);
                            setCropRect({ x: 10, y: 10, w: 80, h: 80 });
                          }}
                          className="py-3 bg-slate-800 rounded-xl text-sm font-bold active:scale-95 transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeTab === 'text' && (
                <div className="space-y-4">
                  <textarea
                    value={currentText}
                    onChange={(e) => setCurrentText(e.target.value)}
                    placeholder="Enter your text..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3 text-sm resize-none focus:outline-none focus:border-blue-500 min-h-[100px]"
                  />
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-2 block">Font Family</label>
                      <select
                        value={textStyle.fontFamily}
                        onChange={(e) => {
                          const newVal = e.target.value;
                          setTextStyle({...textStyle, fontFamily: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { fontFamily: newVal });
                        }}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                      >
                        {['Arial', 'Helvetica', 'Times New Roman', 'Courier New', 'Verdana', 'Georgia', 'Impact', 'Comic Sans MS'].map(font => (
                          <option key={font} value={font}>{font}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 mb-2 block">Font Size: {textStyle.fontSize}px</label>
                      <input
                        type="range"
                        min="12"
                        max="200"
                        value={textStyle.fontSize}
                        onChange={(e) => {
                          const newVal = parseInt(e.target.value);
                          setTextStyle({...textStyle, fontSize: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { fontSize: newVal });
                        }}
                        className="w-full accent-blue-600 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="text-xs text-slate-400 mb-2 block">Color</label>
                      <input
                        type="color"
                        value={textStyle.color}
                        onChange={(e) => {
                          const newVal = e.target.value;
                          setTextStyle({...textStyle, color: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { color: newVal });
                        }}
                        className="w-full h-12 bg-slate-800 border border-slate-700 rounded-xl cursor-pointer"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => {
                          const newVal = !textStyle.bold;
                          setTextStyle({...textStyle, bold: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { bold: newVal });
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-center ${textStyle.bold ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                      >
                        <Bold size={18} />
                      </button>
                      <button
                        onClick={() => {
                          const newVal = !textStyle.italic;
                          setTextStyle({...textStyle, italic: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { italic: newVal });
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-center ${textStyle.italic ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                      >
                        <Italic size={18} />
                      </button>
                      <button
                        onClick={() => {
                          const newVal = !textStyle.underline;
                          setTextStyle({...textStyle, underline: newVal});
                          if (selectedTextId) updateTextOverlay(selectedTextId, { underline: newVal });
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-center ${textStyle.underline ? 'bg-blue-600 border-blue-600' : 'bg-slate-800 border-slate-700'}`}
                      >
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M6 4v7a6 6 0 0 0 12 0V4"/>
                          <line x1="4" y1="21" x2="20" y2="21"/>
                        </svg>
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      addTextOverlay();
                      setShowMobilePanel(false);
                    }}
                    disabled={!currentText.trim()}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-500 disabled:from-slate-800 disabled:to-slate-800 rounded-2xl text-sm font-bold shadow-lg active:scale-95 transition-all"
                  >
                    {selectedTextId ? '✓ Update Text' : '+ Add Text'}
                  </button>

                  {textOverlays.length > 0 && (
                    <div className="pt-4 border-t border-slate-800">
                      <div className="text-xs text-slate-400 uppercase mb-2">Text Layers ({textOverlays.length})</div>
                      {textOverlays.map((text) => (
                        <div
                          key={text.id}
                          onClick={() => setSelectedTextId(text.id)}
                          className={`p-3 rounded-xl mb-2 cursor-pointer transition-all ${
                            text.id === selectedTextId
                              ? 'bg-blue-600/20 border border-blue-600'
                              : 'bg-slate-800 border border-slate-700'
                          }`}
                        >
                          <div className="text-xs font-medium truncate">{text.content}</div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteTextOverlay(text.id);
                            }}
                            className="mt-2 text-xs text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="space-y-4">
                  <button
                    onClick={async () => {
                      if (!image) {
                        alert('Please upload an image first');
                        return;
                      }
                      try {
                        await removeBackground();
                      } catch (err) {
                        console.error('Background removal error:', err);
                        alert('Background removal failed. Please try again.');
                      }
                    }}
                    disabled={processingBg || !image}
                    className="w-full p-4 bg-gradient-to-r from-purple-600 to-purple-500 disabled:from-slate-800 disabled:to-slate-800 disabled:opacity-50 rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all"
                  >
                    <Scissors size={18} /> {processingBg ? 'Processing...' : 'Remove Background'}
                  </button>

                  {processingBg && (
                    <div className="p-3 bg-purple-600/10 border border-purple-600/20 rounded-2xl">
                      <div className="text-xs text-purple-400 text-center">
                        Processing image... Please wait
                      </div>
                    </div>
                  )}

                  {!aiModelLoaded && (
                    <div className="p-4 bg-slate-800/50 rounded-2xl">
                      <div className="text-xs text-slate-400 mb-2">AI Model Status</div>
                      <div className="text-[10px] text-slate-500 mb-3">Load the AI model for more advanced background removal</div>
                      <button
                        onClick={async () => {
                          try {
                            await loadU2NetModel();
                          } catch (err) {
                            console.error('Model load error:', err);
                            alert('Failed to load AI model');
                          }
                        }}
                        disabled={aiLoading}
                        className="w-full py-3 bg-blue-600 disabled:bg-slate-700 disabled:opacity-50 rounded-xl text-xs font-bold active:scale-95 transition-all"
                      >
                        {aiLoading ? 'Loading Model...' : 'Load AI Model'}
                      </button>
                    </div>
                  )}

                  <div className="border-t border-slate-800 pt-4">
                    <div className="text-xs text-slate-400 uppercase mb-3">Background Removal Settings</div>
                    <div>
                      <label className="text-xs text-slate-400 mb-2 block">Threshold: {bgThreshold}</label>
                      <div className="text-[10px] text-slate-500 mb-2">Adjust sensitivity for background detection</div>
                      <input
                        type="range"
                        min="0"
                        max="255"
                        value={bgThreshold}
                        onChange={(e) => setBgThreshold(parseInt(e.target.value))}
                        className="w-full accent-purple-600 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div className="mt-4">
                      <label className="text-xs text-slate-400 mb-2 block">Feather: {feather}px</label>
                      <div className="text-[10px] text-slate-500 mb-2">Smooth edges around the subject</div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={feather}
                        onChange={(e) => setFeather(parseInt(e.target.value))}
                        className="w-full accent-purple-600 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {showExportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-700 max-w-sm w-full rounded-3xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold">Export</h3>
              <button onClick={() => setShowExportModal(false)}><X size={20}/></button>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <label className="text-[10px] font-mono text-slate-400 mb-2 block">Format</label>
                <div className="grid grid-cols-3 gap-2">
                  {['image/jpeg', 'image/png', 'image/webp'].map(fmt => (
                    <button key={fmt} onClick={() => setExportConfig(c => ({...c, format: fmt}))} className={`py-2 text-[10px] font-bold rounded-lg border ${exportConfig.format === fmt ? 'bg-blue-600 border-blue-600' : 'bg-slate-900 border-slate-700'}`}>{fmt.split('/')[1].toUpperCase()}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] font-mono text-slate-400 mb-2 block">Dimensions (px)</label>
                <div className="space-y-2">
                  <div className="flex gap-2 items-center">
                    <input 
                      type="number" 
                      min="1" 
                      value={exportDimensions.width} 
                      onChange={(e) => {
                        const newWidth = parseInt(e.target.value) || 1;
                        if (exportDimensions.maintainAspectRatio) {
                          const canvas = canvasRef.current;
                          const aspectRatio = canvas.width / canvas.height;
                          setExportDimensions({ ...exportDimensions, width: newWidth, height: Math.round(newWidth / aspectRatio) });
                        } else {
                          setExportDimensions({ ...exportDimensions, width: newWidth });
                        }
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" 
                      placeholder="Width"
                    />
                    <span className="text-slate-500">×</span>
                    <input 
                      type="number" 
                      min="1" 
                      value={exportDimensions.height} 
                      onChange={(e) => {
                        const newHeight = parseInt(e.target.value) || 1;
                        if (exportDimensions.maintainAspectRatio) {
                          const canvas = canvasRef.current;
                          const aspectRatio = canvas.width / canvas.height;
                          setExportDimensions({ ...exportDimensions, height: newHeight, width: Math.round(newHeight * aspectRatio) });
                        } else {
                          setExportDimensions({ ...exportDimensions, height: newHeight });
                        }
                      }}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" 
                      placeholder="Height"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={exportDimensions.maintainAspectRatio} 
                      onChange={(e) => setExportDimensions({ ...exportDimensions, maintainAspectRatio: e.target.checked })}
                      className="accent-blue-600"
                    />
                    Maintain aspect ratio
                  </label>
                </div>
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-mono text-slate-400 mb-1 flex items-center justify-between">
                  <span>Quality</span>
                  <span className="text-blue-400">{Math.round(exportConfig.quality * 100)}%</span>
                </label>
                <input type="range" min="0.01" max="1" step="0.01" value={exportConfig.quality} onChange={e => setExportConfig(c => ({...c, quality: parseFloat(e.target.value)}))} className="w-full accent-blue-600 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer" />
                <div className="flex items-center gap-2">
                  <input type="number" min="1" value={targetSizeKB} onChange={e => setTargetSizeKB(e.target.value)} placeholder="Size (KB)" className="w-28 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  <button onClick={adjustExportSize} className="py-2 px-3 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold">Fit Size</button>
                  <div className="text-[10px] text-slate-500">Tip: works for JPEG/WEBP only</div>
                </div>
              </div>
            </div>
            <div className="p-4 bg-slate-950/50 flex gap-2">
              <button onClick={() => setShowExportModal(false)} className="flex-1 py-3 text-xs font-bold text-slate-500 transition-colors">Cancel</button>
              <button onClick={handleExport} className="flex-1 py-3 bg-blue-600 rounded-xl text-xs font-bold shadow-lg">Download</button>
            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `.custom-scrollbar::-webkit-scrollbar { width: 4px; } .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; border-radius: 10px; }` }} />
    </div>
  );
}

function AdjustmentSlider({ label, icon: Icon, value, min, max, step = 0.01, onChange, onFinal }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300"><Icon size={14} className="text-blue-500" /> {label}</div>
        <span className="text-[10px] font-mono text-slate-500">{value > 0 ? `+${value.toFixed(2)}` : value.toFixed(2)}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} onPointerUp={onFinal} className="w-full accent-blue-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer hover:bg-slate-700 transition-colors" />
    </div>
  );
}

function CropOverlay({ rect, setRect, aspectRatio, parentSize }) {
  const [dragMode, setDragMode] = useState(null);
  const [startPos, setStartPos] = useState({ x: 0, y: 0, rect: null });
  const overlayRef = useRef(null);

  const getClientXY = (e) => {
    if (e.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY };
    return { x: e.clientX, y: e.clientY };
  };

  const startInteraction = (e, mode) => {
    e.preventDefault(); e.stopPropagation();
    const pos = getClientXY(e);
    setDragMode(mode);
    setStartPos({ x: pos.x, y: pos.y, rect: { ...rect } });
  };

  useEffect(() => {
    if (!dragMode) return;
    const move = (e) => {
      const pos = getClientXY(e);
      const container = overlayRef.current.parentElement;
      const bounds = container.getBoundingClientRect();
      const dx = ((pos.x - startPos.x) / bounds.width) * 100;
      const dy = ((pos.y - startPos.y) / bounds.height) * 100;
      let nr = { ...startPos.rect };
      if (dragMode === 'move') {
        nr.x = Math.max(0, Math.min(100 - nr.w, nr.x + dx));
        nr.y = Math.max(0, Math.min(100 - nr.h, nr.y + dy));
      } else {
        if (dragMode.includes('n')) { const ny = Math.max(0, Math.min(nr.y + nr.h - 5, nr.y + dy)); nr.h += nr.y - ny; nr.y = ny; }
        if (dragMode.includes('s')) { nr.h = Math.max(5, Math.min(100 - nr.y, nr.h + dy)); }
        if (dragMode.includes('w')) { const nx = Math.max(0, Math.min(nr.x + nr.w - 5, nr.x + dx)); nr.w += nr.x - nx; nr.x = nx; }
        if (dragMode.includes('e')) { nr.w = Math.max(5, Math.min(100 - nr.x, nr.w + dx)); }
        if (aspectRatio !== 'free') {
          const [rw, rh] = aspectRatio.split(':').map(Number);
          const ratio = rw / rh;
          if (dragMode === 'se' || dragMode === 'nw' || dragMode === 'ne' || dragMode === 'sw') {
            nr.h = nr.w / ratio;
            if (nr.y + nr.h > 100) { nr.h = 100 - nr.y; nr.w = nr.h * ratio; }
            if (nr.x + nr.w > 100) { nr.w = 100 - nr.x; nr.h = nr.w / ratio; }
          }
        }
      }
      setRect(nr);
    };
    const end = () => setDragMode(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', end);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); };
  }, [dragMode, startPos, setRect, aspectRatio]);

  return (
    <div ref={overlayRef} className="absolute inset-0 pointer-events-none">
       <div className="absolute inset-0 bg-black/60" style={{ clipPath: `polygon(0% 0%, 0% 100%, ${rect.x}% 100%, ${rect.x}% ${rect.y}%, ${rect.x+rect.w}% ${rect.y}%, ${rect.x+rect.w}% ${rect.y+rect.h}%, ${rect.x}% ${rect.y+rect.h}%, ${rect.x}% 100%, 100% 100%, 100% 0%)` }} />
      <div onPointerDown={(e) => startInteraction(e, 'move')} className="absolute border border-blue-400/80 pointer-events-auto cursor-move" style={{ left: `${rect.x}%`, top: `${rect.y}%`, width: `${rect.w}%`, height: `${rect.h}%` }}>
         <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-30 pointer-events-none">
           <div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" />
           <div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" />
           <div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" /><div className="border-[0.5px] border-white" />
         </div>
         <div onPointerDown={(e) => startInteraction(e, 'nw')} className="absolute -top-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 cursor-nw-resize z-20" />
         <div onPointerDown={(e) => startInteraction(e, 'ne')} className="absolute -top-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 cursor-ne-resize z-20" />
         <div onPointerDown={(e) => startInteraction(e, 'sw')} className="absolute -bottom-2 -left-2 w-4 h-4 bg-white border-2 border-blue-500 cursor-sw-resize z-20" />
         <div onPointerDown={(e) => startInteraction(e, 'se')} className="absolute -bottom-2 -right-2 w-4 h-4 bg-white border-2 border-blue-500 cursor-se-resize z-20" />
       </div>
    </div>
  );
}

function Minus({ size, className }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={className}><line x1="5" y1="12" x2="19" y2="12"></line></svg>; }
function Plus({ size, className }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>; }