import { PDFDocument, rgb, degrees } from 'pdf-lib';
import {
  File,
  Paths,
} from 'expo-file-system';
import { decode as atob, encode as btoa } from 'base-64';
import { PDFFile, WatermarkOptions, PageNumberOptions, CropOptions } from '@/types';
import { generateOutputFileName } from '@/utils/files';

export class PDFService {
  private static base64Encoding() {
    // New FS API supports string literal encodings; use base64 explicitly.
    return 'base64' as const;
  }

  private static async readBase64(uri: string): Promise<string> {
    const file = new File(uri);
    return file.base64();
  }

  private static async writeBase64(file: File, base64: string): Promise<void> {
    // Ensure path exists (create will overwrite when flagged)
    try {
      file.create({ intermediates: true, overwrite: true });
    } catch (err) {
      // If create fails because parent exists or other benign reasons, continue to write
      console.warn('File.create warning, continuing to write', err);
    }
    file.write(base64, { encoding: this.base64Encoding() });
  }

  /**
   * Ensure the provided uri is readable by the FileSystem API.
   * - Downloads remote URLs to cache
   * - Copies content:// uris to cache (common on Android)
   * - Returns the original path for file:// uris
   */
  private static async ensureReadableUri(
    uri: string,
    desiredName = 'document.pdf'
  ): Promise<string> {
    const cacheDir = Paths.cache;
    const safeName = desiredName.replace(/\s+/g, '_');

    // Already a local file path we can consume
    if (uri.startsWith('file://')) {
      return uri;
    }

    const targetFile = new File(cacheDir, `${Date.now()}_${safeName}`);

    if (uri.startsWith('http://') || uri.startsWith('https://')) {
      await File.downloadFileAsync(uri, targetFile, { idempotent: true });
      return targetFile.uri;
    }

    // Fallback: copy the content uri into cache (content:// on Android)
    const source = new File(uri);
    source.copy(targetFile);
    return targetFile.uri;
  }

  private static safeFileNameFromUri(uri: string, fallback = 'document.pdf') {
    try {
      const last = uri.split('/').pop();
      if (!last) return fallback;
      // Strip query params/fragments
      return last.split('?')[0].split('#')[0] || fallback;
    } catch {
      return fallback;
    }
  }

  static async readPDF(uri: string): Promise<PDFDocument> {
    const readableUri = await this.ensureReadableUri(
      uri,
      this.safeFileNameFromUri(uri)
    );
    const base64 = await this.readBase64(readableUri);
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return PDFDocument.load(bytes);
  }

  static async savePDF(pdfDoc: PDFDocument, fileName?: string): Promise<string> {
    const pdfBytes = await pdfDoc.save();
    // Convert to base64 in chunks to avoid call stack overflow on large PDFs
    const chunkSize = 0x8000;
    let binary = '';
    for (let i = 0; i < pdfBytes.length; i += chunkSize) {
      const slice = pdfBytes.slice(i, i + chunkSize);
      binary += String.fromCharCode(...slice);
    }
    const base64 = btoa(binary);
    const safeFileName = fileName ? fileName.replace(/\s+/g, '_') : `pdf_${Date.now()}.pdf`;
    const targetFile = new File(Paths.cache, safeFileName);
    await this.writeBase64(targetFile, base64);
    return targetFile.uri;
  }

  static async mergePDFs(files: PDFFile[]): Promise<string> {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of files) {
      const pdf = await this.readPDF(file.uri);
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      pages.forEach((page) => mergedPdf.addPage(page));
    }
    
