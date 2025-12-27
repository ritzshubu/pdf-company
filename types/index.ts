export interface PDFFile {
  uri: string;
  name: string;
  size?: number;
}

export interface PDFPage {
  pageNumber: number;
  rotation?: number;
}

export interface WatermarkOptions {
  text?: string;
  imageUri?: string;
  opacity: number;
  position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  rotation: number;
  fontSize?: number;
  color?: string;
}

export interface PageNumberOptions {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'bottom-center' | 'top-center';
  fontSize: number;
  color: string;
  startFrom?: number;
}

export interface CropOptions {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export type ToolId = 
  | 'merge'
  | 'split'
  | 'compress'
  | 'rotate'
  | 'organize'
  | 'jpg-to-pdf'
  | 'pdf-to-jpg'
  | 'watermark'
  | 'page-numbers'
  | 'crop'
  | 'protect'
  | 'unlock';

export interface Tool {
  id: ToolId;
  name: string;
  description: string;
  icon: string;
  color: string;
}

