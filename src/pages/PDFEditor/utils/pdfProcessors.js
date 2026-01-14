/**
 * PDFji - Advanced PDF Processing Utilities
 * Wrapper functions for PDF.js and pdf-lib operations
 */

// Helper to check if libraries are loaded
const checkLibs = () => {
    if (!window.PDFLib || !window.pdfjsLib) {
        throw new Error("PDF libraries not yet loaded");
    }
    return {
        PDFDocument: window.PDFLib.PDFDocument,
        rgb: window.PDFLib.rgb,
        degrees: window.PDFLib.degrees,
        StandardFonts: window.PDFLib.StandardFonts,
        pdfjs: window.pdfjsLib
    };
};

/**
 * Extract text from a PDF file
 * @param {File} file - PDF file object
 * @returns {Promise<string>} - Extracted text content
 */
export const extractText = async (file) => {
    const { pdfjs } = checkLibs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    let fullText = '';

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += `--- Page ${i} ---\n${pageText}\n\n`;
    }

    return fullText;
};

/**
 * Render a page of a PDF file to a canvas
 * @param {File} file - PDF file object
 * @param {number} pageNumber - 1-based page number
 * @param {number} scale - Render scale
 * @returns {Promise<string>} - Data URL of the rendered page image
 */
export const renderPageToImage = async (file, pageNumber, scale = 1.5) => {
    const { pdfjs } = checkLibs();
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const page = await pdf.getPage(pageNumber);

    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    await page.render({
        canvasContext: context,
        viewport: viewport
    }).promise;

    return canvas.toDataURL('image/jpeg', 0.8);
};

/**
 * Add a textual watermark to all pages
 * @param {File} file - PDF file object
 * @param {string} text - Watermark text
 * @param {object} options - { opacity, size, color, rotation }
 * @returns {Promise<Uint8Array>} - Modified PDF bytes
 */
export const addWatermark = async (file, text, options = {}) => {
    const { PDFDocument, rgb, degrees, StandardFonts } = checkLibs();
    const {
        opacity = 0.3,
        size = 50,
        color = rgb(0.5, 0.5, 0.5),
        rotation = -45
    } = options;

    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pages = pdfDoc.getPages();
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    pages.forEach(page => {
        const { width, height } = page.getSize();
        page.drawText(text, {
            x: width / 2 - (size * text.length) / 4, // Rough centering
            y: height / 2,
            size,
            font,
            color,
            opacity,
            rotate: degrees(rotation),
        });
    });

    return await pdfDoc.save();
};

/**
 * Reorder pages in a PDF
 * @param {File} file - PDF file object
 * @param {number[]} newOrder - Array of 0-based page indices in new order
 * @returns {Promise<Uint8Array>}
 */
export const reorderPages = async (file, newOrder) => {
    const { PDFDocument } = checkLibs();
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    // Create a new document to hold the reordered pages
    const newPdf = await PDFDocument.create();

    // Copy pages in the new order
    const copiedPages = await newPdf.copyPages(pdfDoc, newOrder);
    copiedPages.forEach(page => newPdf.addPage(page));

    return await newPdf.save();
};

/**
 * Split PDF into individual files/pages
 * @param {File} file 
 * @returns {Promise<Array<{name: string, blob: Blob}>>}
 */
export const splitPDF = async (file) => {
    const { PDFDocument } = checkLibs();
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const pageCount = pdfDoc.getPageCount();

    const resultFiles = [];

    for (let i = 0; i < pageCount; i++) {
        const newDoc = await PDFDocument.create();
        const [page] = await newDoc.copyPages(pdfDoc, [i]);
        newDoc.addPage(page);
        const pdfBytes = await newDoc.save();
        resultFiles.push({
            name: `${file.name.replace('.pdf', '')}_page_${i + 1}.pdf`,
            blob: new Blob([pdfBytes], { type: 'application/pdf' })
        });
    }

    return resultFiles;
};

/**
 * Get Total Page Count (fast check)
 */
export const getPageCount = async (file) => {
    const { PDFDocument } = checkLibs();
    const arrayBuffer = await file.arrayBuffer();
    // Use pdf-lib for faster header reading if possible, else full load
    // pdf-lib load is reasonably fast
    const pdfDoc = await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
    return pdfDoc.getPageCount();
};
