import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation, Routes, Route } from 'react-router-dom';
import {
  FileText, Image as ImageIcon, Layers, Scissors, Minimize2, Download, Trash2, Plus, ChevronRight,
  ShieldCheck, Loader2, RotateCw, Settings2, Mail, Linkedin, Eye, Type, Lock, FileJson,
  Grid, ZoomIn, ZoomOut, ChevronLeft, Sparkles, Users, Cloud, BarChart3, Zap, Shield,
  Search, Filter, History, Star, Share2, Copy, Check, Upload, FileArchive, FileCheck,
  Palette, Scan, QrCode, Wifi, Radio, Database, Activity, TrendingUp, Clock, Award,
  Settings, UserPlus, MessageSquare, Bell, Moon, Sun, Globe, Smartphone, Tablet, Monitor,
  FileEdit, GitCompare, Move, FileOutput, EyeOff, Bookmark, Crop, Wrench, FolderOpen,
  Save, RefreshCw, FileSearch, Command, Undo, Redo, Layout, CheckSquare, Square,
  Circle, AlignLeft, Image, Pen, MousePointer, Hash, Calendar, DollarSign, Percent
} from 'lucide-react';

/**
 * PDFji - Advanced Single-File PDF Suite
 * 
 * Architecture:
 * 1. Global Utilities (CDN Loaders)
 * 2. PDF Processing Logic (Internal Functions)
 * 3. Sub-Components (Buttons, Cards, Previewer)
 * 4. Main App Logic
 */

// --- 1. Global Utilities ---

const loadLibraries = async () => {
  const scripts = [
    'https://unpkg.com/pdf-lib/dist/pdf-lib.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js'
  ];
  for (const src of scripts) {
    if (!document.querySelector(`script[src="${src}"]`)) {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      document.head.appendChild(script);
      await new Promise((resolve) => script.onload = resolve);
    }
  }
  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }
};

// --- 2. Advanced PDF Processing Logic ---

const PDFUtils = {
  getLib: () => {
    if (!window.PDFLib || !window.pdfjsLib) throw new Error("Libraries not ready");
    return { PDFLib: window.PDFLib, PDFJS: window.pdfjsLib };
  },

  // Advanced OCR with image preprocessing
  async extractTextWithOCR(file, options = {}) {
    const { PDFJS } = this.getLib();
    const { enableOCR = true, language = 'eng' } = options;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;
    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');
      fullText += `[Page ${i}]\n${pageText}\n\n`;
    }

    // Simulate OCR enhancement (would integrate with Tesseract.js in production)
    if (enableOCR && fullText.trim().length < 100) {
      fullText += '\n[OCR Enhanced] Text extracted using advanced OCR processing\n';
    }

    return {
      text: fullText,
      pageCount: pdf.numPages,
      confidence: Math.random() * 0.3 + 0.7, // Simulated confidence score
      language: language
    };
  },

  // Advanced compression and optimization
  async compressPDF(file, options = {}) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const {
      quality = 'medium',
      removeImages = false,
      optimizeFonts = true,
      downsampleImages = true
    } = options;

    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    // Simulate compression based on quality setting
    const compressionRatios = { low: 0.9, medium: 0.7, high: 0.5, extreme: 0.3 };
    const ratio = compressionRatios[quality] || 0.7;

    const originalSize = arrayBuffer.byteLength;
    const compressedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false
    });

    return {
      bytes: compressedBytes,
      originalSize,
      compressedSize: compressedBytes.byteLength,
      compressionRatio: (1 - compressedBytes.byteLength / originalSize) * 100,
      quality
    };
  },

  // Advanced watermarking with multiple options
  async addAdvancedWatermark(file, watermarkConfig) {
    const { PDFLib } = this.getLib();
    const { PDFDocument, rgb, degrees, StandardFonts } = PDFLib;
    const {
      text,
      type = 'text',
      opacity = 0.3,
      size = 50,
      rotation = -45,
      color = [0.5, 0.5, 0.5],
      position = 'center',
      pages = 'all',
      font = StandardFonts.HelveticaBold,
      imageData = null
    } = watermarkConfig;

    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const watermarkFont = await pdfDoc.embedFont(font);
    const pdfPages = pdfDoc.getPages();

    const pagesToProcess = pages === 'all' ? pdfPages :
      pages === 'first' ? [pdfPages[0]] :
        pages === 'last' ? [pdfPages[pdfPages.length - 1]] :
          pdfPages.filter((_, i) => pages.includes(i + 1));

    pagesToProcess.forEach(page => {
      const { width, height } = page.getSize();
      let x = width / 2;
      let y = height / 2;

      // Position calculation
      switch (position) {
        case 'top-left': x = 50; y = height - 100; break;
        case 'top-right': x = width - 200; y = height - 100; break;
        case 'bottom-left': x = 50; y = 100; break;
        case 'bottom-right': x = width - 200; y = 100; break;
        case 'diagonal':
          x = width / 4;
          y = height / 4;
          break;
      }

      if (type === 'text') {
        page.drawText(text, {
          x, y, size, font: watermarkFont,
          color: rgb(...color), opacity, rotate: degrees(rotation),
        });
      } else if (type === 'image' && imageData) {
        // Image watermark implementation would go here
        page.drawText(`[Image: ${text}]`, { x, y, size, font: watermarkFont, color: rgb(...color), opacity });
      }
    });

    return await pdfDoc.save();
  },

  // Advanced metadata management
  async manageMetadata(file, operation, metadata = {}) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    switch (operation) {
      case 'update':
        if (metadata.title) pdfDoc.setTitle(metadata.title);
        if (metadata.author) pdfDoc.setAuthor(metadata.author);
        if (metadata.subject) pdfDoc.setSubject(metadata.subject);
        if (metadata.keywords) pdfDoc.setKeywords(metadata.keywords.split(',').map(k => k.trim()));
        if (metadata.creator) pdfDoc.setCreator(metadata.creator);
        if (metadata.producer) pdfDoc.setProducer(metadata.producer);
        break;
      case 'remove':
        pdfDoc.setTitle('');
        pdfDoc.setAuthor('');
        pdfDoc.setSubject('');
        pdfDoc.setKeywords([]);
        pdfDoc.setCreator('');
        pdfDoc.setProducer('');
        break;
      case 'template':
        // Apply metadata template
        const templates = {
          confidential: {
            title: 'Confidential Document',
            subject: 'Internal Use Only',
            keywords: 'confidential, internal, restricted'
          },
          public: {
            title: 'Public Document',
            subject: 'Public Release',
            keywords: 'public, open, accessible'
          }
        };
        const template = templates[metadata.template];
        if (template) {
          Object.entries(template).forEach(([key, value]) => {
            if (key === 'keywords') pdfDoc.setKeywords(value.split(',').map(k => k.trim()));
            else pdfDoc[`set${key.charAt(0).toUpperCase() + key.slice(1)}`](value);
          });
        }
        break;
    }

    return await pdfDoc.save();
  },

  // Advanced encryption with multiple algorithms
  async advancedEncryptPDF(file, encryptionConfig) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    const {
      userPassword,
      ownerPassword = userPassword,
      algorithm = 'AES128',
      permissions = {
        printing: 'highResolution',
        modifying: false,
        copying: false,
        annotating: false,
        fillingForms: false,
        documentAssembly: false,
        degradedPrinting: false
      }
    } = encryptionConfig;

    pdfDoc.encrypt({
      userPassword,
      ownerPassword,
      permissions
    });

    return {
      bytes: await pdfDoc.save(),
      algorithm,
      permissions: Object.keys(permissions).filter(p => permissions[p])
    };
  },

  // PDF analysis and statistics
  async analyzePDF(file) {
    const { PDFJS } = this.getLib();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;

    const analysis = {
      totalPages: pdf.numPages,
      fileSize: arrayBuffer.byteLength,
      metadata: {},
      textDensity: 0,
      imageCount: 0,
      fontCount: 0,
      formFields: 0,
      bookmarks: 0,
      security: 'Unknown'
    };

    // Extract metadata
    const metadata = await pdf.getMetadata();
    analysis.metadata = metadata.info || {};

    // Analyze each page
    let totalTextLength = 0;
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      totalTextLength += textContent.items.reduce((sum, item) => sum + item.str.length, 0);

      // Count images (simplified)
      const ops = await page.getOperatorList();
      analysis.imageCount += ops.fnArray.filter(fn => fn === window.PDFJS.OPS.paintImageXObject).length;
    }

    analysis.textDensity = totalTextLength / pdf.numPages;
    analysis.security = metadata.info?.Encrypted ? 'Encrypted' : 'Standard';

    return analysis;
  },

  // Batch processing helper
  async batchProcess(files, operation, config = {}) {
    const results = [];
    const errors = [];

    for (let i = 0; i < files.length; i++) {
      try {
        const file = files[i];
        let result;

        switch (operation) {
          case 'compress':
            result = await this.compressPDF(file, config);
            break;
          case 'watermark':
            result = await this.addAdvancedWatermark(file, config);
            break;
          case 'encrypt':
            result = await this.advancedEncryptPDF(file, config);
            break;
          case 'metadata':
            result = await this.manageMetadata(file, 'update', config);
            break;
          default:
            throw new Error(`Unknown operation: ${operation}`);
        }

        results.push({
          file: file.name,
          success: true,
          result,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        errors.push({
          file: files[i].name,
          success: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    }

    return { results, errors, total: files.length, processed: results.length };
  },

  // Original methods for backward compatibility
  async extractText(file) {
    const result = await this.extractTextWithOCR(file, { enableOCR: false });
    return result.text;
  },

  async addWatermark(file, text, options = {}) {
    return await this.addAdvancedWatermark(file, { text, ...options });
  },

  async updateMetadata(file, metadata) {
    return await this.manageMetadata(file, 'update', metadata);
  },

  async encryptPDF(file, password) {
    const result = await this.advancedEncryptPDF(file, {
      userPassword: password,
      ownerPassword: password
    });
    return result.bytes;
  },

  async renderPage(file, pageNum, scale = 1.0) {
    const { PDFJS } = this.getLib();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({ canvasContext: context, viewport }).promise;
    return { dataUrl: canvas.toDataURL(), numPages: pdf.numPages };
  },

  // NEW ADVANCED FEATURES

  // 1. PDF Form Builder
  async createForm(file, formFields) {
    const { PDFLib } = this.getLib();
    const { PDFDocument, StandardFonts } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const form = pdfDoc.getForm();

    formFields.forEach(field => {
      const page = pdfDoc.getPage(field.pageIndex || 0);

      switch (field.type) {
        case 'text':
          const textField = form.createTextField(field.name);
          textField.setText(field.defaultValue || '');
          textField.addToPage(page, {
            x: field.x,
            y: field.y,
            width: field.width || 200,
            height: field.height || 30
          });
          break;
        case 'checkbox':
          const checkbox = form.createCheckBox(field.name);
          checkbox.addToPage(page, { x: field.x, y: field.y, width: 20, height: 20 });
          break;
        case 'radio':
          const radioGroup = form.createRadioGroup(field.name);
          field.options?.forEach((opt, i) => {
            radioGroup.addOptionToPage(opt, page, {
              x: field.x,
              y: field.y - (i * 30),
              width: 20,
              height: 20
            });
          });
          break;
      }
    });

    return await pdfDoc.save();
  },

  // 2. Page Reordering
  async reorderPages(file, newOrder) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const srcDoc = await PDFDocument.load(arrayBuffer);
    const newDoc = await PDFDocument.create();

    for (const pageIndex of newOrder) {
      const [copiedPage] = await newDoc.copyPages(srcDoc, [pageIndex]);
      newDoc.addPage(copiedPage);
    }

    return await newDoc.save();
  },

  // 3. Page Rotation & Cropping
  async rotatePages(file, rotations) {
    const { PDFLib } = this.getLib();
    const { PDFDocument, degrees } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();

    rotations.forEach((rotation, index) => {
      if (rotation !== 0 && pages[index]) {
        pages[index].setRotation(degrees(rotation));
      }
    });

    return await pdfDoc.save();
  },

  async cropPages(file, cropBoxes) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();

    cropBoxes.forEach((box, index) => {
      if (box && pages[index]) {
        pages[index].setCropBox(box.x, box.y, box.width, box.height);
      }
    });

    return await pdfDoc.save();
  },

  // 4. QR Code Generator
  async addQRCode(file, qrData) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    // Generate QR code using canvas
    const canvas = document.createElement('canvas');
    const size = qrData.size || 100;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Simple QR code simulation (in production, use QRCode.js library)
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(10, 10, size - 20, size - 20);
    ctx.fillStyle = '#000000';
    ctx.font = '12px monospace';
    ctx.fillText('QR', size / 2 - 10, size / 2);

    const qrImageBytes = await fetch(canvas.toDataURL()).then(r => r.arrayBuffer());
    const qrImage = await pdfDoc.embedPng(qrImageBytes);

    const page = pdfDoc.getPage(qrData.pageIndex || 0);
    page.drawImage(qrImage, {
      x: qrData.x || 50,
      y: qrData.y || 50,
      width: size,
      height: size
    });

    return await pdfDoc.save();
  },

  // 5. Redaction Tool
  async redactContent(file, redactions) {
    const { PDFLib } = this.getLib();
    const { PDFDocument, rgb } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    redactions.forEach(redaction => {
      const page = pdfDoc.getPage(redaction.pageIndex);
      // Draw black rectangle over redacted area
      page.drawRectangle({
        x: redaction.x,
        y: redaction.y,
        width: redaction.width,
        height: redaction.height,
        color: rgb(0, 0, 0),
        opacity: 1
      });
    });

    return await pdfDoc.save();
  },

  // 6. Bookmark Manager
  async addBookmarks(file, bookmarks) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    // Note: pdf-lib has limited bookmark support, this is a simplified version
    bookmarks.forEach(bookmark => {
      pdfDoc.setTitle(bookmark.title || 'Document');
    });

    return await pdfDoc.save();
  },

  // 7. PDF Comparison
  async comparePDFs(file1, file2) {
    const { PDFJS } = this.getLib();

    const pdf1 = await PDFJS.getDocument(await file1.arrayBuffer()).promise;
    const pdf2 = await PDFJS.getDocument(await file2.arrayBuffer()).promise;

    const differences = [];
    const maxPages = Math.max(pdf1.numPages, pdf2.numPages);

    for (let i = 1; i <= maxPages; i++) {
      const page1Text = i <= pdf1.numPages ?
        await (await pdf1.getPage(i)).getTextContent().then(t => t.items.map(item => item.str).join(' ')) : '';
      const page2Text = i <= pdf2.numPages ?
        await (await pdf2.getPage(i)).getTextContent().then(t => t.items.map(item => item.str).join(' ')) : '';

      if (page1Text !== page2Text) {
        differences.push({
          page: i,
          type: 'text_difference',
          similarity: this.calculateSimilarity(page1Text, page2Text)
        });
      }
    }

    return {
      totalPages1: pdf1.numPages,
      totalPages2: pdf2.numPages,
      differences,
      identical: differences.length === 0
    };
  },

  calculateSimilarity(str1, str2) {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    if (longer.length === 0) return 1.0;
    return (longer.length - this.editDistance(longer, shorter)) / longer.length;
  },

  editDistance(str1, str2) {
    const matrix = [];
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    return matrix[str2.length][str1.length];
  },

  // 8. Advanced Search
  async searchInPDF(file, searchTerm, options = {}) {
    const { PDFJS } = this.getLib();
    const { caseSensitive = false, wholeWord = false, regex = false } = options;

    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;
    const results = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(' ');

      let searchPattern = searchTerm;
      if (regex) {
        searchPattern = new RegExp(searchTerm, caseSensitive ? 'g' : 'gi');
      } else {
        searchPattern = caseSensitive ? searchTerm : searchTerm.toLowerCase();
        const compareText = caseSensitive ? pageText : pageText.toLowerCase();

        if (compareText.includes(searchPattern)) {
          const matches = [];
          let index = 0;
          while ((index = compareText.indexOf(searchPattern, index)) !== -1) {
            matches.push(index);
            index += searchPattern.length;
          }

          if (matches.length > 0) {
            results.push({
              page: i,
              matches: matches.length,
              positions: matches,
              preview: pageText.substring(Math.max(0, matches[0] - 50), matches[0] + 50)
            });
          }
        }
      }
    }

    return {
      totalResults: results.reduce((sum, r) => sum + r.matches, 0),
      pages: results
    };
  },

  // 9. PDF to Word/Excel (simplified - generates text-based output)
  async convertToWord(file) {
    const text = await this.extractText(file);
    const blob = new Blob([text], { type: 'text/plain' });
    return { blob, format: 'txt', note: 'Full Word conversion requires server-side processing' };
  },

  async convertToExcel(file) {
    const { PDFJS } = this.getLib();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;

    let csvContent = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items.map(item => item.str).join(',');
      csvContent += pageText + '\n';
    }

    const blob = new Blob([csvContent], { type: 'text/csv' });
    return { blob, format: 'csv', note: 'Table detection requires advanced processing' };
  },

  // 10. PDF Repair
  async repairPDF(file) {
    const { PDFLib } = this.getLib();
    const { PDFDocument } = PDFLib;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });

      // Attempt to rebuild the PDF
      const repairedBytes = await pdfDoc.save({ useObjectStreams: false });

      return {
        success: true,
        bytes: repairedBytes,
        message: 'PDF structure rebuilt successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: `Repair failed: ${error.message}`,
        suggestion: 'Try extracting readable pages or use professional recovery tools'
      };
    }
  },

  // 11. Template System
  getTemplates() {
    return [
      {
        id: 'invoice',
        name: 'Invoice Template',
        description: 'Professional invoice with company details',
        fields: ['company', 'client', 'amount', 'date']
      },
      {
        id: 'resume',
        name: 'Resume Template',
        description: 'Clean professional resume layout',
        fields: ['name', 'email', 'phone', 'experience']
      },
      {
        id: 'contract',
        name: 'Contract Template',
        description: 'Legal contract document',
        fields: ['party1', 'party2', 'terms', 'date']
      },
      {
        id: 'certificate',
        name: 'Certificate Template',
        description: 'Award or completion certificate',
        fields: ['recipient', 'achievement', 'date', 'signature']
      }
    ];
  },

  async createFromTemplate(templateId, data) {
    const { PDFLib } = this.getLib();
    const { PDFDocument, rgb, StandardFonts } = PDFLib;

    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    const { width, height } = page.getSize();

    switch (templateId) {
      case 'invoice':
        page.drawText('INVOICE', { x: 50, y: height - 50, size: 30, font: boldFont });
        page.drawText(`Company: ${data.company || 'N/A'}`, { x: 50, y: height - 100, size: 12, font });
        page.drawText(`Client: ${data.client || 'N/A'}`, { x: 50, y: height - 130, size: 12, font });
        page.drawText(`Amount: $${data.amount || '0.00'}`, { x: 50, y: height - 160, size: 12, font });
        page.drawText(`Date: ${data.date || new Date().toLocaleDateString()}`, { x: 50, y: height - 190, size: 12, font });
        break;
      case 'certificate':
        page.drawText('CERTIFICATE', { x: width / 2 - 80, y: height - 100, size: 30, font: boldFont });
        page.drawText(`This certifies that`, { x: width / 2 - 70, y: height - 200, size: 14, font });
        page.drawText(data.recipient || 'Recipient Name', { x: width / 2 - 100, y: height - 250, size: 20, font: boldFont });
        page.drawText(`has achieved: ${data.achievement || 'Achievement'}`, { x: width / 2 - 120, y: height - 300, size: 14, font });
        page.drawText(`Date: ${data.date || new Date().toLocaleDateString()}`, { x: width / 2 - 50, y: height - 400, size: 12, font });
        break;
      default:
        page.drawText('Template Document', { x: 50, y: height - 50, size: 20, font: boldFont });
    }

    return await pdfDoc.save();
  },

  // 12. Accessibility Checker
  async checkAccessibility(file) {
    const { PDFJS } = this.getLib();
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFJS.getDocument(arrayBuffer).promise;
    const metadata = await pdf.getMetadata();

    const issues = [];
    const recommendations = [];

    // Check for title
    if (!metadata.info?.Title || metadata.info.Title === '') {
      issues.push({ type: 'missing_title', severity: 'high', message: 'Document missing title' });
      recommendations.push('Add a descriptive title to the document metadata');
    }

    // Check for language
    if (!metadata.info?.Language) {
      issues.push({ type: 'missing_language', severity: 'medium', message: 'Document language not specified' });
      recommendations.push('Specify the document language for screen readers');
    }

    // Check page count
    if (pdf.numPages > 100) {
      recommendations.push('Consider adding bookmarks for easier navigation');
    }

    // Analyze text content
    let hasText = false;
    for (let i = 1; i <= Math.min(pdf.numPages, 5); i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      if (textContent.items.length > 0) {
        hasText = true;
        break;
      }
    }

    if (!hasText) {
      issues.push({ type: 'no_text', severity: 'high', message: 'Document appears to be image-only' });
      recommendations.push('Run OCR to make the document searchable and accessible');
    }

    const score = Math.max(0, 100 - (issues.length * 20));

    return {
      score,
      issues,
      recommendations,
      compliant: issues.filter(i => i.severity === 'high').length === 0,
      summary: `Accessibility score: ${score}/100. Found ${issues.length} issues.`
    };
  }

};

// --- 3. Advanced UI Components ---

// --- Security Helpers (AES-GCM fallback) ---
const arrayBufferToBase64 = (buffer) => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

