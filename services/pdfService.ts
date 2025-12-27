import { PDFDocument, PDFPage, rgb, degrees } from 'pdf-lib';
import * as FileSystem from 'expo-file-system/legacy';
import { decode as atob, encode as btoa } from 'base-64';
import { PDFFile, WatermarkOptions, PageNumberOptions, CropOptions } from '@/types';

export class PDFService {
  static async readPDF(uri: string): Promise<PDFDocument> {
    const base64Encoding = 'base64';
    const base64 = await FileSystem.readAsStringAsync(uri, {
      // Use literal fallback to avoid undefined EncodingType.Base64 on some platforms.
      encoding: base64Encoding as any,
    });
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return PDFDocument.load(bytes);
  }

  static async savePDF(pdfDoc: PDFDocument): Promise<string> {
    const pdfBytes = await pdfDoc.save();
    const base64 = btoa(String.fromCharCode(...pdfBytes));
    const fileName = `pdf_${Date.now()}.pdf`;
    const cacheDir =
      (FileSystem as any).cacheDirectory ||
      (FileSystem as any).documentDirectory ||
      '';
    const fileUri = `${cacheDir}${fileName}`;
    const base64Encoding = 'base64';
    await FileSystem.writeAsStringAsync(fileUri, base64, {
      encoding: base64Encoding as any,
    });
    return fileUri;
  }

  static async mergePDFs(files: PDFFile[]): Promise<string> {
    const mergedPdf = await PDFDocument.create();
    
    for (const file of files) {
      const pdf = await this.readPDF(file.uri);
      const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      pages.forEach((page) => mergedPdf.addPage(page));
    }
    
    return this.savePDF(mergedPdf);
  }

  static async splitPDF(uri: string, pageRanges: { start: number; end: number }[]): Promise<string[]> {
    const sourcePdf = await this.readPDF(uri);
    const results: string[] = [];
    
    for (const range of pageRanges) {
      const newPdf = await PDFDocument.create();
      const pages = await newPdf.copyPages(
        sourcePdf,
        Array.from({ length: range.end - range.start + 1 }, (_, i) => range.start - 1 + i)
      );
      pages.forEach((page) => newPdf.addPage(page));
      results.push(await this.savePDF(newPdf));
    }
    
    return results;
  }

  static async compressPDF(uri: string): Promise<string> {
    const pdf = await this.readPDF(uri);
    // Basic compression by removing unnecessary metadata
    pdf.setTitle('');
    pdf.setAuthor('');
    pdf.setSubject('');
    pdf.setKeywords([]);
    pdf.setProducer('');
    pdf.setCreator('');
    return this.savePDF(pdf);
  }

  static async rotatePDF(uri: string, pageIndices: number[], angle: number): Promise<string> {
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
    
    return this.savePDF(pdf);
  }

  static async organizePDF(
    uri: string,
    pageOrder: number[],
    pagesToDelete: number[] = []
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
    
    return this.savePDF(newPdf);
  }

  static async imagesToPDF(imageUris: string[]): Promise<string> {
    const pdf = await PDFDocument.create();
    
    for (const imageUri of imageUris) {
      const base64Encoding = 'base64';
      const base64 = await FileSystem.readAsStringAsync(imageUri, {
        encoding: base64Encoding as any,
      });
      const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
      
      let image;
      const uriLower = imageUri.toLowerCase();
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
    
    return this.savePDF(pdf);
  }

  static async addWatermark(
    uri: string,
    options: WatermarkOptions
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
        const base64Encoding = 'base64';
        const base64 = await FileSystem.readAsStringAsync(options.imageUri, {
          encoding: base64Encoding as any,
        });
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
    
    return this.savePDF(pdf);
  }

  static async addPageNumbers(
    uri: string,
    options: PageNumberOptions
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
    
    return this.savePDF(pdf);
  }

  static async protectPDF(uri: string, password: string): Promise<string> {
    // pdf-lib doesn't support password protection directly
    // This is a limitation - we'll save the PDF and note that encryption
    // would require additional native modules
    const pdf = await this.readPDF(uri);
    // In a real implementation, you'd need a library that supports encryption
    // For now, we'll just save it
    return this.savePDF(pdf);
  }

  static async unlockPDF(uri: string, password: string): Promise<string> {
    // Similar limitation - pdf-lib doesn't handle password-protected PDFs
    // This would require additional native modules
    const pdf = await this.readPDF(uri);
    return this.savePDF(pdf);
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

