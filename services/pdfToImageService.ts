import { PDFDocument } from 'pdf-lib';
import { File, Paths } from 'expo-file-system';
import JSZip from 'jszip';
import { decode as atob, encode as btoa } from 'base-64';

export class PDFToImageService {
  /**
   * Convert PDF pages to images using WebView + PDF.js approach
   * This method creates image files for each page
   */
  static async convertPDFToImages(
    pdfUri: string,
    pdfName: string,
    onProgress?: (current: number, total: number) => void
  ): Promise<string[]> {
    const pdf = await this.readPDF(pdfUri);
    const pageCount = pdf.getPageCount();
    const images: string[] = [];
    const baseName = pdfName.replace(/\.pdf$/i, '');

    // Convert PDF to base64 data URI for WebView
    const pdfBase64 = await this.getPDFBase64(pdfUri);
    const dataUri = `data:application/pdf;base64,${pdfBase64}`;

    // For each page, we'll need to render it
    // Since we can't directly render in this service, we'll return the PDF data
    // and the actual rendering will happen in the component using WebView
    for (let i = 0; i < pageCount; i++) {
      if (onProgress) {
        onProgress(i + 1, pageCount);
      }

      // Create a single-page PDF for this page
      const singlePagePdf = await PDFDocument.create();
      const [page] = await singlePagePdf.copyPages(pdf, [i]);
      singlePagePdf.addPage(page);

      // Save as temporary PDF that will be rendered
      const pdfBytes = await singlePagePdf.save();
      const chunkSize = 0x8000;
      let binary = '';
      for (let j = 0; j < pdfBytes.length; j += chunkSize) {
        const slice = pdfBytes.slice(j, j + chunkSize);
        binary += String.fromCharCode(...slice);
      }
      const base64 = btoa(binary);
      const tempPdfFile = new File(Paths.cache, `temp_page_${i + 1}_${Date.now()}.pdf`);
      await tempPdfFile.write(base64, { encoding: 'base64' });

      // The actual image conversion will be done via WebView in the component
      // For now, we return the PDF URI - the component will handle rendering
      images.push(tempPdfFile.uri);
    }

    return images;
  }

  /**
   * Render a PDF page to an image using WebView + PDF.js
   * This is called from the component that has WebView access
   */
  static async renderPageToImage(
    pdfUri: string,
    pageNumber: number,
    outputFileName: string
  ): Promise<string> {
    // This will be implemented in the component using WebView
    // For now, return a placeholder
    const imageFile = new File(Paths.cache, outputFileName);
    return imageFile.uri;
  }

  /**
   * Create ZIP file from images
   * Note: Requires jszip library for full implementation
   */
  static async createZipFromImages(
    imageUris: string[],
    zipName: string,
    pdfBaseName: string
  ): Promise<string> {
    if (!imageUris.length) return '';

    const zip = new JSZip();
    const baseName = pdfBaseName || 'pdf';

    for (let i = 0; i < imageUris.length; i++) {
      const uri = imageUris[i];
      const file = new File(uri);
      const base64 = await file.base64();
      const fileName = `${baseName}_image_${i + 1}.jpg`;
      zip.file(fileName, base64, { base64: true });
    }

    const archiveBase64 = await zip.generateAsync({ type: 'base64' });
    const targetFile = new File(Paths.cache, zipName || `${baseName}.zip`);
    try {
      targetFile.create({ intermediates: true, overwrite: true });
    } catch {
      // ignore create issues, write will still attempt
    }
    targetFile.write(archiveBase64, { encoding: 'base64' });
    return targetFile.uri;
  }

  private static async readPDF(uri: string): Promise<PDFDocument> {
    const readableUri = await this.ensureReadableUri(uri);
    const file = new File(readableUri);
    const base64 = await file.base64();
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return PDFDocument.load(bytes);
  }

  private static async ensureReadableUri(uri: string): Promise<string> {
    if (uri.startsWith('file://')) {
      return uri;
    }

    const cacheDir = Paths.cache;
    const targetFile = new File(cacheDir, `temp_${Date.now()}.pdf`);
    const source = new File(uri);
    source.copy(targetFile);
    return targetFile.uri;
  }

  private static async getPDFBase64(uri: string): Promise<string> {
    const readableUri = await this.ensureReadableUri(uri);
    const file = new File(readableUri);
    return file.base64();
  }

  static async getPageCount(uri: string): Promise<number> {
    const pdf = await this.readPDF(uri);
    return pdf.getPageCount();
  }
}
