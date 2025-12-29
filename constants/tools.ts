import { Tool } from '@/types';

export const TOOLS: Tool[] = [
  {
    id: 'merge',
    name: 'Merge PDF',
    description: 'Combine multiple PDFs into one',
    icon: 'FileStack',
    color: '#3B82F6',
  },
  {
    id: 'split',
    name: 'Split PDF',
    description: 'Extract pages from PDF',
    icon: 'Scissors',
    color: '#10B981',
  },
  {
    id: 'compress',
    name: 'Compress PDF',
    description: 'Reduce PDF file size',
    icon: 'Minimize2',
    color: '#F59E0B',
  },
  {
    id: 'rotate',
    name: 'Rotate PDF',
    description: 'Rotate pages in PDF',
    icon: 'RotateCw',
    color: '#8B5CF6',
  },
  {
    id: 'organize',
    name: 'Organize PDF',
    description: 'Delete and reorder pages',
    icon: 'LayoutGrid',
    color: '#EC4899',
  },
  {
    id: 'jpg-to-pdf',
    name: 'JPG to PDF',
    description: 'Convert images to PDF',
    icon: 'Image',
    color: '#06B6D4',
  },
  {
    id: 'pdf-to-jpg',
    name: 'PDF to JPG',
    description: 'Convert PDF pages to images',
    icon: 'FileImage',
    color: '#14B8A6',
  },
  {
    id: 'watermark',
    name: 'Watermark',
    description: 'Add text or image watermark',
    icon: 'Droplet',
    color: '#0EA5E9',
  },
  {
    id: 'page-numbers',
    name: 'Page Numbers',
    description: 'Add page numbers',
    icon: 'Hash',
    color: '#6366F1',
  },
  {
    id: 'crop',
    name: 'Crop PDF',
    description: 'Crop margins from PDF',
    icon: 'Crop',
    color: '#F97316',
  },
  //TODO: Add protect and unlock PDF
  // {
  //   id: 'protect',
  //   name: 'Protect PDF',
  //   description: 'Add password protection',
  //   icon: 'Lock',
  //   color: '#EF4444',
  // },
  // {
  //   id: 'unlock',
  //   name: 'Unlock PDF',
  //   description: 'Remove password protection',
  //   icon: 'Unlock',
  //   color: '#84CC16',
  // },
];

