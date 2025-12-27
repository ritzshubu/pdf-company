import React, { createContext, useContext, useState, ReactNode } from 'react';
import * as FileSystem from 'expo-file-system';
import { PDFFile } from '@/types';

interface PDFContextType {
  currentFile: PDFFile | null;
  setCurrentFile: (file: PDFFile | null) => void;
  processing: boolean;
  setProcessing: (processing: boolean) => void;
  progress: number;
  setProgress: (progress: number) => void;
  error: string | null;
  setError: (error: string | null) => void;
  clearError: () => void;
  cleanupTempFiles: () => Promise<void>;
}

const PDFContext = createContext<PDFContextType | undefined>(undefined);

export const PDFProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentFile, setCurrentFile] = useState<PDFFile | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [tempFiles, setTempFiles] = useState<string[]>([]);

  const cleanupTempFiles = async () => {
    try {
      for (const fileUri of tempFiles) {
        try {
          const fileInfo = await FileSystem.getInfoAsync(fileUri);
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(fileUri, { idempotent: true });
          }
        } catch (err) {
          console.warn('Failed to delete temp file:', fileUri);
        }
      }
      setTempFiles([]);
    } catch (err) {
      console.warn('Cleanup error:', err);
    }
  };

  const clearError = () => setError(null);

  return (
    <PDFContext.Provider
      value={{
        currentFile,
        setCurrentFile,
        processing,
        setProcessing,
        progress,
        setProgress,
        error,
        setError,
        clearError,
        cleanupTempFiles,
      }}
    >
      {children}
    </PDFContext.Provider>
  );
};

export const usePDF = () => {
  const context = useContext(PDFContext);
  if (!context) {
    throw new Error('usePDF must be used within PDFProvider');
  }
  return context;
};