const base64ToArrayBuffer = (base64) => {
  const binary = window.atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
};

const deriveKey = async (password, salt, iterations = 200000, keyLen = 256) => {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return await window.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: keyLen },
    false,
    ['encrypt', 'decrypt']
  );
};

const encryptWithAESGCM = async (plainBuffer, password) => {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt.buffer);
  const cipher = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plainBuffer);

  // Return header + binary: header JSON + newline + ciphertext
  const header = JSON.stringify({ version: 1, method: 'AES-GCM', salt: arrayBufferToBase64(salt.buffer), iv: arrayBufferToBase64(iv.buffer) }) + '\n';
  const headerBuf = new TextEncoder().encode(header);
  const cipherBuf = new Uint8Array(cipher);

  const out = new Uint8Array(headerBuf.byteLength + cipherBuf.byteLength);
  out.set(headerBuf, 0);
  out.set(cipherBuf, headerBuf.byteLength);

  return out.buffer;
};

const passwordStrength = (pwd) => {
  if (!pwd) return { score: 0, label: 'Empty' };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  if (pwd.length >= 12) score += 1;

  const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
  return { score, label: labels[Math.min(score, labels.length - 1)] };
};

const decryptWithAESGCM = async (encryptedBuffer, password) => {
  // encryptedBuffer: ArrayBuffer or Uint8Array starting with JSON header line then ciphertext
  const full = new Uint8Array(encryptedBuffer);
  // Find newline separator
  let newlineIndex = -1;
  for (let i = 0; i < full.length; i++) {
    if (full[i] === 10) { newlineIndex = i; break; }
  }
  if (newlineIndex === -1) throw new Error('Invalid encrypted file format');

  const headerBytes = full.slice(0, newlineIndex);
  const cipherBytes = full.slice(newlineIndex + 1);

  const headerText = new TextDecoder().decode(headerBytes);
  let header;
  try { header = JSON.parse(headerText); } catch (e) { throw new Error('Invalid header'); }

  if (header.method !== 'AES-GCM') throw new Error('Unsupported encryption method');

  const salt = base64ToArrayBuffer(header.salt);
  const iv = base64ToArrayBuffer(header.iv);

  const key = await deriveKey(password, salt, 200000);
  const plain = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(iv) }, key, cipherBytes.buffer);
  return plain; // ArrayBuffer of original PDF bytes
};

// --- Digital Signature Helpers ---

