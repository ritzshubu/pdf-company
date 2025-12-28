import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { PDFFile } from '@/types';

const PDF_MIME_TYPES = ['application/pdf'];

export const prepareLocalPDF = async (asset: DocumentPicker.DocumentPickerAsset): Promise<PDFFile> => {
  const safeName = (asset.name || 'document.pdf').replace(/\s+/g, '_');
  const needsCopy = asset.uri.startsWith('content://') || !asset.uri.startsWith('file://');
  const targetFile = needsCopy ? new File(Paths.cache, `${Date.now()}_${safeName}`) : new File(asset.uri);

  if (needsCopy) {
    const source = new File(asset.uri);
    source.copy(targetFile);
  }

  let size = asset.size;
  if (size == null) {
    try {
      const info = targetFile.info();
      if (info.exists && typeof info.size === 'number') {
        size = info.size;
      }
    } catch {
      // ignore, fallback to undefined
    }
  }

  return {
    uri: targetFile.uri,
    name: safeName,
    size,
  };
};

export const pickPDFs = async (multiple = false): Promise<PDFFile[] | null> => {
  const result = await DocumentPicker.getDocumentAsync({
    type: PDF_MIME_TYPES,
    multiple,
    copyToCacheDirectory: true,
  });

  if (result.canceled || !result.assets) {
    return null;
  }

  const prepared = await Promise.all(result.assets.map(prepareLocalPDF));
  return prepared;
};

export const formatFileSize = (size?: number) => {
  if (size == null || Number.isNaN(size)) return 'Unknown size';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

export const formatOpenedAt = (timestamp?: number) => {
  if (!timestamp) return 'Just now';
  const date = new Date(timestamp);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