    const originalName = files[0]?.name || 'document.pdf';
    const outputFileName = generateOutputFileName(originalName, 'merge');
    return this.savePDF(mergedPdf, outputFileName);
  }

  static async splitPDF(uri: string, pageRanges: { start: number; end: number }[], originalFileName?: string): Promise<string[]> {
    const sourcePdf = await this.readPDF(uri);
    const results: string[] = [];
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    
    for (let i = 0; i < pageRanges.length; i++) {
      const range = pageRanges[i];
      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(
        sourcePdf,
        Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start - 1 + i)
      );
      pages.forEach((page) => newPdf.addPage(page));
      const outputFileName = generateOutputFileName(baseName, `split-${i + 1}`);
      results.push(await this.savePDF(newPdf, outputFileName));
    }
    
    return results;
  }

  static async compressPDF(uri: string, originalFileName?: string): Promise<string> {
    const pdf = await this.readPDF(uri);
    // Basic compression by removing unnecessary metadata
    pdf.setTitle('');
    pdf.setAuthor('');
    pdf.setSubject('');
    pdf.setKeywords([]);
    pdf.setProducer('');
    pdf.setCreator('');
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'compress');
    return this.savePDF(pdf, outputFileName);
  }

  static async rotatePDF(uri: string, pageIndices: number[], angle: number, originalFileName?: string): Promise<string> {
    const pdf = await this.readPDF(uri);
    const pages = pdf.getPages();
    
    // If pageIndices is empty or contains all pages, rotate all pages
    if (pageIndices.length === 0 || pageIndices.length >= pages.length) {
      pages.forEach((page) => {
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + angle));
      });
    } else {
      pageIndices.forEach((index) => {
        if (pages[index]) {
          const currentRotation = pages[index].getRotation().angle;
          pages[index].setRotation(degrees(currentRotation + angle));
        }
      });
    }
    
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'rotate');
    return this.savePDF(pdf, outputFileName);
  }

  static async organizePDF(
    uri: string,
    pageOrder: number[],
    pagesToDelete: number[] = [],
    originalFileName?: string
  ): Promise<string> {
    const sourcePdf = await this.readPDF(uri);
    const newPdf = await PDFDocument.create();
    const totalPages = sourcePdf.getPageCount();
    
    const pagesToKeep = pageOrder.filter((pageNum) => !pagesToDelete.includes(pageNum - 1));
    
    for (const pageNum of pagesToKeep) {
      if (pageNum > 0 && pageNum <= totalPages) {
        const [page] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
        newPdf.addPage(page);
      }
    }
    
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'organize');
    return this.savePDF(newPdf, outputFileName);
  }

  static async imagesToPDF(imageUris: string[], originalFileName?: string): Promise<string> {
    const pdf = await PDFDocument.create();
    
    for (const imageUri of imageUris) {
      const readableUri = await this.ensureReadableUri(
        imageUri,
        this.safeFileNameFromUri(imageUri, 'image')
      );
      const base64 = await this.readBase64(readableUri);
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      
      let image;
      const uriLower = readableUri.toLowerCase();
      // Try PNG first if extension suggests PNG, otherwise try JPG
      try {
        if (uriLower.includes('.png') || uriLower.includes('png')) {
          image = await pdf.embedPng(bytes);
        } else {
          image = await pdf.embedJpg(bytes);
        }
      } catch (error) {
        // If PNG fails, try JPG
        try {
          image = await pdf.embedJpg(bytes);
        } catch (jpgError) {
          // If both fail, try PNG again (might be PNG without extension)
          image = await pdf.embedPng(bytes);
        }
      }
      
      const page = pdf.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });
    }
    
    const baseName = originalFileName || 'imagesToPDF';
    const outputFileName = baseName.endsWith('.pdf') ? baseName : `${baseName}.pdf`;
    return this.savePDF(pdf, outputFileName);
  }

  static async addWatermark(
    uri: string,
    options: WatermarkOptions,
    originalFileName?: string
  ): Promise<string> {
    const pdf = await this.readPDF(uri);
    const pages = pdf.getPages();
    
    for (const page of pages) {
      const { width, height } = page.getSize();
      
      if (options.text) {
        const fontSize = options.fontSize || 24;
        const color = options.color || '#000000';
        const [r, g, b] = this.hexToRgb(color);
        
        let x = width / 2;
        let y = height / 2;
        
        switch (options.position) {
          case 'top-left':
            x = fontSize;
            y = height - fontSize;
            break;
          case 'top-right':
            x = width - fontSize * options.text.length * 0.6;
            y = height - fontSize;
            break;
          case 'bottom-left':
            x = fontSize;
            y = fontSize;
            break;
          case 'bottom-right':
            x = width - fontSize * options.text.length * 0.6;
            y = fontSize;
            break;
        }
        
        page.drawText(options.text, {
          x,
          y,
          size: fontSize,
          color: rgb(r, g, b),
          opacity: options.opacity,
          rotate: degrees(options.rotation),
        });
      } else if (options.imageUri) {
        const readableUri = await this.ensureReadableUri(
          options.imageUri,
          this.safeFileNameFromUri(options.imageUri, 'watermark.png')
        );
        const base64 = await this.readBase64(readableUri);
        const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
        const image = await pdf.embedPng(bytes);
        
        let x = (width - image.width) / 2;
        let y = (height - image.height) / 2;
        
        switch (options.position) {
          case 'top-left':
            x = 0;
            y = height - image.height;
            break;
          case 'top-right':
            x = width - image.width;
            y = height - image.height;
            break;
          case 'bottom-left':
            x = 0;
            y = 0;
            break;
          case 'bottom-right':
            x = width - image.width;
            y = 0;
            break;
        }
        
        page.drawImage(image, {
          x,
          y,
          width: image.width,
          height: image.height,
          opacity: options.opacity,
          rotate: degrees(options.rotation),
        });
      }
    }
    
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'watermark');
    return this.savePDF(pdf, outputFileName);
  }

  static async addPageNumbers(
    uri: string,
    options: PageNumberOptions,
    originalFileName?: string
  ): Promise<string> {
    const pdf = await this.readPDF(uri);
    const pages = pdf.getPages();
    const [r, g, b] = this.hexToRgb(options.color);
    const startFrom = options.startFrom || 1;
    
    pages.forEach((page, index) => {
      const { width, height } = page.getSize();
      const pageNumber = (index + startFrom).toString();
      
      let x = width / 2;
      let y = options.position.includes('top') ? height - 20 : 20;
      
      if (options.position.includes('left')) {
        x = 20;
      } else if (options.position.includes('right')) {
        x = width - 20;
      }
      
      page.drawText(pageNumber, {
        x,
        y,
        size: options.fontSize,
        color: rgb(r, g, b),
      });
    });
    
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'page-numbers');
    return this.savePDF(pdf, outputFileName);
  }

  static async protectPDF(uri: string, password: string, originalFileName?: string): Promise<string> {
    // pdf-lib doesn't support password protection directly
    // This is a limitation - we'll save the PDF and note that encryption
    // would require additional native modules
    const pdf = await this.readPDF(uri);
    // In a real implementation, you'd need a library that supports encryption
    // For now, we'll just save it
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'protect');
    return this.savePDF(pdf, outputFileName);
  }

  static async unlockPDF(uri: string, password: string, originalFileName?: string): Promise<string> {
    // Similar limitation - pdf-lib doesn't handle password-protected PDFs
    // This would require additional native modules
    const pdf = await this.readPDF(uri);
    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'unlock');
    return this.savePDF(pdf, outputFileName);
  }

  static async cropPDF(uri: string, options: CropOptions, originalFileName?: string): Promise<string> {
    const sourcePdf = await this.readPDF(uri);
    const croppedPdf = await PDFDocument.create();
    const pages = sourcePdf.getPages();

    for (const page of pages) {
      const { width, height } = page.getSize();
      const left = Math.max(0, options.left);
      const right = Math.max(0, options.right);
      const top = Math.max(0, options.top);
      const bottom = Math.max(0, options.bottom);

      const cropWidth = Math.max(10, width - left - right);
      const cropHeight = Math.max(10, height - top - bottom);

      const [embeddedPage] = await croppedPdf.embedPages(
        [page],
        [
          {
            // Bounding box to "crop" the original page
            left,
            right: width - right,
            top: height - top,
            bottom,
          },
        ]
      );

      const newPage = croppedPdf.addPage([cropWidth, cropHeight]);
      newPage.drawPage(embeddedPage, {
        x: -left,
        y: -bottom,
      });
    }

    const baseName = originalFileName || this.safeFileNameFromUri(uri);
    const outputFileName = generateOutputFileName(baseName, 'crop');
    return this.savePDF(croppedPdf, outputFileName);
  }

  static async getPageCount(uri: string): Promise<number> {
    const pdf = await this.readPDF(uri);
    return pdf.getPageCount();
  }

  private static hexToRgb(hex: string): [number, number, number] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? [
          parseInt(result[1], 16) / 255,
          parseInt(result[2], 16) / 255,
          parseInt(result[3], 16) / 255,
        ]
      : [0, 0, 0];
  }
}