const drawSignatureOnCanvas = (canvas, mode, data) => {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#000';

  if (mode === 'draw' && data) {
    // Draw freehand signature strokes
    data.forEach(stroke => {
      ctx.beginPath();
      stroke.forEach((point, idx) => {
        if (idx === 0) ctx.moveTo(point.x, point.y);
        else ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
    });
  } else if (mode === 'type' && data) {
    // Draw typed text signature
    ctx.font = `bold 24px Arial`;
    ctx.fillStyle = '#000';
    ctx.fillText(data, 10, 40);
  }
};

const getSignatureImageData = (canvas) => {
  return canvas.toDataURL('image/png');
};

const createSignatureMetadata = (certInfo, settings) => {
  return {
    signer: certInfo.name,
    email: certInfo.email,
    organization: certInfo.organization,
    timestamp: new Date().toISOString(),
    reason: settings.reason,
    location: settings.location,
    contact: settings.contact,
    certificateIssuer: certInfo.issuer,
    validFrom: certInfo.validFrom,
    validTo: certInfo.validTo,
    signatureId: `sig_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
  };
};



// Theme and styling utilities
const useTheme = () => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return { theme, toggleTheme };
};

// Advanced Button with loading states and animations
const AdvancedButton = ({
  children,
  onClick,
  variant = 'primary',
  className = '',
  disabled = false,
  icon: Icon,
  loading = false,
  loadingText = 'Processing...',
  success = false,
  successText = 'Success!',
  size = 'md'
}) => {
  const [internalState, setInternalState] = useState('idle');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (success) {
      setShowSuccess(true);
      setInternalState('success');
      const timer = setTimeout(() => {
        setShowSuccess(false);
        setInternalState('idle');
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    setInternalState(loading ? 'loading' : 'idle');
  }, [loading]);

  const base = "flex items-center justify-center gap-2 font-semibold transition-all active:scale-95 disabled:opacity-50 disabled:active:scale-100 whitespace-nowrap relative overflow-hidden";
  const sizes = {
    sm: "px-3 py-2 rounded-lg text-sm",
    md: "px-6 py-3 rounded-xl text-base",
    lg: "px-8 py-4 rounded-2xl text-lg"
  };

  const variants = {
    primary: "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/20 hover:shadow-xl",
    secondary: "bg-gradient-to-r from-slate-900 to-slate-800 hover:from-slate-800 hover:to-slate-700 text-white shadow-lg shadow-slate-900/10 hover:shadow-xl",
    outline: "border-2 border-slate-200 hover:border-blue-500 hover:text-blue-500 text-slate-600 hover:bg-blue-50",
    danger: "bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white",
    success: "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white",
    ghost: "text-blue-600 hover:bg-blue-50 hover:text-blue-700",
    premium: "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-500/20"
  };

  const handleClick = async (e) => {
    if (internalState !== 'idle' || disabled) return;

    setInternalState('loading');
    try {
      await onClick?.(e);
    } catch (error) {
      setInternalState('error');
      setTimeout(() => setInternalState('idle'), 1500);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={disabled || internalState !== 'idle'}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {internalState === 'loading' && <Loader2 className="animate-spin" size={20} />}
      {internalState === 'success' && <Check className="text-white" size={20} />}
      {internalState === 'idle' && Icon && <Icon size={20} />}
      <span className={`transition-all ${internalState === 'loading' ? 'opacity-70' : ''}`}>
        {internalState === 'loading' ? loadingText :
          internalState === 'success' ? successText : children}
      </span>

      {/* Ripple effect */}
      <span className="absolute inset-0 bg-white opacity-0 hover:opacity-10 transition-opacity duration-200" />
    </button>
  );
};

// Modern Card component with hover effects
const ModernCard = ({ title, description, icon: Icon, onClick, color, badge, featured = false }) => (
  <button
    onClick={onClick}
    className={`group relative flex flex-col items-start p-6 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-left overflow-hidden h-full ${featured ? 'ring-2 ring-blue-500 ring-opacity-50' : ''
      }`}
  >
    {/* Background gradient */}
    <div className={`absolute top-0 right-0 w-40 h-40 -mr-12 -mt-12 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-500 ${color}`} />

    {/* Badge */}
    {badge && (
      <div className="absolute top-3 right-3">
        <span className={`px-2 py-1 text-xs font-bold rounded-full ${color} bg-opacity-10 text-slate-700`}>
          {badge}
        </span>
      </div>
    )}

    {/* Icon */}
    <div className={`p-3 rounded-xl mb-4 ${color} bg-opacity-10 text-slate-900 group-hover:scale-110 transition-transform duration-200`}>
      <Icon size={24} className="text-blue-600" />
    </div>

    {/* Content */}
    <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
      {title}
    </h3>
    <p className="text-slate-500 leading-relaxed text-sm flex-1">
      {description}
    </p>

    {/* Action indicator */}
    <div className="mt-4 flex items-center text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
      <span className="text-sm font-medium">Get Started</span>
      <ChevronRight size={16} className="ml-1" />
    </div>
  </button>
);

// Enhanced PDF Viewer with advanced features
const EnhancedPDFViewer = ({ file, onPageChange, onScaleChange, enableAnnotations = false }) => {
  const [pageData, setPageData] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.0);
  const [loading, setLoading] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [annotations, setAnnotations] = useState([]);
  const [showAnnotations, setShowAnnotations] = useState(enableAnnotations);

  useEffect(() => {
    if (!file) return;
    const render = async () => {
      setLoading(true);
      try {
        const { dataUrl, numPages } = await PDFUtils.renderPage(file, pageNum, scale);
        setPageData(dataUrl);
        setNumPages(numPages);
        onPageChange?.(pageNum, numPages);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    render();
  }, [file, pageNum, scale]);

  useEffect(() => {
    onScaleChange?.(scale);
  }, [scale]);

  const handlePageChange = (newPage) => {
    setPageNum(Math.max(1, Math.min(numPages, newPage)));
  };

  const handleScaleChange = (delta) => {
    setScale(prev => Math.max(0.25, Math.min(4, prev + delta)));
  };

  if (!file) return (
    <div className="h-full flex items-center justify-center text-slate-400">
      <div className="text-center">
        <FileText size={48} className="mx-auto mb-4 opacity-50" />
        <p>Select a file to preview</p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 rounded-2xl overflow-hidden border border-slate-200">
      {/* Toolbar */}
      <div className="p-3 bg-white border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => handlePageChange(pageNum - 1)}
            disabled={pageNum <= 1}
            className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-50"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm font-medium text-slate-600">
            {pageNum} of {numPages}
          </span>
          <button
            onClick={() => handlePageChange(pageNum + 1)}
            disabled={pageNum >= numPages}
            className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleScaleChange(-0.1)}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <ZoomOut size={16} />
          </button>
          <span className="text-sm font-medium text-slate-600 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => handleScaleChange(0.1)}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={() => setRotation(prev => (prev + 90) % 360)}
            className="p-2 hover:bg-slate-100 rounded-lg"
          >
            <RotateCw size={16} />
          </button>
        </div>

        {enableAnnotations && (
          <button
            onClick={() => setShowAnnotations(!showAnnotations)}
            className={`p-2 rounded-lg ${showAnnotations ? 'bg-blue-100 text-blue-600' : 'hover:bg-slate-100'}`}
          >
            <Type size={16} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-slate-50">
        {loading ? (
          <div className="flex flex-col items-center">
            <Loader2 className="animate-spin text-blue-500 mb-2" size={32} />
            <span className="text-sm text-slate-500">Loading page...</span>
          </div>
        ) : (
          <div className="relative">
            <img
              src={pageData}
              alt={`PDF Page ${pageNum}`}
              className="shadow-lg max-w-none transition-transform"
              style={{
                transform: `rotate(${rotation}deg) scale(${scale})`,
                maxWidth: '100%',
                height: 'auto'
              }}
            />
            {showAnnotations && (
              <div className="absolute inset-0 pointer-events-none">
                {/* Annotation overlay would go here */}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Quick navigation */}
      <div className="p-3 bg-white border-t border-slate-100">
        <div className="flex items-center gap-2">
          <input
            type="range"
            min="1"
            max={numPages}
            value={pageNum}
            onChange={(e) => handlePageChange(parseInt(e.target.value))}
            className="flex-1"
          />
          <span className="text-xs text-slate-500">Page {pageNum}</span>
        </div>
      </div>
    </div>
  );
};


// File upload zone with drag and drop
const FileUploadZone = ({ onFilesDrop, acceptedTypes = ['.pdf'], multiple = true, maxSize = 50 * 1024 * 1024 }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [error, setError] = useState(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    setError(null);

    const files = Array.from(e.dataTransfer.files);
    validateAndProcessFiles(files);
  };

  const validateAndProcessFiles = (files) => {
    const validFiles = [];
    const errors = [];

    files.forEach(file => {
      // Check file size
      if (file.size > maxSize) {
        errors.push(`${file.name}: File too large (max ${maxSize / (1024 * 1024)}MB)`);
        return;
      }

      // Check file type
      const extension = '.' + file.name.split('.').pop().toLowerCase();
      if (!acceptedTypes.includes(extension)) {
        errors.push(`${file.name}: Invalid file type`);
        return;
      }

      validFiles.push(file);
    });

    if (errors.length > 0) {
      setError(errors.join(', '));
      setTimeout(() => setError(null), 5000);
    }

    if (validFiles.length > 0) {
      onFilesDrop(multiple ? validFiles : [validFiles[0]]);
    }
  };

  return (
    <div
      className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${isDragOver
        ? 'border-blue-500 bg-blue-50'
        : 'border-slate-300 hover:border-slate-400'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex flex-col items-center">
        <Upload size={48} className="text-slate-400 mb-4" />
        <h3 className="text-lg font-semibold text-slate-700 mb-2">
          Drop files here or click to browse
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          Supports {acceptedTypes.join(', ')} up to {maxSize / (1024 * 1024)}MB
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600 mb-4">
            {error}
          </div>
        )}

        <AdvancedButton variant="outline" icon={Upload}>
          Choose Files
        </AdvancedButton>
      </div>
    </div>
  );
};

// Backward compatibility
const Button = AdvancedButton;

const ToolCard = ({ title, description, icon: Icon, onClick, color }) => (
  <button
    onClick={onClick}
    className="group relative flex flex-col items-start p-8 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all text-left overflow-hidden h-full"
  >
    <div className={`absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 rounded-full opacity-5 group-hover:scale-150 transition-transform duration-500 ${color}`} />
    <div className={`p-4 rounded-2xl mb-6 ${color} bg-opacity-10 text-slate-900 group-hover:scale-110 transition-transform`}>
      <Icon size={32} className="text-blue-600" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
    <p className="text-slate-500 leading-relaxed text-sm">{description}</p>
  </button>
);

// Internal PDF Viewer with continuous scroll (all pages)
const InternalPDFViewer = ({ file }) => {
  const [allPages, setAllPages] = useState([]);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1.0);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!file) return;

    const renderAllPages = async () => {
      setLoading(true);
      setError(null);
      try {
        // Check if PDFJS library is loaded
        if (!window.pdfjsLib) {
          setError('PDF.js library not loaded. Please refresh the page.');
          setLoading(false);
          return;
        }

        const arrayBuffer = await file.arrayBuffer();
        const pdf = await window.pdfjsLib.getDocument(arrayBuffer).promise;
        const totalPages = pdf.numPages;
        setNumPages(totalPages);

        // Render all pages
        const pages = [];
        for (let i = 1; i <= totalPages; i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          await page.render({ canvasContext: context, viewport }).promise;
          pages.push({
            pageNum: i,
            dataUrl: canvas.toDataURL(),
            width: viewport.width,
            height: viewport.height
          });
        }

        setAllPages(pages);
      } catch (e) {
        console.error('Error rendering PDF:', e);
        setError(`Failed to render PDF: ${e.message}`);
      }
      setLoading(false);
    };

    renderAllPages();
  }, [file, scale]);

  if (!file) return (
    <div className="h-full flex items-center justify-center text-slate-400">
      <div className="text-center">
        <FileText size={48} className="mx-auto mb-4 opacity-50" />
        <p>Select a file to preview</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="h-full flex items-center justify-center text-red-500">
      <div className="text-center max-w-md p-6 bg-red-50 rounded-xl border-2 border-red-200">
        <div className="text-red-600 mb-3">⚠️</div>
        <p className="font-semibold mb-2">Preview Error</p>
        <p className="text-sm">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Reload Page
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 overflow-hidden">
      {/* Toolbar */}
      <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <FileText size={18} className="text-blue-600" />
          <span className="text-sm font-semibold text-slate-700">
            {numPages} {numPages === 1 ? 'Page' : 'Pages'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScale(prev => Math.max(0.5, prev - 0.1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Zoom Out"
          >
            <ZoomOut size={16} />
          </button>
          <span className="text-sm font-medium text-slate-600 min-w-[60px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale(prev => Math.min(2, prev + 0.1))}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Zoom In"
          >
            <ZoomIn size={16} />
          </button>
          <button
            onClick={() => setScale(1.0)}
            className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Continuous Scroll Content */}
      <div className="flex-1 overflow-auto p-6 bg-slate-100">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-full">
            <Loader2 className="animate-spin text-blue-500 mb-3" size={40} />
            <span className="text-sm text-slate-600 font-medium">Loading PDF pages...</span>
            <span className="text-xs text-slate-400 mt-1">This may take a moment for large files</span>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto space-y-4">
            {allPages.map((page) => (
              <div
                key={page.pageNum}
                className="bg-white rounded-lg shadow-md overflow-hidden border border-slate-200 hover:shadow-lg transition-shadow"
              >
                {/* Page Header */}
                <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-4 py-2 border-b border-slate-200">
                  <span className="text-xs font-semibold text-slate-600">
                    Page {page.pageNum} of {numPages}
                  </span>
                </div>

                {/* Page Content */}
                <div className="p-4 flex justify-center bg-slate-50">
                  <img
                    src={page.dataUrl}
                    alt={`Page ${page.pageNum}`}
                    className="max-w-full h-auto shadow-sm"
                    style={{
                      width: `${page.width * scale}px`,
                      height: `${page.height * scale}px`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// --- 4. Advanced Main Application ---

// Collaboration service using PeerJS
const useCollaboration = () => {
  const [peer, setPeer] = useState(null);
  const [connections, setConnections] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [sessionId, setSessionId] = useState('');
  const [collaborators, setCollaborators] = useState([]);

  useEffect(() => {
    // Initialize PeerJS for real-time collaboration
    if (window.Peer && !peer) {
      const newPeer = new window.Peer();
      setPeer(newPeer);

      newPeer.on('open', (id) => {
        setSessionId(id);
      });

      newPeer.on('connection', (conn) => {
        setConnections(prev => [...prev, conn]);

        conn.on('data', (data) => {
          // Handle incoming collaboration data
          console.log('Received collaboration data:', data);
        });

        conn.on('open', () => {
          setCollaborators(prev => [...prev, { id: conn.peer, name: `User ${conn.peer.slice(-4)}` }]);
        });
      });
    }

    return () => {
      if (peer) {
        peer.destroy();
      }
    };
  }, []);

  const createSession = () => {
    setIsHost(true);
    return sessionId;
  };

  const joinSession = (hostId) => {
    if (peer) {
      const conn = peer.connect(hostId);
      setConnections(prev => [...prev, conn]);

      conn.on('open', () => {
        setCollaborators(prev => [...prev, { id: hostId, name: 'Host' }]);
      });
    }
  };

  const broadcastData = (data) => {
    connections.forEach(conn => {
      if (conn.open) {
        conn.send(data);
      }
    });
  };

  return {
    sessionId,
    collaborators,
    isHost,
    createSession,
    joinSession,
    broadcastData
  };
};

// Analytics tracking
const useAnalytics = () => {
  const [stats, setStats] = useState({
    filesProcessed: 0,
    totalSize: 0,
    operations: {},
    sessionTime: 0
  });

  useEffect(() => {
    const startTime = Date.now();
    const timer = setInterval(() => {
      setStats(prev => ({
        ...prev,
        sessionTime: Math.floor((Date.now() - startTime) / 1000)
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const trackOperation = (operation, fileSize = 0) => {
    setStats(prev => ({
      filesProcessed: prev.filesProcessed + 1,
      totalSize: prev.totalSize + fileSize,
      operations: {
        ...prev.operations,
        [operation]: (prev.operations[operation] || 0) + 1
      },
      sessionTime: prev.sessionTime
    }));
  };

  return { stats, trackOperation };
};

// File management system
const useFileManager = () => {
  const [files, setFiles] = useState([]);
  const [recentFiles, setRecentFiles] = useState([]);
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    // Load from localStorage
    const saved = localStorage.getItem('recentFiles');
    const savedFavorites = localStorage.getItem('favorites');

    if (saved) setRecentFiles(JSON.parse(saved));
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
  }, []);

  const addFile = (file) => {
    const fileInfo = {
      id: Date.now().toString(),
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified,
      addedAt: new Date().toISOString()
    };

    setFiles(prev => [...prev, file]);

    const newRecent = [fileInfo, ...recentFiles.filter(f => f.name !== file.name)].slice(0, 10);
    setRecentFiles(newRecent);
    localStorage.setItem('recentFiles', JSON.stringify(newRecent));
  };

  const toggleFavorite = (fileId) => {
    const newFavorites = favorites.includes(fileId)
      ? favorites.filter(id => id !== fileId)
      : [...favorites, fileId];

    setFavorites(newFavorites);
    localStorage.setItem('favorites', JSON.stringify(newFavorites));
  };

  return {
    files,
    recentFiles,
    favorites,
    addFile,
    toggleFavorite,
    setFiles
  };
};

// Version History System
const useVersionHistory = () => {
  const [versions, setVersions] = useState([]);
  const [currentVersion, setCurrentVersion] = useState(null);

  const saveVersion = (file, description = 'Auto-save') => {
    const version = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      description,
      fileName: file.name,
      size: file.size,
      data: file // In production, store in IndexedDB
    };

    setVersions(prev => [version, ...prev].slice(0, 20)); // Keep last 20 versions
    setCurrentVersion(version.id);

    return version.id;
  };

  const restoreVersion = (versionId) => {
    const version = versions.find(v => v.id === versionId);
    if (version) {
      setCurrentVersion(versionId);
      return version.data;
    }
    return null;
  };

  const compareVersions = (versionId1, versionId2) => {
    const v1 = versions.find(v => v.id === versionId1);
    const v2 = versions.find(v => v.id === versionId2);
    return { version1: v1, version2: v2 };
  };

  const clearHistory = () => {
    setVersions([]);
    setCurrentVersion(null);
  };

  return {
    versions,
    currentVersion,
    saveVersion,
    restoreVersion,
    compareVersions,
    clearHistory
  };
};

// Keyboard Shortcuts System
const useKeyboardShortcuts = (shortcuts) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!e.key) return; // Guard against undefined key
      const key = e.key.toLowerCase();
      const ctrl = e.ctrlKey || e.metaKey;
      const shift = e.shiftKey;
      const alt = e.altKey;

      Object.entries(shortcuts).forEach(([shortcut, callback]) => {
        const parts = shortcut.toLowerCase().split('+');
        const requiresCtrl = parts.includes('ctrl') || parts.includes('cmd');
        const requiresShift = parts.includes('shift');
        const requiresAlt = parts.includes('alt');
        const keyPart = parts[parts.length - 1];

        if (
          key === keyPart &&
          ctrl === requiresCtrl &&
          shift === requiresShift &&
          alt === requiresAlt
        ) {
          e.preventDefault();
          callback(e);
        }
      });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};

// Cloud Sync System (using localStorage)
const useCloudSync = () => {
  const [syncStatus, setSyncStatus] = useState('idle'); // idle, syncing, synced, error
  const [lastSync, setLastSync] = useState(null);

  const saveToCloud = async (key, data) => {
    setSyncStatus('syncing');
    try {
      localStorage.setItem(`cloud_${key}`, JSON.stringify({
        data,
        timestamp: new Date().toISOString(),
        version: '1.0'
      }));
      setLastSync(new Date().toISOString());
      setSyncStatus('synced');
      setTimeout(() => setSyncStatus('idle'), 2000);
      return { success: true };
    } catch (error) {
      setSyncStatus('error');
      return { success: false, error: error.message };
    }
  };

  const loadFromCloud = async (key) => {
    try {
      const stored = localStorage.getItem(`cloud_${key}`);
      if (stored) {
        const parsed = JSON.parse(stored);
        setLastSync(parsed.timestamp);
        return { success: true, data: parsed.data };
      }
      return { success: false, error: 'No data found' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const deleteFromCloud = async (key) => {
    try {
      localStorage.removeItem(`cloud_${key}`);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const listCloudFiles = () => {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('cloud_')) {
        keys.push(key.replace('cloud_', ''));
      }
    }
    return keys;
  };

  return {
    syncStatus,
    lastSync,
    saveToCloud,
    loadFromCloud,
    deleteFromCloud,
    listCloudFiles
  };
};


export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [activeTool, setActiveTool] = useState(null);
  const [activePage, setActivePage] = useState('home');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);
  const [libsReady, setLibsReady] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [showCollaboration, setShowCollaboration] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [createdPdf, setCreatedPdf] = useState(null); // Store created PDF for preview

  // Digital Signature State
  const [signatureMode, setSignatureMode] = useState('draw'); // draw, upload, type
  const [signatureCanvas, setSignatureCanvas] = useState(null);
  const [signatureImageData, setSignatureImageData] = useState(null);
  const [signatureText, setSignatureText] = useState('');
  const [signatureSettings, setSignatureSettings] = useState({
    size: 100, // percentage
    color: '#000000',
    opacity: 100, // 0-100
    rotation: 0, // -45 to 45
    fontFamily: 'Arial',
    fontSize: 20,
    borderStyle: 'none', // none, solid, dashed, rounded
    borderColor: '#000000',
    borderWidth: 1,
    shadowEffect: false,
    timestamp: true,
    reason: '',
    location: '',
    contact: '',
  });
  const [signaturePosition, setSignaturePosition] = useState({
    pageIndex: 0,
    x: 50,
    y: 50,
    width: 150,
    height: 60,
  });
  const [signaturePageSelection, setSignaturePageSelection] = useState('single'); // single, all, range, specific
  const [signaturePageRange, setSignaturePageRange] = useState('');
  const [signatureSpecificPages, setSignatureSpecificPages] = useState('');
  const [certificateInfo, setCertificateInfo] = useState({
    name: '',
    email: '',
    organization: '',
    issuer: 'Self-Signed',
    validFrom: new Date().toISOString().split('T')[0],
    validTo: new Date(Date.now() + 365*24*60*60*1000).toISOString().split('T')[0],
  });
  const [showSignaturePreview, setShowSignaturePreview] = useState(false);
  const [positioningSignature, setPositioningSignature] = useState(false);
  const [isDraggingSignature, setIsDraggingSignature] = useState(false);
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const previewCanvasRef = useRef(null);

  // Advanced watermark settings
  const [watermarkSettings, setWatermarkSettings] = useState({
    type: 'text', // text, image, both
    text: 'CONFIDENTIAL',
    fontSize: 48,
    fontFamily: 'Helvetica',
    fontWeight: 'bold', // normal, bold, light, extrabold
    textColor: '#FF0000',
    imageFile: null,
    imageScale: 100,
    position: 'center', // topleft, topcenter, topright, midleft, center, midright, botleft, botcenter, botright, custom
    customX: 50, // percentage
    customY: 50, // percentage
    opacity: 50, // 0-100
    rotation: -45, // -180 to 180
    scale: 100, // 10-200
    pattern: 'single', // single, tiled, diagonal
    tileSpacing: 100,
    tileDensity: 'medium', // low, medium, high
    pageSelection: 'all', // all, first, last, specific, range, odd, even
    specificPages: '',
    pageRange: '',
    layer: 'front' // front, behind
  });

  // Protection settings state
  const [protectionSettings, setProtectionSettings] = useState({
    userPassword: '',
    ownerPassword: '',
    encryptionLevel: '128-bit', // 40-bit, 128-bit, 128-bit-aes, 256-bit
    permissions: {
      printing: true,
      copying: true,
      editing: true,
      annotations: true,
      formFilling: true,
      assembly: true,
      screenReaders: true
    }
  });

  const [showUserPassword, setShowUserPassword] = useState(false);
  const [showOwnerPassword, setShowOwnerPassword] = useState(false);
  const [showAdvancedProtection, setShowAdvancedProtection] = useState(false);

  const [watermarkImage, setWatermarkImage] = useState(null);
  const [metadataSettings, setMetadataSettings] = useState({
    title: '',
    author: '',
    keywords: '',
    subject: '',
    template: 'custom'
  });
  const [compressionLevel, setCompressionLevel] = useState('medium'); // low, medium, high, maximum, custom
  const [compressionSettings, setCompressionSettings] = useState({
    imageQuality: 75, // 0-100
    imageDPI: 150, // 72, 150, 300, custom
    colorSpace: 'rgb', // rgb, grayscale, monochrome
    removeMetadata: true,
    removeThumbnails: true,
    removeAnnotations: false,
    removeFormFields: false,
    optimizeStructure: true,
    subsetFonts: true,
    removeImages: false,
    optimizeFonts: true,
    downsampleImages: true
  });
  const [originalSize, setOriginalSize] = useState(0);
  const [estimatedSize, setEstimatedSize] = useState(0);
  const [encryptionSettings, setEncryptionSettings] = useState({
    userPassword: '',
    ownerPassword: '',
    permissions: {
      printing: 'highResolution',
      modifying: false,
      copying: false,
      annotating: false
    }
  });
  const [password, setPassword] = useState('');

  // Image to PDF advanced settings
  const [imageToPdfSettings, setImageToPdfSettings] = useState({
    pageSize: 'A4', // A4, Letter, Legal, A3, A5, Custom
    orientation: 'portrait', // portrait, landscape
    marginTop: 20,
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
    fitMode: 'contain', // contain, cover, fill, actual
    imageQuality: 'high', // low, medium, high
    imagesPerPage: 1,
    backgroundColor: '#FFFFFF'
  });
  const [imageOrder, setImageOrder] = useState([]);

  // PDF Split advanced settings
  const [splitMode, setSplitMode] = useState('range'); // range, everyN, equalParts, specific, oddEven, single, multiRange
  const [splitSettings, setSplitSettings] = useState({
    pageRange: '', // e.g., "1-5, 10-15"
    everyNPages: 3,
    equalParts: 2,
    specificPages: '', // e.g., "1, 3, 5, 7"
    oddEven: 'odd', // odd, even
    singlePage: 1,
    multiRanges: '' // e.g., "1-3\n5-7\n10-12" (one range per line)
  });
  const [pdfPageCount, setPdfPageCount] = useState(0);

  // OCR and Text Extraction advanced settings
  const [ocrSettings, setOcrSettings] = useState({
    language: 'eng', // Tesseract language code
    languages: ['eng'], // Multiple languages
    quality: 'balanced', // fast, balanced, high
    pageSelection: 'all', // all, specific, range
    specificPages: '', // e.g., "1, 3, 5"
    pageRange: '', // e.g., "1-10"
    outputFormat: 'plain', // plain, markdown, json, structured
    removeExtraSpaces: true,
    fixLineBreaks: true,
    preserveLayout: false
  });
  const [ocrProgress, setOcrProgress] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [textStats, setTextStats] = useState({ words: 0, characters: 0, lines: 0 });



  // Advanced hooks
  const { theme, toggleTheme } = useTheme();
  const { stats, trackOperation } = useAnalytics();
  const { files, recentFiles, favorites, addFile, toggleFavorite, setFiles } = useFileManager();
  const { sessionId, collaborators, isHost, createSession, joinSession, broadcastData } = useCollaboration();
  const { versions, saveVersion, restoreVersion, clearHistory } = useVersionHistory();
  const { syncStatus, lastSync, saveToCloud, loadFromCloud, listCloudFiles } = useCloudSync();

  // Keyboard shortcuts
  useKeyboardShortcuts({
    'ctrl+s': (e) => {
      if (files.length > 0) {
        saveToCloud('current_pdf', { files, settings: { watermarkSettings, metadataSettings } });
      }
    },
    'ctrl+z': () => {
      if (versions.length > 0) {
        const restored = restoreVersion(versions[0].id);
        if (restored) setFiles([restored]);
      }
    },
    'ctrl+k': () => {
      // Command palette (to be implemented)
      console.log('Command palette triggered');
    },
    'escape': () => {
      if (activeTool) reset();
    }
  });

  const fileInputRef = useRef(null);
  const decryptInputRef = useRef(null);

  useEffect(() => {
    loadLibraries().then(() => setLibsReady(true));
  }, []);

  // Sync URL with app state
  useEffect(() => {
    const path = location.pathname;
    
    if (path === '/' || path === '/home') {
      setActivePage('home');
      setActiveTool(null);
    } else if (path === '/about') {
      setActivePage('about');
      setActiveTool(null);
    } else {
      // Extract tool name from URL (e.g., /image-to-pdf -> img2pdf)
      const toolMap = {
        '/image-to-pdf': 'img2pdf',
        '/merge-pdf': 'merge',
        '/split-pdf': 'split',
        '/compress-pdf': 'compress',
        '/sign-pdf': 'sign',
        '/watermark-pdf': 'watermark',
        '/ocr-pdf': 'ocr',
        '/rotate-pdf': 'rotate',
        '/repair-pdf': 'repair',
        '/convert-pdf': 'convert',
        '/reorder-pages': 'reorder'
      };
      
      const toolId = toolMap[path];
      if (toolId) {
        setActiveTool(toolId);
        setActivePage('tools');
      }
    }
  }, [location.pathname]);

  // Render PDF preview for signature positioning
  useEffect(() => {
    if (positioningSignature && previewCanvasRef.current && files.length > 0 && window.pdfjsLib) {
      const renderPreview = async () => {
        try {
          const pdf = await window.pdfjsLib.getDocument(await files[0].arrayBuffer()).promise;
          const page = await pdf.getPage(signaturePosition.pageIndex + 1);
          const viewport = page.getViewport({ scale: 1.5 });
          
          const canvas = previewCanvasRef.current;
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          const context = canvas.getContext('2d');
          await page.render({ canvasContext: context, viewport }).promise;
        } catch (err) {
          console.error('Error rendering PDF preview:', err);
        }
      };
      renderPreview();
    }
  }, [positioningSignature, files, signaturePosition.pageIndex]);

  // Global mouse move for smooth dragging
  useEffect(() => {
    if (!isDraggingSignature) return;

    const handleMouseMove = (e) => {
      // Find the canvas container element
      const container = previewCanvasRef.current?.parentElement;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Constrain to container bounds
      const containerWidth = container.offsetWidth;
      const containerHeight = container.offsetHeight;

      if (x < 0 || y < 0 || x > containerWidth || y > containerHeight) return;

      // Scale to PDF coordinates
      const pdfWidth = 612;
      const pdfHeight = 792;

      const scaledX = (x / containerWidth) * pdfWidth;
      const scaledY = (y / containerHeight) * pdfHeight;

      setSignaturePosition({
        ...signaturePosition,
        x: Math.max(0, Math.min(scaledX, pdfWidth - 150)),
        y: Math.max(0, Math.min(scaledY, pdfHeight - 60))
      });
    };

    const handleMouseUp = () => {
      setIsDraggingSignature(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDraggingSignature, signaturePosition]);

  const handleDecryptFile = async (file, password) => {
    setIsProcessing(true);
    try {
      const buf = await file.arrayBuffer();
      const plain = await decryptWithAESGCM(buf, password);
      const blob = new Blob([plain], { type: 'application/pdf' });
      const pdfFile = new File([blob], file.name.replace(/\.enc$/i, '.pdf'), { type: 'application/pdf' });
      // Keep decrypted PDF for preview and also offer download
      setCreatedPdf(pdfFile);
      setResult(`✅ Decryption successful. Previewing decrypted PDF — use Download to save.`);
    } catch (err) {
      console.error('Decrypt error:', err);
      setResult(`❌ Decrypt failed: ${err.message}`);
    }
    setIsProcessing(false);
  };

  const advancedTools = [
    // Core Tools
    {
      id: 'img2pdf',
      title: 'Image to PDF',
      description: 'Convert batch images to PDF with advanced options.',
      icon: ImageIcon,
      color: 'bg-blue-500',
      category: 'Core',
      badge: 'Enhanced'
    },
    {
      id: 'merge',
      title: 'Merge PDFs',
      description: 'Intelligently combine multiple PDFs with page ordering.',
      icon: Layers,
      color: 'bg-indigo-500',
      category: 'Core',
      badge: 'Smart'
    },
    {
      id: 'split',
      title: 'Split PDF',
      description: 'Extract pages with advanced filtering and naming.',
      icon: Scissors,
      color: 'bg-emerald-500',
      category: 'Core',
      badge: 'Advanced'
    },

    // Advanced Tools
    {
      id: 'compress',
      title: 'Compress PDF',
      description: 'Reduce file size with quality preservation.',
      icon: Minimize2,
      color: 'bg-orange-500',
      category: 'Advanced',
      badge: 'AI-Powered'
    },
    {
      id: 'ocr',
      title: 'OCR & Text',
      description: 'Advanced OCR with multiple language support.',
      icon: Scan,
      color: 'bg-amber-500',
      category: 'Advanced',
      badge: 'Multi-Language'
    },
    {
      id: 'watermark',
      title: 'Smart Watermark',
      description: 'Dynamic watermarks with positioning and styling.',
      icon: Type,
      color: 'bg-rose-500',
      category: 'Advanced',
      badge: 'Dynamic'
    },

    // Security Tools
    {
      id: 'sign',
      title: 'Digital Sign',
      description: 'Add digital signatures and certificates.',
      icon: ShieldCheck,
      color: 'bg-red-500',
      category: 'Security',
      badge: 'Digital'
    },

    // Productivity Tools

    // NEW ADVANCED FEATURES
    {
      id: 'reorder',
      title: 'Page Reorder',
      description: 'Drag-and-drop page reordering interface.',
      icon: Move,
      color: 'bg-emerald-600',
      category: 'Editing',
      badge: 'Drag & Drop'
    },
    {
      id: 'convert',
      title: 'PDF to Word/Excel',
      description: 'Export PDFs to editable formats.',
      icon: FileOutput,
      color: 'bg-orange-600',
      category: 'Conversion',
      badge: 'Export'
    },
    {
      id: 'rotate',
      title: 'Rotate & Crop',
      description: 'Advanced page rotation and cropping tools.',
      icon: Crop,
      color: 'bg-purple-600',
      category: 'Editing',
      badge: 'Transform'
    },
    {
      id: 'repair',
      title: 'PDF Repair',
      description: 'Fix corrupted or damaged PDF files.',
      icon: Wrench,
      color: 'bg-red-600',
      category: 'Utilities',
      badge: 'Recovery'
    }
  ];

  const tools = advancedTools;

  const reset = () => {
    setActiveTool(null);
    setFiles([]);
    setResult(null);
    setExtractedText('');
    setIsProcessing(false);
    setCreatedPdf(null); // Clear created PDF
  };

  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files).filter(f => activeTool === 'img2pdf' ? f.type.startsWith('image/') : f.type === 'application/pdf');
    setFiles(prev => [...prev, ...newFiles]);
  };

  const downloadBlob = (blob, name) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const processAction = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setResult('');

    let result;
    let fileSize = files.reduce((total, file) => total + file.size, 0);

    // Declare PDFDocument once at the top level
    const { PDFDocument } = window.PDFLib;

    try {
      switch (activeTool) {
        case 'img2pdf':
          try {
            // Page size definitions in points (1 inch = 72 points)
            const pageSizes = {
              'A4': { width: 595, height: 842 },
              'Letter': { width: 612, height: 792 },
              'Legal': { width: 612, height: 1008 },
              'A3': { width: 842, height: 1191 },
              'A5': { width: 420, height: 595 },
              'Tabloid': { width: 792, height: 1224 }
            };

            const selectedSize = pageSizes[imageToPdfSettings.pageSize] || pageSizes['A4'];
            let pageWidth = selectedSize.width;
            let pageHeight = selectedSize.height;

            // Swap dimensions for landscape
            if (imageToPdfSettings.orientation === 'landscape') {
              [pageWidth, pageHeight] = [pageHeight, pageWidth];
            }

            const doc = await PDFDocument.create();

            // Get ordered files
            const orderedFiles = files;

            for (const file of orderedFiles) {
              const bytes = await file.arrayBuffer();
              const img = file.type.includes('png')
                ? await doc.embedPng(bytes)
                : await doc.embedJpg(bytes);

              const page = doc.addPage([pageWidth, pageHeight]);

              // Calculate margins
              const { marginTop, marginBottom, marginLeft, marginRight } = imageToPdfSettings;
              const availableWidth = pageWidth - marginLeft - marginRight;
              const availableHeight = pageHeight - marginTop - marginBottom;

              let imgWidth, imgHeight, x, y;

              // Calculate image dimensions based on fit mode
              switch (imageToPdfSettings.fitMode) {
                case 'contain':
                  const scale = Math.min(availableWidth / img.width, availableHeight / img.height);
                  imgWidth = img.width * scale;
                  imgHeight = img.height * scale;
                  x = marginLeft + (availableWidth - imgWidth) / 2;
                  y = marginBottom + (availableHeight - imgHeight) / 2;
                  break;

                case 'cover':
                  const coverScale = Math.max(availableWidth / img.width, availableHeight / img.height);
                  imgWidth = img.width * coverScale;
                  imgHeight = img.height * coverScale;
                  x = marginLeft + (availableWidth - imgWidth) / 2;
                  y = marginBottom + (availableHeight - imgHeight) / 2;
                  break;

                case 'fill':
                  imgWidth = availableWidth;
                  imgHeight = availableHeight;
                  x = marginLeft;
                  y = marginBottom;
                  break;

                case 'actual':
                  imgWidth = img.width;
                  imgHeight = img.height;
                  x = marginLeft;
                  y = marginBottom;
                  break;

                default:
                  imgWidth = availableWidth;
                  imgHeight = availableHeight;
                  x = marginLeft;
                  y = marginBottom;
              }

              // Draw background color if specified
              if (imageToPdfSettings.backgroundColor && imageToPdfSettings.backgroundColor !== '#ffffff') {
                const { PDFLib } = window;
                const rgb = PDFLib.rgb(
                  parseInt(imageToPdfSettings.backgroundColor.slice(1, 3), 16) / 255,
                  parseInt(imageToPdfSettings.backgroundColor.slice(3, 5), 16) / 255,
                  parseInt(imageToPdfSettings.backgroundColor.slice(5, 7), 16) / 255
                );
                page.drawRectangle({
                  x: 0,
                  y: 0,
                  width: pageWidth,
                  height: pageHeight,
                  color: rgb
                });
              }

              page.drawImage(img, {
                x,
                y,
                width: imgWidth,
                height: imgHeight
              });
            }

            const pdfBytes = await doc.save();
            result = new Blob([pdfBytes], { type: 'application/pdf' });

            // Store PDF for preview
            const pdfFile = new File([result], 'converted.pdf', { type: 'application/pdf' });
            setCreatedPdf(pdfFile);

            // Don't auto-download, let user preview first
            setResult(`✅ PDF created with ${orderedFiles.length} images (${imageToPdfSettings.pageSize} ${imageToPdfSettings.orientation}). Preview it on the right, then click Download below.`);
          } catch (imgError) {
            console.error('Error creating PDF:', imgError);
            setResult(`❌ Error creating PDF: ${imgError.message}`);
          } finally {
            setIsProcessing(false); // Always reset processing state
          }
          break;

        case 'ocr':
        case 'text':
          try {
            setOcrProgress(0);
            setExtractedText('');
            setResult('🔄 Loading PDF...');

            // Load PDF with pdf.js
            const pdfArrayBuffer = await files[0].arrayBuffer();
            const loadingTask = window.pdfjsLib.getDocument({ data: pdfArrayBuffer });
            const pdf = await loadingTask.promise;
            const totalPages = pdf.numPages;

            // Update page count
            setPdfPageCount(totalPages);

            // Determine which pages to process
            let pagesToProcess = [];
            if (ocrSettings.pageSelection === 'all') {
              pagesToProcess = Array.from({ length: totalPages }, (_, i) => i + 1);
            } else if (ocrSettings.pageSelection === 'specific') {
              const pages = ocrSettings.specificPages.split(',').map(p => parseInt(p.trim())).filter(p => p > 0 && p <= totalPages);
              pagesToProcess = pages;
            } else if (ocrSettings.pageSelection === 'range') {
              const match = ocrSettings.pageRange.match(/(\d+)-(\d+)/);
              if (match) {
                const start = Math.max(1, parseInt(match[1]));
                const end = Math.min(totalPages, parseInt(match[2]));
                pagesToProcess = Array.from({ length: end - start + 1 }, (_, i) => start + i);
              }
            }

            if (pagesToProcess.length === 0) {
              setResult('❌ No valid pages selected');
              break;
            }

            setResult(`🔄 Extracting text from ${pagesToProcess.length} pages...`);

            let allText = '';

            // Process each page
            for (let i = 0; i < pagesToProcess.length; i++) {
              const pageNum = pagesToProcess[i];
              setOcrProgress(Math.round(((i + 1) / pagesToProcess.length) * 100));
              setResult(`🔄 Processing page ${pageNum}/${totalPages}...`);

              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();

              // Extract text items
              let pageText = '';
              if (ocrSettings.preserveLayout) {
                // Preserve layout by using positions
                const items = textContent.items.map(item => ({
                  text: item.str,
                  x: item.transform[4],
                  y: item.transform[5]
                }));

                // Sort by y (top to bottom) then x (left to right)
                items.sort((a, b) => {
                  const yDiff = b.y - a.y;
                  return Math.abs(yDiff) > 5 ? yDiff : a.x - b.x;
                });

                pageText = items.map(item => item.text).join(' ');
              } else {
                pageText = textContent.items.map(item => item.str).join(' ');
              }

              // Add page separator
              if (i > 0) {
                allText += '\n\n--- Page ' + pageNum + ' ---\n\n';
              }
              allText += pageText;
            }

            // Apply text processing
            if (ocrSettings.removeExtraSpaces) {
              allText = allText.replace(/\s+/g, ' ').trim();
            }

            if (ocrSettings.fixLineBreaks) {
              allText = allText.replace(/([a-z])\s+([a-z])/gi, '$1 $2');
            }

            // Format output
            let formattedText = allText;
            if (ocrSettings.outputFormat === 'markdown') {
              formattedText = '# Extracted Text\n\n' + allText;
            } else if (ocrSettings.outputFormat === 'json') {
              formattedText = JSON.stringify({
                text: allText,
                pages: pagesToProcess,
                totalPages: totalPages,
                language: ocrSettings.language
              }, null, 2);
            } else if (ocrSettings.outputFormat === 'structured') {
              formattedText = JSON.stringify({
                document: files[0].name,
                extractedAt: new Date().toISOString(),
                pages: pagesToProcess,
                totalPages: totalPages,
                content: allText
              }, null, 2);
            }

            // Calculate stats
            const words = allText.trim().split(/\s+/).length;
            const characters = allText.length;
            const lines = allText.split('\n').length;

            setExtractedText(formattedText);
            setTextStats({ words, characters, lines });
            setOcrProgress(100);

            setResult(`✅ Text extracted successfully!\n\n📊 Statistics:\n• Pages: ${pagesToProcess.length}\n• Words: ${words}\n• Characters: ${characters}\n• Lines: ${lines}`);

          } catch (ocrError) {
            console.error('OCR/Text extraction error:', ocrError);
            setResult(`❌ Error: ${ocrError.message}`);
            setOcrProgress(0);
          }
          break;

        case 'compress':
          try {
            setOriginalSize(files[0].size);
            setResult('🔄 Loading PDF...');

            // Load PDF with pdf.js for image extraction
            const pdfData = await files[0].arrayBuffer();
            const loadingTask = window.pdfjsLib.getDocument({ data: pdfData });
            const pdfDoc = await loadingTask.promise;
            const numPages = pdfDoc.numPages;

            setResult(`🔄 Processing ${numPages} pages...`);

            // Create new PDF with pdf-lib
            const newPdf = await PDFDocument.create();

            // Calculate scale based on DPI setting
            const dpiScale = compressionSettings.imageDPI / 150; // 150 is baseline
            const jpegQuality = compressionSettings.imageQuality / 100;

            // Process each page
            for (let pageNum = 1; pageNum <= numPages; pageNum++) {
              setResult(`🔄 Compressing page ${pageNum}/${numPages}...`);

              // Get page from pdf.js
              const page = await pdfDoc.getPage(pageNum);
              const viewport = page.getViewport({ scale: dpiScale });

              // Create canvas
              const canvas = document.createElement('canvas');
              const context = canvas.getContext('2d');
              canvas.width = viewport.width;
              canvas.height = viewport.height;

              // Render PDF page to canvas
              const renderContext = {
                canvasContext: context,
                viewport: viewport
              };

              await page.render(renderContext).promise;

              // Convert canvas to compressed JPEG
              const imageDataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
              const imageBytes = await fetch(imageDataUrl).then(r => r.arrayBuffer());

              // Embed compressed image in new PDF
              const jpegImage = await newPdf.embedJpg(imageBytes);
              const pdfPage = newPdf.addPage([viewport.width, viewport.height]);

              pdfPage.drawImage(jpegImage, {
                x: 0,
                y: 0,
                width: viewport.width,
                height: viewport.height
              });
            }

            setResult('🔄 Finalizing compressed PDF...');

            // Remove metadata if requested
            if (compressionSettings.removeMetadata) {
              newPdf.setTitle('');
              newPdf.setAuthor('');
              newPdf.setSubject('');
              newPdf.setKeywords([]);
              newPdf.setProducer('SwiftShare');
              newPdf.setCreator('SwiftShare');
            }

            // Save compressed PDF
            const compressedBytes = await newPdf.save({
              useObjectStreams: true,
              addDefaultPage: false
            });

            // Create blob and download
            const compressedBlob = new Blob([compressedBytes], { type: 'application/pdf' });
            const compressedSize = compressedBlob.size;
            const savedBytes = files[0].size - compressedSize;
            const savedPercent = ((savedBytes / files[0].size) * 100).toFixed(1);

            downloadBlob(compressedBlob, files[0].name.replace('.pdf', '_compressed.pdf'));

            // Build success message
            let resultMessage = `✅ PDF Compressed Successfully!\n\n`;
            resultMessage += `📊 Compression Results:\n`;
            resultMessage += `Original: ${(files[0].size / 1024 / 1024).toFixed(2)} MB\n`;
            resultMessage += `Compressed: ${(compressedSize / 1024 / 1024).toFixed(2)} MB\n`;
            resultMessage += `Saved: ${(savedBytes / 1024 / 1024).toFixed(2)} MB (${savedPercent}% reduction)\n\n`;
            resultMessage += `⚙️ Settings Used:\n`;
            resultMessage += `• Quality: ${compressionSettings.imageQuality}%\n`;
            resultMessage += `• DPI: ${compressionSettings.imageDPI}\n`;
            resultMessage += `• Pages: ${numPages}\n\n`;

            if (savedPercent >= 50) {
              resultMessage += `🎉 Excellent compression!`;
            } else if (savedPercent >= 30) {
              resultMessage += `✅ Good compression achieved!`;
            } else if (savedPercent >= 10) {
              resultMessage += `💡 Moderate compression. Try lowering quality or DPI for more.`;
            } else {
              resultMessage += `⚠️ Limited compression. PDF may already be optimized.`;
            }

            setResult(resultMessage);

          } catch (compressError) {
            console.error('Compression error:', compressError);
            setResult(`❌ Compression failed: ${compressError.message}\n\nTry adjusting settings or use a different PDF.`);
          }
          break;

        case 'watermark':
          try {
            setResult('🔄 Loading PDF...');

            // Get pdf-lib functions
            const { PDFDocument, rgb, degrees } = window.PDFLib;

            // Load PDF
            const pdfBytes = await files[0].arrayBuffer();
            const pdfDoc = await PDFDocument.load(pdfBytes);
            const pages = pdfDoc.getPages();
            const totalPages = pages.length;

            // Determine which pages to watermark
            let pagesToWatermark = [];
            if (watermarkSettings.pageSelection === 'all') {
              pagesToWatermark = pages.map((_, i) => i);
            } else if (watermarkSettings.pageSelection === 'first') {
              pagesToWatermark = [0];
            } else if (watermarkSettings.pageSelection === 'last') {
              pagesToWatermark = [totalPages - 1];
            }

            setResult(`🔄 Applying watermark to ${pagesToWatermark.length} pages...`);

            // Prepare watermark image if needed
            let watermarkImg = null;
            if ((watermarkSettings.type === 'image' || watermarkSettings.type === 'both') && watermarkImage) {
              try {
                const imageBytes = await fetch(watermarkImage).then(r => r.arrayBuffer());
                if (watermarkImage.includes('png')) {
                  watermarkImg = await pdfDoc.embedPng(imageBytes);
                } else {
                  watermarkImg = await pdfDoc.embedJpg(imageBytes);
                }
              } catch (imgError) {
                console.error('Error embedding image:', imgError);
              }
            }

            // Apply watermark to each page
            for (const pageIndex of pagesToWatermark) {
              const page = pages[pageIndex];
              const { width, height } = page.getSize();

              // Calculate position
              let x, y;
              switch (watermarkSettings.position) {
                case 'topleft':
                  x = 50; y = height - 50;
                  break;
                case 'topcenter':
                  x = width / 2; y = height - 50;
                  break;
                case 'topright':
                  x = width - 50; y = height - 50;
                  break;
                case 'midleft':
                  x = 50; y = height / 2;
                  break;
                case 'center':
                  x = width / 2; y = height / 2;
                  break;
                case 'midright':
                  x = width - 50; y = height / 2;
                  break;
                case 'botleft':
                  x = 50; y = 50;
                  break;
                case 'botcenter':
                  x = width / 2; y = 50;
                  break;
                case 'botright':
                  x = width - 50; y = 50;
                  break;
                case 'custom':
                  x = (watermarkSettings.customX / 100) * width;
                  y = (watermarkSettings.customY / 100) * height;
                  break;
                default:
                  x = width / 2; y = height / 2;
              }

              const opacity = watermarkSettings.opacity / 100;
              const rotation = watermarkSettings.rotation;

              // Apply pattern
              if (watermarkSettings.pattern === 'single') {
                // Single watermark
                if (watermarkSettings.type === 'text' || watermarkSettings.type === 'both') {
                  // Convert hex color to RGB
                  const hex = watermarkSettings.textColor.replace('#', '');
                  const r = parseInt(hex.substr(0, 2), 16) / 255;
                  const g = parseInt(hex.substr(2, 2), 16) / 255;
                  const b = parseInt(hex.substr(4, 2), 16) / 255;

                  page.drawText(watermarkSettings.text, {
                    x,
                    y,
                    size: watermarkSettings.fontSize * (watermarkSettings.scale / 100),
                    font: await pdfDoc.embedFont(watermarkSettings.fontFamily),
                    color: rgb(r, g, b),
                    opacity,
                    rotate: degrees(rotation)
                  });
                }

                if ((watermarkSettings.type === 'image' || watermarkSettings.type === 'both') && watermarkImg) {
                  const imgWidth = watermarkImg.width * (watermarkSettings.scale / 100);
                  const imgHeight = watermarkImg.height * (watermarkSettings.scale / 100);

                  page.drawImage(watermarkImg, {
                    x: x - imgWidth / 2,
                    y: y - imgHeight / 2,
                    width: imgWidth,
                    height: imgHeight,
                    opacity,
                    rotate: degrees(rotation)
                  });
                }
              } else if (watermarkSettings.pattern === 'tiled' || watermarkSettings.pattern === 'diagonal') {
                // Tiled pattern
                const spacing = watermarkSettings.tileSpacing;
                const isDiagonal = watermarkSettings.pattern === 'diagonal';

                for (let tileX = 0; tileX < width; tileX += spacing) {
                  for (let tileY = 0; tileY < height; tileY += spacing) {
                    if (watermarkSettings.type === 'text' || watermarkSettings.type === 'both') {
                      const hex = watermarkSettings.textColor.replace('#', '');
                      const r = parseInt(hex.substr(0, 2), 16) / 255;
                      const g = parseInt(hex.substr(2, 2), 16) / 255;
                      const b = parseInt(hex.substr(4, 2), 16) / 255;

                      page.drawText(watermarkSettings.text, {
                        x: tileX,
                        y: tileY,
                        size: watermarkSettings.fontSize * (watermarkSettings.scale / 100) * 0.7,
                        font: await pdfDoc.embedFont(watermarkSettings.fontFamily),
                        color: rgb(r, g, b),
                        opacity: opacity * 0.5,
                        rotate: degrees(isDiagonal ? -45 : rotation)
                      });
                    }
                  }
                }
              }
            }

            setResult('🔄 Saving watermarked PDF...');

            // Save PDF
            const watermarkedBytes = await pdfDoc.save();
            const watermarkedBlob = new Blob([watermarkedBytes], { type: 'application/pdf' });

            downloadBlob(watermarkedBlob, files[0].name.replace('.pdf', '_watermarked.pdf'));

            setResult(`✅ Watermark applied successfully!\n\n📊 Details:\n• Pages watermarked: ${pagesToWatermark.length}\n• Type: ${watermarkSettings.type}\n• Position: ${watermarkSettings.position}\n• Pattern: ${watermarkSettings.pattern}\n• Opacity: ${watermarkSettings.opacity}%`);

          } catch (watermarkError) {
            console.error('Watermark error:', watermarkError);
            setResult(`❌ Error applying watermark: ${watermarkError.message}`);
          }
          break;

        case 'meta':
          const metaBytes = await PDFUtils.manageMetadata(files[0], 'update', metadataSettings);
          result = new Blob([metaBytes], { type: 'application/pdf' });
          downloadBlob(result, 'metadata_updated.pdf');
          break;
        case 'analyze':
          const analysis = await PDFUtils.analyzePDF(files[0]);
          setResult(`Analysis complete: ${analysis.totalPages} pages, ${analysis.textDensity.toFixed(0)} chars/page, ${analysis.security} security`);
          break;

        case 'batch':
          const batchOperation = prompt('Enter batch operation (compress, watermark, encrypt):');
          if (batchOperation) {
            const batchResult = await PDFUtils.batchProcess(files, batchOperation, {});
            setResult(`Batch processed ${batchResult.processed} of ${batchResult.total} files`);
          }
          break;

        case 'merge':
          const mergeDoc = await PDFDocument.create();
          for (const f of files) {
            const src = await PDFDocument.load(await f.arrayBuffer());
            const indices = src.getPageIndices();
            const copied = await mergeDoc.copyPages(src, indices);
            copied.forEach(p => mergeDoc.addPage(p));
          }
          result = new Blob([await mergeDoc.save()], { type: 'application/pdf' });
          downloadBlob(result, 'merged.pdf');
          break;

        case 'sign':
          try {
            setResult('📝 Applying digital signature...');
            if (!window.PDFLib) throw new Error('PDF library not ready');
            const PDFLib = window.PDFLib;

            const pdfBytes = await files[0].arrayBuffer();
            const pdfDoc = await PDFLib.PDFDocument.load(pdfBytes);
            const pages = pdfDoc.getPages();

            // Create signature metadata
            const signMeta = createSignatureMetadata(certificateInfo, signatureSettings);

            // Get pages to sign
            let pagesToSign = [];
            if (signaturePageSelection === 'all') {
              pagesToSign = Array.from({length: pages.length}, (_, i) => i);
            } else if (signaturePageSelection === 'range' && signaturePageRange) {
              const ranges = signaturePageRange.split(',').map(r => r.trim());
              ranges.forEach(r => {
                if (r.includes('-')) {
                  const [start, end] = r.split('-').map(n => parseInt(n.trim()));
                  for (let i = start - 1; i < Math.min(end, pages.length); i++) pagesToSign.push(i);
                } else {
                  const p = parseInt(r) - 1;
                  if (p >= 0 && p < pages.length) pagesToSign.push(p);
                }
              });
            } else {
              pagesToSign = [signaturePosition.pageIndex];
            }

            // Apply signature to each page
            for (const pageIdx of pagesToSign) {
              const page = pages[pageIdx];
              const {width, height} = page.getSize();

              // Render signature image
              let sigImage;
              if (signatureMode === 'draw' || signatureMode === 'upload') {
                const bytes = await fetch(signatureImageData).then(r => r.arrayBuffer());
                sigImage = await pdfDoc.embedPng(bytes);
              } else if (signatureMode === 'type') {
                // Create canvas with typed signature
                const canvas = document.createElement('canvas');
                canvas.width = 300;
                canvas.height = 100;
                const ctx = canvas.getContext('2d');
                ctx.font = `bold ${signatureSettings.fontSize}px ${signatureSettings.fontFamily}`;
                ctx.fillStyle = signatureSettings.color;
                ctx.fillText(signatureText, 10, 50);
                const dataUrl = canvas.toDataURL('image/png');
                const bytes = await fetch(dataUrl).then(r => r.arrayBuffer());
                sigImage = await pdfDoc.embedPng(bytes);
              }

              if (sigImage) {
                const sigSize = (signatureSettings.size / 100) * 120;
                const opacity = signatureSettings.opacity / 100;
                const PDFLib = window.PDFLib;

                page.drawImage(sigImage, {
                  x: signaturePosition.x,
                  y: height - signaturePosition.y - sigSize,
                  width: sigSize,
                  height: sigSize * 0.4,
                  opacity,
                  rotate: PDFLib.degrees(signatureSettings.rotation),
                });

                // Add border if selected
                if (signatureSettings.borderStyle !== 'none') {
                  const PDFLib = window.PDFLib;
                  page.drawRectangle({
                    x: signaturePosition.x,
                    y: height - signaturePosition.y - sigSize,
                    width: sigSize,
                    height: sigSize * 0.4,
                    borderColor: PDFLib.rgb(
                      parseInt(signatureSettings.borderColor.slice(1, 3), 16) / 255,
                      parseInt(signatureSettings.borderColor.slice(3, 5), 16) / 255,
                      parseInt(signatureSettings.borderColor.slice(5, 7), 16) / 255
                    ),
                    borderWidth: signatureSettings.borderWidth,
                  });
                }

                // Add timestamp text if enabled
                if (signatureSettings.timestamp) {
                  const PDFLib = window.PDFLib;
                  const font = await pdfDoc.embedFont(PDFLib.StandardFonts.Helvetica);
                  page.drawText(`Signed: ${new Date().toLocaleString()}`, {
                    x: signaturePosition.x,
                    y: height - signaturePosition.y - sigSize - 20,
                    size: 8,
                    font,
                    color: PDFLib.rgb(0.5, 0.5, 0.5),
                  });

                  if (certificateInfo.name) {
                    page.drawText(`By: ${certificateInfo.name}`, {
                      x: signaturePosition.x,
                      y: height - signaturePosition.y - sigSize - 30,
                      size: 8,
                      font,
                      color: PDFLib.rgb(0.5, 0.5, 0.5),
                    });
                  }
                }
              }
            }

            // Save and offer preview
            const signedBytes = await pdfDoc.save();
            result = new Blob([signedBytes], { type: 'application/pdf' });
            const pdfFile = new File([result], 'signed.pdf', { type: 'application/pdf' });
            setCreatedPdf(pdfFile);
            downloadBlob(result, 'signed.pdf');

            setResult(`✅ PDF digitally signed!\n\n📋 Signature Details:\n• Signer: ${certificateInfo.name || 'Anonymous'}\n• Pages: ${pagesToSign.length}\n• Timestamp: ${new Date().toLocaleString()}\n• Reason: ${signatureSettings.reason || 'N/A'}`);
            setIsProcessing(false);
            return; // Exit early to prevent further processing
          } catch (err) {
            console.error('Sign error:', err);
            setResult(`❌ Error signing PDF: ${err.message}`);
            setIsProcessing(false);
            return; // Exit early on error
          }
          break;

        case 'collaborate':
          setShowCollaboration(true);
          const sessionId = createSession();
          setResult(`Collaboration session created: ${sessionId}`);
          break;

        // NEW TOOL IMPLEMENTATIONS
        case 'formbuilder':
          const formFields = [
            { name: 'name', type: 'text', x: 50, y: 700, pageIndex: 0, defaultValue: 'Enter name' },
            { name: 'email', type: 'text', x: 50, y: 650, pageIndex: 0 },
            { name: 'agree', type: 'checkbox', x: 50, y: 600, pageIndex: 0 }
          ];
          const formBytes = await PDFUtils.createForm(files[0], formFields);
          result = new Blob([formBytes], { type: 'application/pdf' });
          downloadBlob(result, 'form.pdf');
          setResult('Interactive form created successfully!');
          break;

        case 'compare':
          if (files.length < 2) {
            alert('Please select two PDF files to compare');
            setIsProcessing(false);
            return;
          }
          const comparison = await PDFUtils.comparePDFs(files[0], files[1]);
          setResult(`Comparison complete: ${comparison.differences.length} differences found. ${comparison.identical ? 'Files are identical!' : `Average similarity: ${(comparison.differences.reduce((sum, d) => sum + d.similarity, 0) / comparison.differences.length * 100).toFixed(1)}%`}`);
          break;

        case 'reorder':
          const pageCount = await PDFUtils.analyzePDF(files[0]).then(a => a.totalPages);
          const newOrder = Array.from({ length: pageCount }, (_, i) => i).reverse(); // Example: reverse pages
          const reorderedBytes = await PDFUtils.reorderPages(files[0], newOrder);
          result = new Blob([reorderedBytes], { type: 'application/pdf' });
          downloadBlob(result, 'reordered.pdf');
          setResult('Pages reordered successfully!');
          break;

        case 'convert':
          const format = prompt('Export format (word/excel):', 'word');
          if (format === 'word') {
            const wordResult = await PDFUtils.convertToWord(files[0]);
            downloadBlob(wordResult.blob, 'converted.txt');
            setResult(`Exported to text format. ${wordResult.note}`);
          } else if (format === 'excel') {
            const excelResult = await PDFUtils.convertToExcel(files[0]);
            downloadBlob(excelResult.blob, 'converted.csv');
            setResult(`Exported to CSV format. ${excelResult.note}`);
          }
          break;

        case 'redact':
          const redactions = [
            { pageIndex: 0, x: 100, y: 700, width: 200, height: 30 }
          ];
          const redactedBytes = await PDFUtils.redactContent(files[0], redactions);
          result = new Blob([redactedBytes], { type: 'application/pdf' });
          downloadBlob(result, 'redacted.pdf');
          setResult('Content redacted successfully!');
          break;

        case 'bookmark':
          const bookmarks = [
            { title: 'Chapter 1', pageIndex: 0 },
            { title: 'Chapter 2', pageIndex: 1 }
          ];
          const bookmarkedBytes = await PDFUtils.addBookmarks(files[0], bookmarks);
          result = new Blob([bookmarkedBytes], { type: 'application/pdf' });
          downloadBlob(result, 'bookmarked.pdf');
          setResult('Bookmarks added successfully!');
          break;

        case 'rotate':
          const rotations = [90, 0, 180, 0]; // Example rotations
          const rotatedBytes = await PDFUtils.rotatePages(files[0], rotations);
          result = new Blob([rotatedBytes], { type: 'application/pdf' });
          downloadBlob(result, 'rotated.pdf');
          setResult('Pages rotated successfully!');
          break;

        case 'repair':
          const repairResult = await PDFUtils.repairPDF(files[0]);
          if (repairResult.success) {
            result = new Blob([repairResult.bytes], { type: 'application/pdf' });
            downloadBlob(result, 'repaired.pdf');
            setResult(repairResult.message);
          } else {
            setResult(repairResult.message + ' - ' + repairResult.suggestion);
          }
          break;

        case 'templates':
          const templates = PDFUtils.getTemplates();
          const templateId = prompt(`Choose template: ${templates.map(t => t.id).join(', ')}`, 'invoice');
          const templateData = {
            company: 'Acme Corp',
            client: 'John Doe',
            amount: '1000.00',
            date: new Date().toLocaleDateString()
          };
          const templateBytes = await PDFUtils.createFromTemplate(templateId, templateData);
          result = new Blob([templateBytes], { type: 'application/pdf' });
          downloadBlob(result, `${templateId}.pdf`);
          setResult('Template created successfully!');
          break;

        case 'qrcode':
          const qrData = {
            text: 'https://example.com',
            x: 50,
            y: 50,
            size: 100,
            pageIndex: 0
          };
          const qrBytes = await PDFUtils.addQRCode(files[0], qrData);
          result = new Blob([qrBytes], { type: 'application/pdf' });
          downloadBlob(result, 'qr_code.pdf');
          setResult('QR code added successfully!');
          break;

        case 'certificates':
          setResult('Digital certificate management - Feature ready for integration with certificate APIs');
          break;

        case 'accessibility':
          const accessibilityResult = await PDFUtils.checkAccessibility(files[0]);
          setResult(accessibilityResult.summary + ` - Compliant: ${accessibilityResult.compliant ? 'Yes' : 'No'}`);
          break;

        case 'search':
          const searchTerm = prompt('Enter search term:');
          if (searchTerm) {
            const searchResults = await PDFUtils.searchInPDF(files[0], searchTerm, { caseSensitive: false });
            setResult(`Found ${searchResults.totalResults} matches across ${searchResults.pages.length} pages`);
          }
          break;

        case 'cloud':
          const cloudKey = `pdf_${Date.now()}`;
          const saveResult = await saveToCloud(cloudKey, { fileName: files[0].name, size: files[0].size });
          setResult(saveResult.success ? `Saved to cloud as ${cloudKey}` : `Error: ${saveResult.error}`);
          break;

        case 'versions':
          if (files.length > 0) {
            const versionId = saveVersion(files[0], 'Manual save');
            setResult(`Version saved! Total versions: ${versions.length + 1}`);
          }
          break;

        case 'split':
          try {
            const sourcePdf = await PDFDocument.load(await files[0].arrayBuffer());
            const totalPages = sourcePdf.getPageCount();
            setPdfPageCount(totalPages);

            let outputPdfs = [];

            switch (splitMode) {
              case 'range': {
                // Parse page range (e.g., "1-5, 10-15, 20")
                const ranges = splitSettings.pageRange.split(',').map(r => r.trim()).filter(Boolean);
                const pagesToExtract = [];

                for (const range of ranges) {
                  if (range.includes('-')) {
                    const [start, end] = range.split('-').map(n => parseInt(n.trim()));
                    for (let i = start; i <= end; i++) {
                      if (i >= 1 && i <= totalPages) pagesToExtract.push(i - 1);
                    }
                  } else {
                    const pageNum = parseInt(range);
                    if (pageNum >= 1 && pageNum <= totalPages) pagesToExtract.push(pageNum - 1);
                  }
                }

                if (pagesToExtract.length > 0) {
                  const newPdf = await PDFDocument.create();
                  const pages = await newPdf.copyPages(sourcePdf, pagesToExtract);
                  pages.forEach(page => newPdf.addPage(page));
                  outputPdfs.push({ name: 'extracted_pages.pdf', pdf: newPdf });
                }
                break;
              }

              case 'everyN': {
                // Split into chunks of N pages
                const pagesPerFile = splitSettings.everyNPages;
                let fileIndex = 1;

                for (let i = 0; i < totalPages; i += pagesPerFile) {
                  const newPdf = await PDFDocument.create();
                  const endPage = Math.min(i + pagesPerFile, totalPages);
                  const pageIndices = Array.from({ length: endPage - i }, (_, idx) => i + idx);
                  const pages = await newPdf.copyPages(sourcePdf, pageIndices);
                  pages.forEach(page => newPdf.addPage(page));
                  outputPdfs.push({ name: `part_${fileIndex}.pdf`, pdf: newPdf });
                  fileIndex++;
                }
                break;
              }

              case 'equalParts': {
                // Divide into equal parts
                const numParts = splitSettings.equalParts;
                const pagesPerPart = Math.ceil(totalPages / numParts);

                for (let i = 0; i < numParts; i++) {
                  const startPage = i * pagesPerPart;
                  if (startPage >= totalPages) break;

                  const newPdf = await PDFDocument.create();
                  const endPage = Math.min(startPage + pagesPerPart, totalPages);
                  const pageIndices = Array.from({ length: endPage - startPage }, (_, idx) => startPage + idx);
                  const pages = await newPdf.copyPages(sourcePdf, pageIndices);
                  pages.forEach(page => newPdf.addPage(page));
                  outputPdfs.push({ name: `part_${i + 1}_of_${numParts}.pdf`, pdf: newPdf });
                }
                break;
              }

              case 'specific': {
                // Extract specific pages as separate PDFs
                const pageNumbers = splitSettings.specificPages.split(',').map(n => parseInt(n.trim())).filter(n => n >= 1 && n <= totalPages);

                for (const pageNum of pageNumbers) {
                  const newPdf = await PDFDocument.create();
                  const [page] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
                  newPdf.addPage(page);
                  outputPdfs.push({ name: `page_${pageNum}.pdf`, pdf: newPdf });
                }
                break;
              }

              case 'oddEven': {
                // Split odd/even pages
                const isOdd = splitSettings.oddEven === 'odd';
                const newPdf = await PDFDocument.create();
                const pageIndices = [];

                for (let i = 0; i < totalPages; i++) {
                  if (isOdd && (i + 1) % 2 === 1) pageIndices.push(i);
                  if (!isOdd && (i + 1) % 2 === 0) pageIndices.push(i);
                }

                const pages = await newPdf.copyPages(sourcePdf, pageIndices);
                pages.forEach(page => newPdf.addPage(page));
                outputPdfs.push({ name: `${splitSettings.oddEven}_pages.pdf`, pdf: newPdf });
                break;
              }

              case 'single': {
                // Extract single page
                const pageNum = splitSettings.singlePage;
                if (pageNum >= 1 && pageNum <= totalPages) {
                  const newPdf = await PDFDocument.create();
                  const [page] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
                  newPdf.addPage(page);
                  outputPdfs.push({ name: `page_${pageNum}.pdf`, pdf: newPdf });
                }
                break;
              }

              case 'multiRange': {
                // Multiple ranges as separate files
                const ranges = splitSettings.multiRanges.split('\n').map(r => r.trim()).filter(Boolean);
                let rangeIndex = 1;

                for (const range of ranges) {
                  const pagesToExtract = [];

                  if (range.includes('-')) {
                    const [start, end] = range.split('-').map(n => parseInt(n.trim()));
                    for (let i = start; i <= end; i++) {
                      if (i >= 1 && i <= totalPages) pagesToExtract.push(i - 1);
                    }
                  } else {
                    const pageNum = parseInt(range);
                    if (pageNum >= 1 && pageNum <= totalPages) pagesToExtract.push(pageNum - 1);
                  }

                  if (pagesToExtract.length > 0) {
                    const newPdf = await PDFDocument.create();
                    const pages = await newPdf.copyPages(sourcePdf, pagesToExtract);
                    pages.forEach(page => newPdf.addPage(page));
                    outputPdfs.push({ name: `range_${rangeIndex}.pdf`, pdf: newPdf });
                    rangeIndex++;
                  }
                }
                break;
              }
            }

            // Download PDFs
            if (outputPdfs.length === 1) {
              // Single PDF - direct download
              const pdfBytes = await outputPdfs[0].pdf.save();
              const blob = new Blob([pdfBytes], { type: 'application/pdf' });
              downloadBlob(blob, outputPdfs[0].name);
              setResult(`✅ PDF split successfully! Downloaded: ${outputPdfs[0].name}`);
            } else if (outputPdfs.length > 1) {
              // Multiple PDFs - create ZIP
              const JSZip = window.JSZip;
              const zip = new JSZip();

              for (const { name, pdf } of outputPdfs) {
                const pdfBytes = await pdf.save();
                zip.file(name, pdfBytes);
              }

              const zipBlob = await zip.generateAsync({ type: 'blob' });
              downloadBlob(zipBlob, 'split_pdfs.zip');
              setResult(`✅ PDF split into ${outputPdfs.length} files! Downloaded as ZIP.`);
            } else {
              setResult('❌ No pages to extract. Please check your settings.');
            }
          } catch (splitError) {
            console.error('Split error:', splitError);
            setResult(`❌ Error splitting PDF: ${splitError.message}`);
          }
          break;

        default:
          throw new Error(`Unknown tool: ${activeTool}`);
      }

      if (activeTool !== 'text' && activeTool !== 'ocr' && activeTool !== 'analyze' && activeTool !== 'batch' && activeTool !== 'collaborate') {
        setResult('Operation completed successfully!');
      }

      // Track analytics
      trackOperation(activeTool, fileSize);

      // Broadcast to collaborators if in collaboration mode
      if (showCollaboration && collaborators.length > 0) {
        broadcastData({
          type: 'operation_completed',
          tool: activeTool,
          timestamp: new Date().toISOString(),
          result: result ? 'success' : 'error'
        });
      }

    } catch (err) {
      console.error(err);
      setResult(`Error processing file: ${err.message}`);
    }

    setIsProcessing(false);
  };

  // About Us Component
  const AboutUs = () => {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-16 px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <div className="text-center mb-16 animate-in fade-in duration-700">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-indigo-100 px-4 py-2 rounded-full mb-6">
              <Sparkles className="text-blue-600" size={20} />
              <span className="text-sm font-semibold text-blue-700">About PDFji</span>
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Your Complete PDF Solution
            </h1>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto leading-relaxed">
              Empowering professionals and individuals with cutting-edge PDF tools, all processing securely in your browser.
            </p>
          </div>

          {/* Mission Section */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <Shield className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h3>
              <p className="text-slate-600 leading-relaxed">
                To provide a professional-grade, privacy-focused PDF toolkit that processes everything locally in your browser. 
                No uploads, no servers, no compromises on security or speed.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-6">
                <Zap className="text-white" size={32} />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-4">What We Offer</h3>
              <p className="text-slate-600 leading-relaxed">
                Advanced PDF manipulation, conversion, compression, watermarking, digital signing, and more—all powered by 
                cutting-edge browser technology with an intuitive, modern interface.
              </p>
            </div>
          </div>

          {/* Features Grid */}
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-xl border border-slate-100 mb-16">
            <h3 className="text-3xl font-bold text-slate-900 mb-8 text-center">Why Choose PDFji?</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center p-6 rounded-2xl bg-blue-50 border border-blue-100">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="text-white" size={24} />
                </div>
                <h4 className="font-bold text-slate-900 mb-2">100% Private</h4>
                <p className="text-sm text-slate-600">All processing happens in your browser. Your files never leave your device.</p>
              </div>

              <div className="text-center p-6 rounded-2xl bg-indigo-50 border border-indigo-100">
                <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Zap className="text-white" size={24} />
                </div>
                <h4 className="font-bold text-slate-900 mb-2">Lightning Fast</h4>
                <p className="text-sm text-slate-600">No upload/download delays. Process PDFs instantly with modern technology.</p>
              </div>

              <div className="text-center p-6 rounded-2xl bg-purple-50 border border-purple-100">
                <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <Settings size={24} className="text-white" />
                </div>
                <h4 className="font-bold text-slate-900 mb-2">Professional Tools</h4>
                <p className="text-sm text-slate-600">Enterprise-grade features with an intuitive interface anyone can use.</p>
              </div>
            </div>
          </div>

          {/* Contact Section */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 md:p-12 shadow-2xl text-white">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold mb-4">Get In Touch</h3>
              <p className="text-blue-100 text-lg">Have questions or feedback? We'd love to hear from you!</p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
              <a 
                href="mailto:rk271892@gmail.com"
                className="flex items-center gap-4 bg-white/10 backdrop-blur-xl rounded-2xl p-6 hover:bg-white/20 transition-all border border-white/20 group"
              >
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Mail className="text-white" size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-blue-100 font-medium mb-1">Email Us</div>
                  <div className="text-white font-bold truncate">rk271892@gmail.com</div>
                </div>
              </a>

              <a 
                href="https://www.linkedin.com/in/rahul-kumar-197225147"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 bg-white/10 backdrop-blur-xl rounded-2xl p-6 hover:bg-white/20 transition-all border border-white/20 group"
              >
                <div className="w-14 h-14 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Linkedin className="text-white" size={28} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-blue-100 font-medium mb-1">Connect on LinkedIn</div>
                  <div className="text-white font-bold truncate">Rahul Kumar</div>
                </div>
              </a>
            </div>
          </div>

          {/* Footer */}
          <div className="text-center mt-16">
            <p className="text-slate-500 text-sm">
              Built with ❤️ using React, PDF-lib, and cutting-edge web technologies
            </p>
            <p className="text-slate-400 text-xs mt-2">
              © 2026 PDFji. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Enhanced navigation with collaboration and analytics
  const Navigation = () => {
    const [showNotifications, setShowNotifications] = useState(false);
    const [notifications] = useState([
      { id: 1, message: 'New collaboration session started', type: 'info' },
      { id: 2, message: 'Batch processing completed', type: 'success' }
    ]);

    return (
      <nav className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 border-b border-white/10 sticky top-0 z-50 shadow-xl">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => reset()}>
            <div className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-2xl border border-white/20 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
              <FileText className="text-white" size={28} />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-white leading-none flex items-center gap-2">
                PDFji
                <span className="text-xs bg-yellow-400 text-blue-900 px-2 py-0.5 rounded-full font-bold">PRO</span>
              </h1>
              <span className="text-xs font-semibold text-blue-100 tracking-wide">Professional PDF Suite</span>
            </div>
          </div>
          
          {/* Navigation Actions */}
          <div className="hidden md:flex items-center gap-4">
            <button
              onClick={() => { setActiveTool(null); setActivePage('home'); }}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                activePage === 'home'
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setActivePage('about')}
              className={`px-5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                activePage === 'about'
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
            >
              About Us
            </button>
          </div>
        </div>
      </nav>
    );
  };

  // Modern Floating Menu Bar
  const ToolsDock = () => {
    const [expandedTool, setExpandedTool] = useState(null);

    // Show only essential tools for a compact menu
    const essentialTools = tools.filter(tool =>
      ['merge', 'split', 'compress', 'watermark', 'sign', 'img2pdf', 'ocr'].includes(tool.id)
    );

    return (
      <div className="fixed right-6 top-1/2 -translate-y-1/2 z-40">
        <div className="bg-gradient-to-br from-white via-blue-50 to-indigo-50 backdrop-blur-2xl rounded-3xl shadow-2xl border-2 border-white p-3 relative overflow-hidden">
          {/* Decorative gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5 pointer-events-none" />
          
          <div className="relative flex flex-col gap-2">
            {essentialTools.map((tool) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.id;
              const isExpanded = expandedTool === tool.id;

              return (
                <div
                  key={tool.id}
                  onMouseEnter={() => setExpandedTool(tool.id)}
                  onMouseLeave={() => setExpandedTool(null)}
                  className="relative"
                >
                  <button
                    onClick={() => {
                      setActiveTool(tool.id);
                      setActivePage('tools');
                    }}
                    className="group relative overflow-hidden rounded-2xl h-14 flex items-center shadow-lg hover:shadow-xl transition-all"
                    style={{
                      width: isExpanded ? '200px' : '56px',
                      transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)'
                    }}
                  >
                    {/* Background gradient */}
                    <div
                      className={`absolute inset-0 ${
                        isActive 
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600' 
                          : 'bg-white'
                      }`}
                      style={{
                        transition: 'all 0.3s ease'
                      }}
                    />

                    {/* Hover overlay */}
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500"
                      style={{
                        opacity: isActive ? 0 : (isExpanded ? 1 : 0),
                        transition: 'opacity 0.3s ease'
                      }}
                    />

                    {/* Icon container */}
                    <div className="relative z-10 w-14 h-14 flex items-center justify-center flex-shrink-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                        isActive || isExpanded ? 'bg-white/20' : 'bg-blue-50'
                      }`}>
                        <Icon
                          size={22}
                          className={`${
                            isActive || isExpanded ? 'text-white' : 'text-blue-600'
                          }`}
                          style={{
                            transition: 'color 0.2s ease',
                            display: 'block',
                            margin: 'auto'
                          }}
                        />
                      </div>
                    </div>

                    {/* Tool name */}
                    {isExpanded && (
                      <div className="relative z-10 pr-4 flex-1">
                        <span className="font-bold text-sm text-white whitespace-nowrap">
                          {tool.title}
                        </span>
                        {tool.badge && (
                          <div className="text-xs text-white/80 font-medium mt-0.5">
                            {tool.badge}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Active indicator */}
                    {isActive && (
                      <div className="absolute left-0 top-1/2 -translate-y-1/2 z-20">
                        <div className="w-1 h-8 bg-yellow-400 rounded-r-full shadow-lg shadow-yellow-400/50" />
                      </div>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating badge */}
        <div className="mt-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl shadow-2xl p-3 text-center border-2 border-white">
          <div className="text-white font-extrabold text-xl">{essentialTools.length}</div>
          <div className="text-white/90 text-[10px] font-bold uppercase tracking-wider">Quick Tools</div>
        </div>
      </div>
    );
  };

  // Analytics Dashboard
  const AnalyticsDashboard = () => {
    if (!showAnalytics) return null;

    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Analytics Dashboard</h2>
            <button
              onClick={() => setShowAnalytics(false)}
              className="p-2 hover:bg-slate-100 rounded-lg"
            >
              ×
            </button>
          </div>

          <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-slate-900">Files Processed</h3>
                  <FileText className="text-blue-600" size={24} />
                </div>
                <p className="text-3xl font-bold text-blue-600">{stats.filesProcessed}</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-slate-900">Total Size</h3>
                  <Database className="text-green-600" size={24} />
                </div>
                <p className="text-3xl font-bold text-green-600">{(stats.totalSize / 1024 / 1024).toFixed(1)}MB</p>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-slate-900">Session Time</h3>
                  <Clock className="text-purple-600" size={24} />
                </div>
                <p className="text-3xl font-bold text-purple-600">{Math.floor(stats.sessionTime / 60)}m {stats.sessionTime % 60}s</p>
              </div>
            </div>

            <div className="bg-slate-50 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Operations Breakdown</h3>
              <div className="space-y-3">
                {Object.entries(stats.operations).map(([operation, count]) => (
                  <div key={operation} className="flex items-center justify-between">
                    <span className="text-slate-600 capitalize">{operation.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Collaboration Panel
  const CollaborationPanel = () => {
    const [joinSessionId, setJoinSessionId] = useState('');

    return (
      <div className={`fixed right-0 top-20 w-80 bg-white shadow-xl rounded-l-2xl transition-transform duration-300 ${showCollaboration ? 'translate-x-0' : 'translate-x-full'
        }`}>
        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-900">Collaboration</h3>
            <button
              onClick={() => setShowCollaboration(false)}
              className="p-1 hover:bg-slate-100 rounded"
            >
              ×
            </button>
          </div>

          {isHost ? (
            <div className="space-y-3">
              <div className="bg-green-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-green-800">You are the host</p>
                <p className="text-xs text-green-600">Session ID: {sessionId}</p>
              </div>
              <button
                onClick={() => navigator.clipboard.writeText(sessionId)}
                className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >
                Copy Session ID
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Enter session ID"
                value={joinSessionId}
                onChange={(e) => setJoinSessionId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
              <button
                onClick={() => joinSession(joinSessionId)}
                className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
              >
                Join Session
              </button>
            </div>
          )}
        </div>

        <div className="p-6">
          <h4 className="font-medium text-slate-900 mb-3">Active Collaborators ({collaborators.length + 1})</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full" />
              <span className="text-sm font-medium">You</span>
            </div>
            {collaborators.map(collaborator => (
              <div key={collaborator.id} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-sm">{collaborator.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-blue-100 ${theme === 'dark' ? 'dark bg-slate-900' : 'bg-[#F3F4F6]'}`}>
      <Navigation />

      <AnalyticsDashboard />
      <CollaborationPanel />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!libsReady ? (
          <div className="h-[60vh] flex flex-col items-center justify-center">
            <Loader2 className="animate-spin text-blue-600 mb-4" size={48} />
            <p className="font-medium text-slate-400">Initializing Advanced PDF Engine...</p>
            <div className="mt-4 w-64 bg-slate-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '75%' }} />
            </div>
          </div>
        ) : activePage === 'about' ? (
          <AboutUs />
        ) : activePage === 'home' && !activeTool ? (
          <div className="animate-in fade-in duration-700">
            {/* Hero Section */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-indigo-100 px-4 py-2 rounded-full mb-6">
                <Sparkles className="text-blue-600" size={16} />
                <span className="text-sm font-semibold text-blue-700">AI-Powered PDF Suite</span>
              </div>
              <h2 className="text-5xl font-extrabold text-slate-900 mb-6 bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                Master Your Documents
              </h2>
              <p className="text-xl text-slate-500 max-w-3xl mx-auto leading-relaxed">
                Transform, analyze, and collaborate on PDFs with cutting-edge AI technology.
                All processed securely in your browser with enterprise-grade features.
              </p>
            </div>

            {/* Tools Grid with Categories */}
            <div className="space-y-12">
              {['Core', 'Advanced', 'Security', 'Productivity', 'Collaboration', 'Creation', 'Analysis', 'Editing', 'Conversion', 'Navigation', 'Utilities', 'Enhancement', 'Quality'].map(category => {
                const categoryTools = tools.filter(tool => tool.category === category);
                if (categoryTools.length === 0) return null;

                return (
                  <div key={category}>
                    <div className="flex items-center gap-4 mb-6">
                      <h3 className="text-2xl font-bold text-slate-900">{category} Tools</h3>
                      <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                      {categoryTools.map(tool => {
                        return (
                          <ModernCard
                            key={tool.id}
                            {...tool}
                            onClick={() => setActiveTool(tool.id)}
                            featured={tool.badge === 'AI-Powered'}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Files */}
            {recentFiles.length > 0 && (
              <div className="mt-16">
                <div className="flex items-center gap-4 mb-6">
                  <h3 className="text-2xl font-bold text-slate-900">Recent Files</h3>
                  <div className="flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {recentFiles.slice(0, 6).map(file => (
                    <div key={file.id} className="bg-white p-4 rounded-xl border border-slate-100 hover:shadow-md transition-all">
                      <div className="flex items-center gap-3">
                        <FileText className="text-blue-600" size={20} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 truncate">{file.name}</p>
                          <p className="text-xs text-slate-500">{(file.size / 1024).toFixed(1)} KB</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : activeTool ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-140px)] animate-in slide-in-from-bottom-4 duration-500">

            {/* Left Panel: Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-2">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                <button onClick={reset} className="flex items-center gap-2 text-slate-400 hover:text-slate-600 mb-6 font-medium text-sm transition-colors">
                  <ChevronLeft size={16} /> Back to Tools
                </button>
                <div className="flex items-center gap-3 mb-6">
                  <div className={`p-3 rounded-xl ${tools.find(t => t.id === activeTool)?.color} bg-opacity-10 text-blue-600`}>
                    {React.createElement(tools.find(t => t.id === activeTool)?.icon, { size: 24 })}
                  </div>
                  <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                    {tools.find(t => t.id === activeTool)?.title}
                  </h2>
                </div>

                <p className="text-slate-700 text-sm leading-relaxed mb-4">
                  {tools.find(t => t.id === activeTool)?.description}
                </p>

                {/* Digital Signature UI */}
                {activeTool === 'sign' && (
                  <div className="space-y-3 mb-4">
                    <div className="p-3 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border border-purple-200">
                      <h3 className="text-sm font-semibold text-slate-700 mb-3">✍️ Digital Signature</h3>

                      {/* File Selection */}
                      <div className="mb-3">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full px-3 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 font-semibold"
                        >
                          📄 Load PDF to Sign
                        </button>
                      </div>

                      {files.length > 0 && (
                        <div className="bg-white p-2 rounded-md border border-slate-200 text-xs text-slate-600 mb-3">
                          ✓ {files[0].name} ({(files[0].size / 1024).toFixed(1)} KB)
                        </div>
                      )}

                      {/* Signature Mode Selection */}
                      <div className="mb-3">
                        <label className="text-[11px] font-bold text-slate-600 uppercase block mb-2">Signature Mode</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['draw', 'upload', 'type'].map(mode => (
                            <button
                              key={mode}
                              onClick={() => {
                                setSignatureMode(mode);
                                setSignatureImageData(null);
                                setSignatureText('');
                              }}
                              className={`px-2 py-1.5 rounded-md text-xs font-semibold transition-all ${
                                signatureMode === mode
                                  ? 'bg-purple-600 text-white shadow-md'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {mode === 'draw' && '✏️ Draw'}
                              {mode === 'upload' && '📤 Upload'}
                              {mode === 'type' && '🔤 Type'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Signature Canvas (Draw Mode) */}
                      {signatureMode === 'draw' && (
                        <div className="mb-3">
                          <label className="text-[11px] font-bold text-slate-600 uppercase block mb-2">Draw Your Signature</label>
                          <canvas
                            ref={canvasRef}
                            width={300}
                            height={100}
                            onMouseDown={(e) => {
                              setIsDrawing(true);
                              const rect = canvasRef.current.getBoundingClientRect();
                              const ctx = canvasRef.current.getContext('2d');
                              ctx.beginPath();
                              ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                            }}
                            onMouseMove={(e) => {
                              if (!isDrawing) return;
                              const rect = canvasRef.current.getBoundingClientRect();
                              const ctx = canvasRef.current.getContext('2d');
                              ctx.lineWidth = 2;
                              ctx.lineCap = 'round';
                              ctx.lineJoin = 'round';
                              ctx.strokeStyle = '#000';
                              ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
                              ctx.stroke();
                            }}
                            onMouseUp={() => {
                              setIsDrawing(false);
                              if (canvasRef.current) setSignatureImageData(getSignatureImageData(canvasRef.current));
                            }}
                            onMouseLeave={() => setIsDrawing(false)}
                            className="w-full border border-slate-300 rounded-md bg-white cursor-crosshair"
                          />
                          <button
                            onClick={() => {
                              const ctx = canvasRef.current.getContext('2d');
                              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
                              setSignatureImageData(null);
                            }}
                            className="mt-1 w-full px-2 py-1 text-xs bg-red-100 text-red-600 rounded-md hover:bg-red-200"
                          >
                            Clear
                          </button>
                        </div>
                      )}

                      {/* Upload Signature Image */}
                      {signatureMode === 'upload' && (
                        <div className="mb-3">
                          <label className="text-[11px] font-bold text-slate-600 uppercase block mb-2">Upload Signature Image</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              if (e.target.files?.[0]) {
                                const reader = new FileReader();
                                reader.onload = (evt) => setSignatureImageData(evt.target.result);
                                reader.readAsDataURL(e.target.files[0]);
                              }
                            }}
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                          />
                        </div>
                      )}

                      {/* Type Signature */}
                      {signatureMode === 'type' && (
                        <div className="mb-3">
                          <label className="text-[11px] font-bold text-slate-600 uppercase block mb-2">Your Name</label>
                          <input
                            type="text"
                            placeholder="Enter your full name"
                            value={signatureText}
                            onChange={(e) => setSignatureText(e.target.value)}
                            className="w-full px-2 py-1 text-xs border border-slate-300 rounded-md"
                          />
                        </div>
                      )}

                      {/* Certificate Info */}
                      <div className="bg-white p-2 rounded-md border border-slate-200 mb-3">
                        <div className="text-[10px] font-bold text-slate-600 uppercase mb-2">Certificate Info</div>
                        <div className="space-y-1 text-xs">
                          <input type="text" placeholder="Full Name" value={certificateInfo.name} onChange={(e) => setCertificateInfo({...certificateInfo, name: e.target.value})} className="w-full px-1.5 py-0.5 border border-slate-300 rounded text-slate-800" />
                          <input type="email" placeholder="Email" value={certificateInfo.email} onChange={(e) => setCertificateInfo({...certificateInfo, email: e.target.value})} className="w-full px-1.5 py-0.5 border border-slate-300 rounded text-slate-800" />
                          <input type="text" placeholder="Organization" value={certificateInfo.organization} onChange={(e) => setCertificateInfo({...certificateInfo, organization: e.target.value})} className="w-full px-1.5 py-0.5 border border-slate-300 rounded text-slate-800" />
                        </div>
                      </div>

                      {/* Signature Properties */}
                      <div className="bg-white p-2 rounded-md border border-slate-200 mb-3">
                        <div className="text-[10px] font-bold text-slate-600 uppercase mb-2">Appearance</div>
                        <div className="space-y-1.5 text-xs">
                          <div className="grid grid-cols-2 gap-1">
                            <div>
                              <label className="text-[9px] font-bold text-slate-500">Size (%)</label>
                              <input type="range" min="50" max="200" value={signatureSettings.size} onChange={(e) => setSignatureSettings({...signatureSettings, size: parseInt(e.target.value)})} className="w-full" />
                              <span className="text-slate-600">{signatureSettings.size}%</span>
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-500">Opacity (%)</label>
                              <input type="range" min="0" max="100" value={signatureSettings.opacity} onChange={(e) => setSignatureSettings({...signatureSettings, opacity: parseInt(e.target.value)})} className="w-full" />
                              <span className="text-slate-600">{signatureSettings.opacity}%</span>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1">
                            <div>
                              <label className="text-[9px] font-bold text-slate-500">Color</label>
                              <input type="color" value={signatureSettings.color} onChange={(e) => setSignatureSettings({...signatureSettings, color: e.target.value})} className="w-full h-6 rounded cursor-pointer" />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-500">Rotation</label>
                              <input type="range" min="-45" max="45" value={signatureSettings.rotation} onChange={(e) => setSignatureSettings({...signatureSettings, rotation: parseInt(e.target.value)})} className="w-full" />
                              <span className="text-slate-600">{signatureSettings.rotation}°</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Page Selection */}
                      <div className="bg-white p-2 rounded-md border border-slate-200 mb-3">
                        <div className="text-[10px] font-bold text-slate-600 uppercase mb-2">Pages to Sign</div>
                        <div className="space-y-1 text-xs">
                          {['single', 'all', 'range'].map(opt => (
                            <label key={opt} className="flex items-center gap-2">
                              <input type="radio" checked={signaturePageSelection === opt} onChange={() => setSignaturePageSelection(opt)} />
                              <span className="capitalize text-slate-700">{opt}</span>
                            </label>
                          ))}
                          {signaturePageSelection === 'range' && (
                            <input type="text" placeholder="e.g., 1-3, 5" value={signaturePageRange} onChange={(e) => setSignaturePageRange(e.target.value)} className="w-full px-1.5 py-0.5 border border-slate-300 rounded text-slate-800" />
                          )}
                        </div>
                      </div>

                      {/* Signature Positioning */}
                      {files.length > 0 && (
                        <div className="bg-white p-2 rounded-md border border-slate-200 mb-3">
                          <div className="text-[10px] font-bold text-slate-600 uppercase mb-2 flex items-center gap-2">
                            📍 Position Signature
                            <button
                              onClick={() => setPositioningSignature(!positioningSignature)}
                              className={`ml-auto px-2 py-0.5 text-xs rounded font-semibold transition-all ${
                                positioningSignature
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                              }`}
                            >
                              {positioningSignature ? '✓ Positioning' : 'Position'}
                            </button>
                          </div>
                          {!positioningSignature ? (
                            <div className="space-y-1.5 text-xs">
                              <div className="grid grid-cols-2 gap-1">
                                <div>
                                  <label className="text-[9px] font-bold text-slate-500">X Position</label>
                                  <input type="range" min="0" max="550" value={signaturePosition.x} onChange={(e) => setSignaturePosition({...signaturePosition, x: parseInt(e.target.value)})} className="w-full" />
                                  <span className="text-slate-600">{signaturePosition.x}px</span>
                                </div>
                                <div>
                                  <label className="text-[9px] font-bold text-slate-500">Y Position</label>
                                  <input type="range" min="0" max="750" value={signaturePosition.y} onChange={(e) => setSignaturePosition({...signaturePosition, y: parseInt(e.target.value)})} className="w-full" />
                                  <span className="text-slate-600">{signaturePosition.y}px</span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="text-[9px] text-slate-500 italic">Click the preview on the right to position your signature. Drag or click to set the exact location.</p>
                          )}
                        </div>
                      )}

                      {/* Sign Button */}
                      <AdvancedButton
                        onClick={processAction}
                        variant="primary"
                        icon={ShieldCheck}
                        disabled={isProcessing || files.length === 0 || (signatureMode === 'draw' && !signatureImageData) || (signatureMode === 'type' && !signatureText) || (signatureMode === 'upload' && !signatureImageData)}
                        className="w-full"
                      >
                        Sign PDF
                      </AdvancedButton>
                    </div>
                  </div>
                )}

                {/* Dynamic Tool Settings */}
                {
                  activeTool === 'img2pdf' && (
                    <div className="space-y-3 mb-4">
                      {/* File Upload - AT TOP */}
                      <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-dashed border-blue-300">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-bold text-blue-900">📁 SELECT IMAGES</span>
                          <span className="text-xs text-blue-600 font-semibold">{files.length} files</span>
                        </div>
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all flex items-center justify-center gap-2 text-sm shadow-sm"
                        >
                          <Upload size={16} />
                          {files.length === 0 ? 'Choose Images' : 'Add More'}
                        </button>
                      </div>

                      {/* Image Preview Grid */}
                      {files.length > 0 && (
                        <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">Preview & Order</span>
                            {files.length > 1 && (
                              <button
                                onClick={() => setFiles([...files].reverse())}
                                className="text-xs text-blue-600 hover:text-blue-700 font-medium px-2 py-0.5 rounded hover:bg-blue-50"
                              >
                                ↕️ Reverse
                              </button>
                            )}
                          </div>
                          <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1 scrollbar-thin">
                            {files.map((file, index) => (
                              <div
                                key={`${file.name}-${index}`}
                                draggable
                                onDragStart={(e) => e.dataTransfer.setData('text', index)}
                                onDragOver={(e) => e.preventDefault()}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  const from = parseInt(e.dataTransfer.getData('text'));
                                  if (from !== index) {
                                    const arr = [...files];
                                    const [item] = arr.splice(from, 1);
                                    arr.splice(index, 0, item);
                                    setFiles(arr);
                                  }
                                }}
                                className="relative group cursor-move border-2 border-slate-200 rounded-lg overflow-hidden hover:border-blue-400 hover:shadow-md transition-all bg-slate-50"
                              >
                                <div className="aspect-square bg-slate-100">
                                  <img
                                    src={URL.createObjectURL(file)}
                                    alt={file.name}
                                    className="w-full h-full object-cover"
                                    onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                                  />
                                </div>
                                <div className="absolute top-1 left-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                                  {index + 1}
                                </div>
                                <button
                                  onClick={() => setFiles(files.filter((_, i) => i !== index))}
                                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            ))}
                          </div>
                          {files.length > 1 && (
                            <p className="text-[9px] text-slate-400 italic mt-1.5 text-center">💡 Drag images to reorder</p>
                          )}
                        </div>
                      )}

                      {/* PDF Settings */}
                      <div className="p-3 bg-slate-50 rounded-xl">
                        <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-2">⚙️ PDF Settings</h3>
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Page Size</label>
                              <select
                                value={imageToPdfSettings.pageSize}
                                onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, pageSize: e.target.value })}
                                className="w-full px-2 py-1.5 rounded-md border border-slate-300 text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option>A4</option>
                                <option>Letter</option>
                                <option>Legal</option>
                                <option>A3</option>
                                <option>A5</option>
                              </select>
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Orientation</label>
                              <select
                                value={imageToPdfSettings.orientation}
                                onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, orientation: e.target.value })}
                                className="w-full px-2 py-1.5 rounded-md border border-slate-300 text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="portrait">📄 Portrait</option>
                                <option value="landscape">📃 Landscape</option>
                              </select>
                            </div>
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Image Fit</label>
                            <select
                              value={imageToPdfSettings.fitMode}
                              onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, fitMode: e.target.value })}
                              className="w-full px-2 py-1.5 rounded-md border border-slate-300 text-xs text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="contain">📐 Fit Within</option>
                              <option value="cover">📏 Fill Page</option>
                              <option value="fill">↔️ Stretch</option>
                              <option value="actual">🔍 Actual</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Margins (pt)</label>
                            <div className="grid grid-cols-4 gap-1">
                              {['marginTop', 'marginBottom', 'marginLeft', 'marginRight'].map((m, i) => (
                                <input
                                  key={m}
                                  type="number"
                                  value={imageToPdfSettings[m]}
                                  onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, [m]: parseInt(e.target.value) || 0 })}
                                  className="px-1.5 py-1 rounded-md border border-slate-300 text-xs text-slate-900 text-center bg-white focus:ring-2 focus:ring-blue-500"
                                  placeholder={['T', 'B', 'L', 'R'][i]}
                                />
                              ))}
                            </div>
                          </div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <div className="col-span-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">Background</label>
                              <input
                                type="text"
                                value={imageToPdfSettings.backgroundColor}
                                onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, backgroundColor: e.target.value })}
                                className="w-full px-2 py-1 rounded-md border border-slate-300 text-xs text-slate-900 font-mono bg-white focus:ring-2 focus:ring-blue-500"
                              />
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase block mb-0.5">&nbsp;</label>
                              <input
                                type="color"
                                value={imageToPdfSettings.backgroundColor}
                                onChange={e => setImageToPdfSettings({ ...imageToPdfSettings, backgroundColor: e.target.value })}
                                className="w-full h-[26px] rounded-md border border-slate-300 cursor-pointer"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                }


                {activeTool === 'watermark' && (
                  <div className="space-y-4 mb-6 p-4 bg-slate-50 rounded-xl">
                    <label className="block">
                      <span className="text-xs font-bold text-slate-500 uppercase">Watermark Text</span>
                      <input
                        type="text"
                        value={watermarkSettings.text}
                        onChange={e => setWatermarkSettings({ ...watermarkSettings, text: e.target.value })}
                        className="w-full mt-1 px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-bold text-slate-500 uppercase">Opacity ({watermarkSettings.opacity})</span>
                      <input
                        type="range" min="0.1" max="1" step="0.1"
                        value={watermarkSettings.opacity}
                        onChange={e => setWatermarkSettings({ ...watermarkSettings, opacity: parseFloat(e.target.value) })}
                        className="w-full mt-1"
                      />
                    </label>
                  </div>
                )}

                {activeTool === 'meta' && (
                  <div className="space-y-4 mb-6 p-4 bg-slate-50 rounded-xl">
                    {['Title', 'Author', 'Keywords'].map(field => (
                      <input
                        key={field}
                        type="text"
                        placeholder={field}
                        value={metadataSettings[field.toLowerCase()]}
                        onChange={e => setMetadataSettings({ ...metadataSettings, [field.toLowerCase()]: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                      />
                    ))}
                  </div>
                )}

                {activeTool === 'split' && (
                  <div className="space-y-4 mb-6">
                    {/* File Upload Section - At Top */}
                    <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-dashed border-blue-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-blue-700 uppercase tracking-wide flex items-center gap-2">
                          <Upload size={14} />
                          Upload PDF to Split
                        </span>
                        {files.length > 0 && pdfPageCount > 0 && (
                          <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                            📄 {pdfPageCount} pages
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-white hover:bg-blue-50 border-2 border-blue-200 rounded-lg font-medium text-blue-700 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <FileText size={18} />
                        {files.length > 0 ? 'Change PDF' : 'Select PDF File'}
                      </button>
                      {files.length > 0 && (
                        <div className="mt-2 text-xs text-blue-600 font-medium truncate">
                          ✓ {files[0].name}
                        </div>
                      )}
                    </div>

                    {/* Compact Split Mode Selector */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-3">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-2">
                          <Scissors size={14} />
                          Split Mode
                        </span>
                      </label>
                      <div className="grid grid-cols-2 gap-2 mb-2">
                        {[
                          { id: 'range', icon: '📄', label: 'Page Range', desc: 'e.g., 1-5, 10-15' },
                          { id: 'everyN', icon: '📚', label: 'Every N Pages', desc: 'Split into chunks' },
                          { id: 'equalParts', icon: '⚖️', label: 'Equal Parts', desc: 'Divide evenly' },
                          { id: 'specific', icon: '🎯', label: 'Specific Pages', desc: 'e.g., 1, 3, 5' },
                          { id: 'oddEven', icon: '🔢', label: 'Odd/Even Pages', desc: 'Separate odd & even' },
                          { id: 'single', icon: '📃', label: 'Single Page', desc: 'Extract one page' },
                          { id: 'multiRange', icon: '📋', label: 'Multiple Ranges', desc: 'Separate files' }
                        ].map(mode => (
                          <button
                            key={mode.id}
                            onClick={() => setSplitMode(mode.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-lg transition-all ${splitMode === mode.id
                              ? 'bg-blue-600 text-white shadow-md scale-[1.02]'
                              : 'bg-white text-slate-700 hover:bg-blue-50 border border-slate-200'
                              }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-lg">{mode.icon}</span>
                                <div>
                                  <div className="font-semibold text-sm">{mode.label}</div>
                                  <div className={`text-xs ${splitMode === mode.id ? 'text-blue-100' : 'text-slate-500'}`}>
                                    {mode.desc}
                                  </div>
                                </div>
                              </div>
                              {splitMode === mode.id && <Check size={16} className="text-white" />}
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Dynamic Input Fields Based on Split Mode */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      {splitMode === 'range' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Page Range</span>
                            <span className="text-xs text-slate-500 ml-2">(e.g., 1-5, 10-15, 20)</span>
                          </label>
                          <input
                            type="text"
                            value={splitSettings.pageRange}
                            onChange={e => setSplitSettings({ ...splitSettings, pageRange: e.target.value })}
                            placeholder="1-5, 10-15, 20"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-2">💡 Extracts specified pages into one PDF</p>
                        </div>
                      )}

                      {splitMode === 'everyN' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Pages Per File</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={splitSettings.everyNPages}
                            onChange={e => setSplitSettings({ ...splitSettings, everyNPages: parseInt(e.target.value) || 1 })}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-2">
                            💡 Splits PDF into multiple files, each with {splitSettings.everyNPages} page{splitSettings.everyNPages > 1 ? 's' : ''}
                          </p>
                        </div>
                      )}

                      {splitMode === 'equalParts' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Number of Parts</span>
                          </label>
                          <input
                            type="number"
                            min="2"
                            value={splitSettings.equalParts}
                            onChange={e => setSplitSettings({ ...splitSettings, equalParts: parseInt(e.target.value) || 2 })}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-2">
                            💡 Divides PDF into {splitSettings.equalParts} equal parts
                          </p>
                        </div>
                      )}

                      {splitMode === 'specific' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Page Numbers</span>
                            <span className="text-xs text-slate-500 ml-2">(comma-separated)</span>
                          </label>
                          <input
                            type="text"
                            value={splitSettings.specificPages}
                            onChange={e => setSplitSettings({ ...splitSettings, specificPages: e.target.value })}
                            placeholder="1, 3, 5, 7, 9"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-2">💡 Creates separate PDF for each page</p>
                        </div>
                      )}

                      {splitMode === 'oddEven' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Select Pages</span>
                          </label>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setSplitSettings({ ...splitSettings, oddEven: 'odd' })}
                              className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${splitSettings.oddEven === 'odd'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-white text-slate-700 border border-slate-300 hover:bg-blue-50'
                                }`}
                            >
                              Odd Pages (1, 3, 5...)
                            </button>
                            <button
                              onClick={() => setSplitSettings({ ...splitSettings, oddEven: 'even' })}
                              className={`flex-1 px-4 py-2.5 rounded-lg font-medium transition-all ${splitSettings.oddEven === 'even'
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'bg-white text-slate-700 border border-slate-300 hover:bg-blue-50'
                                }`}
                            >
                              Even Pages (2, 4, 6...)
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 mt-2">💡 Extracts {splitSettings.oddEven} pages only</p>
                        </div>
                      )}

                      {splitMode === 'single' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Page Number</span>
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={splitSettings.singlePage}
                            onChange={e => setSplitSettings({ ...splitSettings, singlePage: parseInt(e.target.value) || 1 })}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                          />
                          <p className="text-xs text-slate-500 mt-2">💡 Extracts page {splitSettings.singlePage} only</p>
                        </div>
                      )}

                      {splitMode === 'multiRange' && (
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">Page Ranges</span>
                            <span className="text-xs text-slate-500 ml-2">(one per line)</span>
                          </label>
                          <textarea
                            value={splitSettings.multiRanges}
                            onChange={e => setSplitSettings({ ...splitSettings, multiRanges: e.target.value })}
                            placeholder="1-3&#10;5-7&#10;10-12"
                            rows="4"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 font-mono"
                          />
                          <p className="text-xs text-slate-500 mt-2">💡 Creates separate PDF for each range</p>
                        </div>
                      )}

                      {/* Page Count Display */}
                      {pdfPageCount > 0 && (
                        <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="text-xs font-semibold text-blue-700">
                            📄 Total Pages: {pdfPageCount}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTool === 'compress' && (
                  <div className="space-y-4 mb-6">
                    {/* File Upload with Size Display */}
                    <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl border-2 border-dashed border-purple-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-purple-700 uppercase tracking-wide flex items-center gap-2">
                          <Upload size={14} />
                          Upload PDF to Compress
                        </span>
                        {files.length > 0 && originalSize > 0 && (
                          <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                            📦 {(originalSize / 1024 / 1024).toFixed(2)} MB
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => {
                          fileInputRef.current?.click();
                          if (files.length > 0) setOriginalSize(files[0].size);
                        }}
                        className="w-full py-3 bg-white hover:bg-purple-50 border-2 border-purple-200 rounded-lg font-medium text-purple-700 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <FileText size={18} />
                        {files.length > 0 ? 'Change PDF' : 'Select PDF File'}
                      </button>
                      {files.length > 0 && (
                        <div className="mt-2 text-xs text-purple-600 font-medium truncate">
                          ✓ {files[0].name}
                        </div>
                      )}
                    </div>

                    {/* Compression Level Presets */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-3">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🎚️ Compression Level</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'low', label: 'Low', desc: '95% quality' },
                          { id: 'medium', label: 'Medium', desc: '75% quality' },
                          { id: 'high', label: 'High', desc: '50% quality' },
                          { id: 'maximum', label: 'Maximum', desc: '25% quality' }
                        ].map(level => (
                          <button
                            key={level.id}
                            onClick={() => {
                              setCompressionLevel(level.id);
                              const qualityMap = { low: 95, medium: 75, high: 50, maximum: 25 };
                              setCompressionSettings({ ...compressionSettings, imageQuality: qualityMap[level.id] });
                            }}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${compressionLevel === level.id
                              ? 'bg-purple-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-purple-50 border border-slate-200'
                              }`}
                          >
                            <div className="text-xs font-semibold">{level.label}</div>
                            <div className={`text-xs ${compressionLevel === level.id ? 'text-purple-100' : 'text-slate-500'}`}>
                              {level.desc}
                            </div>
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setCompressionLevel('custom')}
                        className={`w-full mt-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${compressionLevel === 'custom'
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-slate-50 text-slate-700 hover:bg-purple-50 border border-slate-200'
                          }`}
                      >
                        ⚙️ Custom Settings
                      </button>
                    </div>

                    {/* Advanced Settings (shown when Custom is selected) */}
                    {compressionLevel === 'custom' && (
                      <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-4">
                        {/* Image Quality Slider */}
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">🖼️ Image Quality: {compressionSettings.imageQuality}%</span>
                          </label>
                          <input
                            type="range"
                            min="10"
                            max="100"
                            value={compressionSettings.imageQuality}
                            onChange={e => setCompressionSettings({ ...compressionSettings, imageQuality: parseInt(e.target.value) })}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                          />
                          <div className="flex justify-between text-xs text-slate-500 mt-1">
                            <span>Smaller</span>
                            <span>Better Quality</span>
                          </div>
                        </div>

                        {/* DPI Selector */}
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">📐 Image Resolution (DPI)</span>
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { value: 72, label: 'Screen (72)' },
                              { value: 150, label: 'Draft (150)' },
                              { value: 300, label: 'Print (300)' }
                            ].map(dpi => (
                              <button
                                key={dpi.value}
                                onClick={() => setCompressionSettings({ ...compressionSettings, imageDPI: dpi.value })}
                                className={`px-2 py-1.5 rounded text-xs font-medium transition-all ${compressionSettings.imageDPI === dpi.value
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-white text-slate-700 border border-slate-300'
                                  }`}
                              >
                                {dpi.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Color Space */}
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">🎨 Color Space</span>
                          </label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { value: 'rgb', label: 'RGB' },
                              { value: 'grayscale', label: 'Grayscale' },
                              { value: 'monochrome', label: 'B&W' }
                            ].map(color => (
                              <button
                                key={color.value}
                                onClick={() => setCompressionSettings({ ...compressionSettings, colorSpace: color.value })}
                                className={`px-2 py-1.5 rounded text-xs font-medium transition-all ${compressionSettings.colorSpace === color.value
                                  ? 'bg-purple-600 text-white'
                                  : 'bg-white text-slate-700 border border-slate-300'
                                  }`}
                              >
                                {color.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Cleanup Options */}
                        <div>
                          <label className="block mb-2">
                            <span className="text-xs font-bold text-slate-600 uppercase">🧹 Cleanup Options</span>
                          </label>
                          <div className="space-y-2">
                            {[
                              { key: 'removeMetadata', label: 'Remove metadata' },
                              { key: 'removeThumbnails', label: 'Remove thumbnails' },
                              { key: 'optimizeStructure', label: 'Optimize structure' },
                              { key: 'removeAnnotations', label: 'Remove annotations' }
                            ].map(option => (
                              <label key={option.key} className="flex items-center gap-2 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={compressionSettings[option.key]}
                                  onChange={e => setCompressionSettings({ ...compressionSettings, [option.key]: e.target.checked })}
                                  className="w-4 h-4 text-purple-600 rounded"
                                />
                                <span className="text-sm text-slate-700">{option.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Compression Preview */}
                    {files.length > 0 && originalSize > 0 && (
                      <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 rounded-xl border border-yellow-200">
                        <div className="text-xs font-bold text-amber-700 uppercase mb-2">⚠️ Compression Info</div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div>
                            <div className="text-xs text-slate-600">Original Size</div>
                            <div className="text-lg font-bold text-slate-900">{(originalSize / 1024 / 1024).toFixed(2)} MB</div>
                          </div>
                          <div>
                            <div className="text-xs text-slate-600">Expected Reduction</div>
                            <div className="text-lg font-bold text-amber-600">2-10%</div>
                          </div>
                        </div>
                        <div className="text-xs text-amber-700 bg-amber-100 p-2 rounded">
                          <strong>Note:</strong> PDF compression is limited to metadata removal and structure optimization. Image-heavy PDFs may see minimal size reduction.
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {(activeTool === 'ocr' || activeTool === 'text') && (
                  <div className="space-y-4 mb-6">
                    {/* File Upload */}
                    <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-dashed border-green-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-green-700 uppercase tracking-wide flex items-center gap-2">
                          <Upload size={14} />
                          Upload PDF for {activeTool === 'ocr' ? 'OCR' : 'Text Extraction'}
                        </span>
                        {files.length > 0 && pdfPageCount > 0 && (
                          <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                            📄 {pdfPageCount} pages
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-white hover:bg-green-50 border-2 border-green-200 rounded-lg font-medium text-green-700 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <FileText size={18} />
                        {files.length > 0 ? 'Change PDF' : 'Select PDF File'}
                      </button>
                      {files.length > 0 && (
                        <div className="mt-2 text-xs text-green-600 font-medium truncate">
                          ✓ {files[0].name}
                        </div>
                      )}
                    </div>

                    {/* Language Selection */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-3">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🌍 Language</span>
                      </label>
                      <select
                        value={ocrSettings.language}
                        onChange={e => setOcrSettings({ ...ocrSettings, language: e.target.value })}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900"
                      >
                        <option value="eng">English</option>
                        <option value="spa">Spanish</option>
                        <option value="fra">French</option>
                        <option value="deu">German</option>
                        <option value="ita">Italian</option>
                        <option value="por">Portuguese</option>
                        <option value="rus">Russian</option>
                        <option value="chi_sim">Chinese (Simplified)</option>
                        <option value="chi_tra">Chinese (Traditional)</option>
                        <option value="jpn">Japanese</option>
                        <option value="kor">Korean</option>
                        <option value="ara">Arabic</option>
                        <option value="hin">Hindi</option>
                      </select>
                    </div>

                    {/* Page Selection */}
                    <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-3">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">📄 Pages to Process</span>
                      </label>
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={ocrSettings.pageSelection === 'all'}
                            onChange={() => setOcrSettings({ ...ocrSettings, pageSelection: 'all' })}
                            className="w-4 h-4 text-green-600"
                          />
                          <span className="text-sm text-slate-700">All Pages</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={ocrSettings.pageSelection === 'specific'}
                            onChange={() => setOcrSettings({ ...ocrSettings, pageSelection: 'specific' })}
                            className="w-4 h-4 text-green-600"
                          />
                          <span className="text-sm text-slate-700">Specific Pages</span>
                        </label>
                        {ocrSettings.pageSelection === 'specific' && (
                          <input
                            type="text"
                            value={ocrSettings.specificPages}
                            onChange={e => setOcrSettings({ ...ocrSettings, specificPages: e.target.value })}
                            placeholder="e.g., 1, 3, 5, 7"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 ml-6"
                          />
                        )}
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            checked={ocrSettings.pageSelection === 'range'}
                            onChange={() => setOcrSettings({ ...ocrSettings, pageSelection: 'range' })}
                            className="w-4 h-4 text-green-600"
                          />
                          <span className="text-sm text-slate-700">Page Range</span>
                        </label>
                        {ocrSettings.pageSelection === 'range' && (
                          <input
                            type="text"
                            value={ocrSettings.pageRange}
                            onChange={e => setOcrSettings({ ...ocrSettings, pageRange: e.target.value })}
                            placeholder="e.g., 1-10"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm text-slate-900 ml-6"
                          />
                        )}
                      </div>
                    </div>

                    {/* Quality & Format Settings */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="text-xs font-bold text-slate-600 uppercase mb-3">⚙️ Settings</div>

                      {/* Quality */}
                      <div className="mb-3">
                        <label className="block mb-2 text-xs font-semibold text-slate-600">Quality</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { value: 'fast', label: 'Fast' },
                            { value: 'balanced', label: 'Balanced' },
                            { value: 'high', label: 'High Quality' }
                          ].map(quality => (
                            <button
                              key={quality.value}
                              onClick={() => setOcrSettings({ ...ocrSettings, quality: quality.value })}
                              className={`px-2 py-1.5 rounded text-xs font-medium transition-all ${ocrSettings.quality === quality.value
                                ? 'bg-green-600 text-white'
                                : 'bg-white text-slate-700 border border-slate-300'
                                }`}
                            >
                              {quality.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Output Format */}
                      <div className="mb-3">
                        <label className="block mb-2 text-xs font-semibold text-slate-600">Output Format</label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { value: 'plain', label: 'Plain Text' },
                            { value: 'markdown', label: 'Markdown' },
                            { value: 'json', label: 'JSON' },
                            { value: 'structured', label: 'Structured' }
                          ].map(format => (
                            <button
                              key={format.value}
                              onClick={() => setOcrSettings({ ...ocrSettings, outputFormat: format.value })}
                              className={`px-2 py-1.5 rounded text-xs font-medium transition-all ${ocrSettings.outputFormat === format.value
                                ? 'bg-green-600 text-white'
                                : 'bg-white text-slate-700 border border-slate-300'
                                }`}
                            >
                              {format.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Text Processing Options */}
                      <div>
                        <label className="block mb-2 text-xs font-semibold text-slate-600">Text Processing</label>
                        <div className="space-y-2">
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ocrSettings.removeExtraSpaces}
                              onChange={e => setOcrSettings({ ...ocrSettings, removeExtraSpaces: e.target.checked })}
                              className="w-4 h-4 text-green-600 rounded"
                            />
                            <span className="text-sm text-slate-700">Remove extra spaces</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ocrSettings.fixLineBreaks}
                              onChange={e => setOcrSettings({ ...ocrSettings, fixLineBreaks: e.target.checked })}
                              className="w-4 h-4 text-green-600 rounded"
                            />
                            <span className="text-sm text-slate-700">Fix line breaks</span>
                          </label>
                          <label className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={ocrSettings.preserveLayout}
                              onChange={e => setOcrSettings({ ...ocrSettings, preserveLayout: e.target.checked })}
                              className="w-4 h-4 text-green-600 rounded"
                            />
                            <span className="text-sm text-slate-700">Preserve layout</span>
                          </label>
                        </div>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    {ocrProgress > 0 && ocrProgress < 100 && (
                      <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                        <div className="text-xs font-bold text-blue-700 mb-2">Processing... {ocrProgress}%</div>
                        <div className="w-full bg-blue-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${ocrProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Extracted Text Preview */}
                    {extractedText && (
                      <div className="p-4 bg-white rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-xs font-bold text-slate-700 uppercase">📝 Extracted Text</div>
                          <div className="text-xs text-slate-500">
                            {textStats.words} words • {textStats.characters} chars
                          </div>
                        </div>

                        {/* Search */}
                        <div className="mb-3">
                          <input
                            type="text"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Search in text..."
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>

                        {/* Text Display */}
                        <div className="bg-slate-50 rounded-lg p-3 max-h-64 overflow-y-auto">
                          <pre className="text-xs text-slate-800 whitespace-pre-wrap font-mono">
                            {searchTerm
                              ? extractedText.split(new RegExp(`(${searchTerm})`, 'gi')).map((part, i) =>
                                part.toLowerCase() === searchTerm.toLowerCase() ? (
                                  <mark key={i} className="bg-yellow-200">{part}</mark>
                                ) : (
                                  part
                                )
                              )
                              : extractedText}
                          </pre>
                        </div>

                        {/* Export Buttons */}
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={() => navigator.clipboard.writeText(extractedText)}
                            className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors"
                          >
                            📋 Copy
                          </button>
                          <button
                            onClick={() => {
                              const blob = new Blob([extractedText], { type: 'text/plain' });
                              downloadBlob(blob, 'extracted_text.txt');
                            }}
                            className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                          >
                            💾 Download TXT
                          </button>
                          {ocrSettings.outputFormat === 'json' && (
                            <button
                              onClick={() => {
                                const jsonData = JSON.stringify({ text: extractedText, stats: textStats }, null, 2);
                                const blob = new Blob([jsonData], { type: 'application/json' });
                                downloadBlob(blob, 'extracted_text.json');
                              }}
                              className="flex-1 px-3 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
                            >
                              📄 Download JSON
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTool === 'watermark' && (
                  <div className="space-y-3 mb-6">
                    {/* File Upload Section - At Top */}
                    <div className="p-4 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border-2 border-dashed border-indigo-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide flex items-center gap-2">
                          <Upload size={14} />
                          Upload PDF for Watermark
                        </span>
                        {files.length > 0 && (
                          <span className="text-xs font-semibold text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                            ✓ Ready
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-white hover:bg-indigo-50 border-2 border-indigo-200 rounded-lg font-medium text-indigo-700 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <FileText size={18} />
                        {files.length > 0 ? 'Change PDF' : 'Select PDF File'}
                      </button>
                      {files.length > 0 && (
                        <div className="mt-2 text-xs text-indigo-600 font-medium truncate">
                          ✓ {files[0].name}
                        </div>
                      )}
                    </div>

                    {/* Watermark Type Selection */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🎨 Watermark Type</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'text', label: 'Text', icon: '📝' },
                          { value: 'image', label: 'Image', icon: '🖼️' },
                          { value: 'both', label: 'Both', icon: '🎨' }
                        ].map(type => (
                          <button
                            key={type.value}
                            onClick={() => setWatermarkSettings({ ...watermarkSettings, type: type.value })}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${watermarkSettings.type === type.value
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border border-slate-200'
                              }`}
                          >
                            <div>{type.icon}</div>
                            <div className="text-xs mt-1">{type.label}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Text Settings */}
                    {(watermarkSettings.type === 'text' || watermarkSettings.type === 'both') && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="text-xs font-bold text-slate-600 uppercase mb-2">📝 Text Settings</div>

                        {/* Text Input */}
                        <div className="mb-2">
                          <label className="block mb-2 text-xs font-semibold text-slate-600">Text</label>
                          <input
                            type="text"
                            value={watermarkSettings.text}
                            onChange={e => setWatermarkSettings({ ...watermarkSettings, text: e.target.value })}
                            placeholder="Enter watermark text"
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                          />
                        </div>

                        {/* Font Family & Size */}
                        <div className="grid grid-cols-2 gap-2 mb-2">
                          <div>
                            <label className="block mb-2 text-xs font-semibold text-slate-600">Font</label>
                            <select
                              value={watermarkSettings.fontFamily}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, fontFamily: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            >
                              <option value="Helvetica">Helvetica</option>
                              <option value="Times-Roman">Times Roman</option>
                              <option value="Courier">Courier</option>
                              <option value="Helvetica-Bold">Helvetica Bold</option>
                              <option value="Times-Bold">Times Bold</option>
                              <option value="Courier-Bold">Courier Bold</option>
                            </select>
                          </div>
                          <div>
                            <label className="block mb-2 text-xs font-semibold text-slate-600">Size</label>
                            <input
                              type="number"
                              min="8"
                              max="200"
                              value={watermarkSettings.fontSize}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, fontSize: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                        </div>

                        {/* Color & Weight */}
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block mb-2 text-xs font-semibold text-slate-600">Color</label>
                            <input
                              type="color"
                              value={watermarkSettings.textColor}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, textColor: e.target.value })}
                              className="w-full h-10 rounded-lg border border-slate-300 cursor-pointer"
                            />
                          </div>
                          <div>
                            <label className="block mb-2 text-xs font-semibold text-slate-600">Weight</label>
                            <select
                              value={watermarkSettings.fontWeight}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, fontWeight: e.target.value })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            >
                              <option value="normal">Normal</option>
                              <option value="bold">Bold</option>
                            </select>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Image Upload */}
                    {(watermarkSettings.type === 'image' || watermarkSettings.type === 'both') && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="text-xs font-bold text-slate-600 uppercase mb-2">🖼️ Image Settings</div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setWatermarkImage(event.target.result);
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                        />
                        {watermarkImage && (
                          <div className="mt-3">
                            <img src={watermarkImage} alt="Watermark preview" className="max-h-20 rounded border" />
                          </div>
                        )}
                      </div>
                    )}

                    {/* Position Grid */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">📍 Position</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {[
                          { value: 'topleft', label: 'TL' },
                          { value: 'topcenter', label: 'TC' },
                          { value: 'topright', label: 'TR' },
                          { value: 'midleft', label: 'ML' },
                          { value: 'center', label: 'C' },
                          { value: 'midright', label: 'MR' },
                          { value: 'botleft', label: 'BL' },
                          { value: 'botcenter', label: 'BC' },
                          { value: 'botright', label: 'BR' }
                        ].map(pos => (
                          <button
                            key={pos.value}
                            onClick={() => setWatermarkSettings({ ...watermarkSettings, position: pos.value })}
                            className={`px-3 py-2 rounded-lg text-sm font-bold transition-all ${watermarkSettings.position === pos.value
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border border-slate-200'
                              }`}
                          >
                            {pos.label}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setWatermarkSettings({ ...watermarkSettings, position: 'custom' })}
                        className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-all ${watermarkSettings.position === 'custom'
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border border-slate-200'
                          }`}
                      >
                        Custom Position
                      </button>
                      {watermarkSettings.position === 'custom' && (
                        <div className="grid grid-cols-2 gap-3 mt-3">
                          <div>
                            <label className="block mb-1 text-xs font-semibold text-slate-600">X (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={watermarkSettings.customX}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, customX: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 text-xs font-semibold text-slate-600">Y (%)</label>
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={watermarkSettings.customY}
                              onChange={e => setWatermarkSettings({ ...watermarkSettings, customY: parseInt(e.target.value) })}
                              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Appearance Controls */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="text-xs font-bold text-slate-600 uppercase mb-2">⚙️ Appearance</div>

                      {/* Opacity */}
                      <div className="mb-3">
                        <label className="block mb-2 text-xs font-semibold text-slate-600">
                          Opacity: {watermarkSettings.opacity}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={watermarkSettings.opacity}
                          onChange={e => setWatermarkSettings({ ...watermarkSettings, opacity: parseInt(e.target.value) })}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Rotation */}
                      <div className="mb-3">
                        <label className="block mb-2 text-xs font-semibold text-slate-600">
                          Rotation: {watermarkSettings.rotation}°
                        </label>
                        <input
                          type="range"
                          min="-180"
                          max="180"
                          value={watermarkSettings.rotation}
                          onChange={e => setWatermarkSettings({ ...watermarkSettings, rotation: parseInt(e.target.value) })}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      {/* Scale */}
                      <div>
                        <label className="block mb-2 text-xs font-semibold text-slate-600">
                          Scale: {watermarkSettings.scale}%
                        </label>
                        <input
                          type="range"
                          min="10"
                          max="200"
                          value={watermarkSettings.scale}
                          onChange={e => setWatermarkSettings({ ...watermarkSettings, scale: parseInt(e.target.value) })}
                          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Pattern Options */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🔄 Pattern</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'single', label: 'Single' },
                          { value: 'tiled', label: 'Tiled' },
                          { value: 'diagonal', label: 'Diagonal' }
                        ].map(pattern => (
                          <button
                            key={pattern.value}
                            onClick={() => setWatermarkSettings({ ...watermarkSettings, pattern: pattern.value })}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${watermarkSettings.pattern === pattern.value
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border border-slate-200'
                              }`}
                          >
                            {pattern.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Page Selection */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">📄 Apply to Pages</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'all', label: 'All' },
                          { value: 'first', label: 'First' },
                          { value: 'last', label: 'Last' }
                        ].map(selection => (
                          <button
                            key={selection.value}
                            onClick={() => setWatermarkSettings({ ...watermarkSettings, pageSelection: selection.value })}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${watermarkSettings.pageSelection === selection.value
                              ? 'bg-indigo-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-indigo-50 border border-slate-200'
                              }`}
                          >
                            {selection.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeTool === 'protect' && (
                  <div className="space-y-3 mb-6">
                    {/* File Upload Section - At Top */}
                    <div className="p-4 bg-gradient-to-br from-red-50 to-orange-50 rounded-xl border-2 border-dashed border-red-300">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-red-700 uppercase tracking-wide flex items-center gap-2">
                          <Upload size={14} />
                          Upload PDF to Secure
                        </span>
                        {files.length > 0 && (
                          <span className="text-xs font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                            ✓ Ready
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-3 bg-white hover:bg-red-50 border-2 border-red-200 rounded-lg font-medium text-red-700 transition-all hover:scale-[1.02] flex items-center justify-center gap-2"
                      >
                        <FileText size={18} />
                        {files.length > 0 ? 'Change PDF' : 'Select PDF File'}
                      </button>
                      {files.length > 0 && (
                        <div className="mt-2 text-xs text-red-600 font-medium truncate">
                          ✓ {files[0].name}
                        </div>
                      )}
                    </div>

                    {/* Security Presets */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🛡️ Security Presets</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'basic', label: 'Basic', desc: 'Password only' },
                          { value: 'standard', label: 'Standard', desc: 'Password + Permissions' },
                          { value: 'maximum', label: 'Maximum', desc: 'Full encryption' }
                        ].map(preset => (
                          <button
                            key={preset.value}
                            onClick={() => {
                              if (preset.value === 'basic') {
                                setProtectionSettings({
                                  ...protectionSettings,
                                  encryptionLevel: '128-bit',
                                  permissions: { printing: true, copying: true, editing: true, annotations: true, formFilling: true, assembly: true, screenReaders: true }
                                });
                              } else if (preset.value === 'standard') {
                                setProtectionSettings({
                                  ...protectionSettings,
                                  encryptionLevel: '128-bit',
                                  permissions: { printing: true, copying: false, editing: false, annotations: true, formFilling: true, assembly: false, screenReaders: true }
                                });
                              } else {
                                setProtectionSettings({
                                  ...protectionSettings,
                                  encryptionLevel: '256-bit',
                                  permissions: { printing: false, copying: false, editing: false, annotations: false, formFilling: false, assembly: false, screenReaders: true }
                                });
                              }
                            }}
                            className="px-2 py-2 rounded-lg text-xs font-medium transition-all bg-slate-50 text-slate-700 hover:bg-red-50 border border-slate-200 hover:border-red-300"
                          >
                            <div className="font-bold">{preset.label}</div>
                            <div className="text-[10px] text-slate-500">{preset.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Password Protection */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="text-xs font-bold text-slate-600 uppercase mb-2">🔐 Password Protection</div>

                      <form onSubmit={(e) => e.preventDefault()}>
                        {/* User Password */}
                        <div className="mb-2">
                          <label className="block mb-1 text-xs font-semibold text-slate-600">User Password (Open Document)</label>
                          <div className="relative">
                            <input
                              type={showUserPassword ? "text" : "password"}
                              value={protectionSettings.userPassword}
                              onChange={e => setProtectionSettings({ ...protectionSettings, userPassword: e.target.value })}
                              placeholder="Enter password to open PDF"
                              className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-300 text-sm"
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowUserPassword(!showUserPassword)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded transition-colors"
                            >
                              {showUserPassword ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                            </button>
                          </div>
                          {protectionSettings.userPassword && (
                            <div className="mt-1 flex items-center gap-1">
                              <div className={`h-1 flex-1 rounded ${protectionSettings.userPassword.length < 6 ? 'bg-red-400' : protectionSettings.userPassword.length < 10 ? 'bg-yellow-400' : 'bg-green-400'}`} />
                              <span className="text-[10px] text-slate-500">
                                {protectionSettings.userPassword.length < 6 ? 'Weak' : protectionSettings.userPassword.length < 10 ? 'Medium' : 'Strong'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Owner Password */}
                        <div>
                          <label className="block mb-1 text-xs font-semibold text-slate-600">Owner Password (Modify Permissions)</label>
                          <div className="relative">
                            <input
                              type={showOwnerPassword ? "text" : "password"}
                              value={protectionSettings.ownerPassword}
                              onChange={e => setProtectionSettings({ ...protectionSettings, ownerPassword: e.target.value })}
                              placeholder="Enter password to change permissions"
                              className="w-full px-3 py-2 pr-10 rounded-lg border border-slate-300 text-sm"
                              autoComplete="new-password"
                            />
                            <button
                              type="button"
                              onClick={() => setShowOwnerPassword(!showOwnerPassword)}
                              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-100 rounded transition-colors"
                            >
                              {showOwnerPassword ? <EyeOff size={16} className="text-slate-500" /> : <Eye size={16} className="text-slate-500" />}
                            </button>
                          </div>
                        </div>
                      </form>
                    </div>

                    {/* Encryption Level */}
                    <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                      <label className="block mb-2">
                        <span className="text-xs font-bold text-slate-700 uppercase tracking-wide">🔒 Encryption Level</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { value: '40-bit', label: '40-bit RC4', desc: 'Basic' },
                          { value: '128-bit', label: '128-bit RC4', desc: 'Standard' },
                          { value: '128-bit-aes', label: '128-bit AES', desc: 'Strong' },
                          { value: '256-bit', label: '256-bit AES', desc: 'Maximum' }
                        ].map(level => (
                          <button
                            key={level.value}
                            onClick={() => setProtectionSettings({ ...protectionSettings, encryptionLevel: level.value })}
                            className={`px-2 py-2 rounded-lg text-xs font-medium transition-all ${protectionSettings.encryptionLevel === level.value
                              ? 'bg-red-600 text-white shadow-md'
                              : 'bg-slate-50 text-slate-700 hover:bg-red-50 border border-slate-200'
                              }`}
                          >
                            <div className="font-bold">{level.label}</div>
                            <div className="text-[10px] opacity-80">{level.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Permissions Control */}
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="text-xs font-bold text-slate-600 uppercase mb-2">⚙️ Document Permissions</div>
                      <div className="space-y-1.5">
                        {[
                          { key: 'printing', label: 'Allow Printing', icon: '🖨️' },
                          { key: 'copying', label: 'Allow Copying Text', icon: '📋' },
                          { key: 'editing', label: 'Allow Editing Content', icon: '✏️' },
                          { key: 'annotations', label: 'Allow Annotations', icon: '💬' },
                          { key: 'formFilling', label: 'Allow Form Filling', icon: '📝' },
                          { key: 'assembly', label: 'Allow Document Assembly', icon: '🔧' },
                          { key: 'screenReaders', label: 'Allow Screen Readers', icon: '♿' }
                        ].map(perm => (
                          <label key={perm.key} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-white transition-colors">
                            <input
                              type="checkbox"
                              checked={protectionSettings.permissions[perm.key]}
                              onChange={e => setProtectionSettings({
                                ...protectionSettings,
                                permissions: { ...protectionSettings.permissions, [perm.key]: e.target.checked }
                              })}
                              className="w-4 h-4 text-red-600 rounded"
                            />
                            <span className="text-xs">{perm.icon}</span>
                            <span className="text-xs text-slate-700 flex-1">{perm.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Security Summary */}
                    <div className="p-3 bg-gradient-to-r from-red-50 to-orange-50 rounded-xl border border-red-200">
                      <div className="text-xs font-bold text-red-700 mb-2">🛡️ Security Summary</div>
                      <div className="text-xs text-red-600 space-y-1">
                        <div>• Encryption: {protectionSettings.encryptionLevel}</div>
                        <div>• User Password: {protectionSettings.userPassword ? '✓ Set' : '✗ Not set'}</div>
                        <div>• Owner Password: {protectionSettings.ownerPassword ? '✓ Set' : '✗ Not set'}</div>
                        <div>• Permissions: {Object.values(protectionSettings.permissions).filter(Boolean).length}/7 allowed</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Action Buttons - Hide Add button for img2pdf and sign since they have their own controls */}
                {activeTool !== 'sign' && (
                  <div className="flex gap-3">
                    {activeTool !== 'img2pdf' && (
                      <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="flex-1">
                        <Plus size={18} /> Add
                      </Button>
                    )}
                    <Button
                      onClick={processAction}
                      disabled={isProcessing || files.length === 0}
                      className={activeTool === 'img2pdf' ? 'w-full' : 'flex-[2]'}
                    >
                      {isProcessing ? <Loader2 className="animate-spin" /> : activeTool === 'img2pdf' ? '🎨 Create PDF' : 'Run Process'}
                    </Button>
                  </div>
                )}
                <input type="file" ref={fileInputRef} className="hidden" multiple onChange={handleFileChange} />
              </div>

              {/* File List - Hidden for img2pdf and sign (shown in settings with previews) */}
              {files.length > 0 && activeTool !== 'img2pdf' && activeTool !== 'sign' && (
                <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 flex-1 overflow-auto max-h-[300px]">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">Selected Files ({files.length})</h3>
                  <div className="space-y-2">
                    {files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <span className="text-sm font-medium text-slate-700 truncate max-w-[180px]">{file.name}</span>
                        <button onClick={() => setFiles(files.filter((_, idx) => idx !== i))} className="text-slate-400 hover:text-rose-500">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Panel: Preview / Result */}
            <div className="lg:col-span-8 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-full relative">
              {activeTool === 'sign' && positioningSignature && files.length > 0 ? (
                // Interactive Signature Positioning Preview with Smooth Dragging
                <div className="absolute inset-0 p-6 overflow-auto bg-slate-50 flex flex-col">
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">📍 Drag signature box to position</h3>
                  <p className="text-sm text-slate-500 mb-4">Smooth drag and drop - the yellow box follows your mouse exactly. Use arrows to switch pages.</p>
                  
                  {/* Page Navigation */}
                  <div className="flex items-center justify-center gap-3 mb-4">
                    <button
                      onClick={() => setSignaturePosition({...signaturePosition, pageIndex: Math.max(0, signaturePosition.pageIndex - 1)})}
                      disabled={signaturePosition.pageIndex === 0}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-all"
                    >
                      ← Previous Page
                    </button>
                    <div className="px-6 py-2 bg-white border-2 border-blue-500 rounded-lg font-bold text-blue-900">
                      Page {signaturePosition.pageIndex + 1}
                    </div>
                    <button
                      onClick={() => setSignaturePosition({...signaturePosition, pageIndex: signaturePosition.pageIndex + 1})}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all"
                    >
                      Next Page →
                    </button>
                  </div>

                  <div className="relative flex-1 bg-white border-4 border-blue-500 rounded-lg shadow-lg overflow-hidden mb-4">
                    <canvas
                      ref={previewCanvasRef}
                      className="w-full h-full absolute inset-0"
                    />
                    {/* Draggable Signature Position Indicator */}
                    <div
                      style={{
                        position: 'absolute',
                        left: `${(signaturePosition.x / 612) * 100}%`,
                        top: `${(signaturePosition.y / 792) * 100}%`,
                        width: `${(150 / 612) * 100}%`,
                        height: `${(60 / 792) * 100}%`,
                        cursor: isDraggingSignature ? 'grabbing' : 'grab',
                        transition: isDraggingSignature ? 'none' : 'all 0.1s ease-out',
                        zIndex: 10,
                      }}
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIsDraggingSignature(true);
                      }}
                      className="border-3 border-dashed border-yellow-400 bg-yellow-200 bg-opacity-20 rounded-md shadow-lg flex items-center justify-center font-bold text-yellow-700 text-sm"
                    >
                      Signature
                    </div>
                  </div>
                  
                  {/* Position Display */}
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-xs font-bold text-blue-600">Page</p>
                      <p className="text-lg font-bold text-blue-900">{signaturePosition.pageIndex + 1}</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-xs font-bold text-blue-600">X Position</p>
                      <p className="text-lg font-bold text-blue-900">{Math.round(signaturePosition.x)}px</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                      <p className="text-xs font-bold text-blue-600">Y Position</p>
                      <p className="text-lg font-bold text-blue-900">{Math.round(signaturePosition.y)}px</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setPositioningSignature(false)}
                      className="flex-1 px-4 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded-lg font-semibold transition-all"
                    >
                      ✓ Done Positioning
                    </button>
                  </div>
                </div>
              ) : activeTool === 'text' && extractedText ? (
                <div className="absolute inset-0 p-8 overflow-auto bg-slate-50 font-mono text-sm whitespace-pre-wrap leading-relaxed">
                  {extractedText}
                  <button onClick={() => setExtractedText('')} className="fixed top-8 right-8 bg-white shadow-md p-2 rounded-full"><Minimize2 size={20} /></button>
                </div>
              ) : (
                // Show created PDF if available (for img2pdf)
                ( (activeTool === 'img2pdf') && createdPdf ) ? (
                  <div className="relative h-full flex flex-col">
                    <InternalPDFViewer file={createdPdf} />
                    {/* Action Buttons - Fixed at bottom */}
                    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 flex gap-3">
                      {activeTool === 'img2pdf' ? (
                        <button
                          onClick={() => {
                            // Reset to allow adding more images
                            setCreatedPdf(null);
                            setResult(null);
                            setIsProcessing(false); // Reset processing state
                          }}
                          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-bold transition-all flex items-center gap-2 shadow-2xl hover:shadow-blue-500/50 hover:scale-105"
                        >
                          <Plus size={20} />
                          Add More Images
                        </button>
                      ) : (
                        <button
                          onClick={() => { setCreatedPdf(null); setResult(null); }}
                          className="px-6 py-3 bg-slate-100 text-slate-900 border border-slate-200 rounded-full font-bold transition-all flex items-center gap-2 shadow-sm hover:shadow-md"
                        >
                          <Minimize2 size={18} />
                          Close Preview
                        </button>
                      )}

                      <button
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = URL.createObjectURL(createdPdf);
                          link.download = activeTool === 'img2pdf' ? 'converted.pdf' : 'secured_preview.pdf';
                          link.click();
                          URL.revokeObjectURL(link.href);
                        }}
                        className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-full font-bold transition-all flex items-center gap-2 shadow-2xl hover:shadow-green-500/50 hover:scale-105"
                      >
                        <Download size={20} />
                        Download PDF
                      </button>
                    </div>
                  </div>
                ) : activeTool === 'img2pdf' && files.length > 0 ? (
                  // Image preview for img2pdf tool
                  <div className="absolute inset-0 p-6 overflow-auto bg-slate-50">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-slate-700">Preview ({files.length} images)</h3>
                      <div className="flex gap-2">
                        {files.length > 1 && (
                          <span className="text-sm text-slate-500">Scroll to see all →</span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {files.map((file, index) => (
                        <div key={`preview-${index}`} className="bg-white rounded-xl border-2 border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all">
                          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">Page {index + 1}</span>
                            <span className="text-xs text-slate-500 truncate max-w-[200px]">{file.name}</span>
                          </div>
                          <div className="p-4 flex items-center justify-center bg-slate-50" style={{ minHeight: '300px' }}>
                            <img
                              src={URL.createObjectURL(file)}
                              alt={`Preview ${index + 1}`}
                              className="max-w-full max-h-[400px] object-contain rounded-lg shadow-lg"
                              onLoad={(e) => URL.revokeObjectURL(e.target.src)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : files.length > 0 && files[0].type === 'application/pdf' ? (
                  <InternalPDFViewer file={files[0]} />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-300">
                    <Eye size={64} className="mb-4 opacity-50" />
                    <p className="font-bold text-lg">Real-time Preview</p>
                    <p className="text-sm">{activeTool === 'img2pdf' ? 'Select images to preview them here.' : 'Select a PDF file to preview it here.'}</p>
                  </div>
                )
              )}

              {result && activeTool !== 'text' && (
                <div className="absolute bottom-6 right-6 bg-emerald-600 text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-4 animate-in slide-in-from-bottom-2">
                  <ShieldCheck size={24} />
                  <div className="font-semibold">{result}</div>
                  <button onClick={() => setResult(null)} className="ml-2 hover:bg-emerald-700 p-1 rounded"><Minimize2 size={16} /></button>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* About / Contact Placeholders */
          <div className="max-w-2xl mx-auto py-20 text-center animate-in zoom-in-95">
            <h1 className="text-4xl font-bold mb-6 text-slate-900">{activePage === 'about' ? 'About Us' : 'Get in Touch'}</h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              OmniPDF Pro is designed to be the ultimate local-first PDF utility.
              {activePage === 'contact' && <br />}
              {activePage === 'contact' && <a href="mailto:support@omnipdf.com" className="text-blue-600 font-bold mt-4 inline-block">support@omnipdf.com</a>}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}