import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { FileActionButtons } from '@/components/FileActionButtons';
import { RenameFileInput } from '@/components/RenameFileInput';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { File } from 'expo-file-system';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const CompressPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [resultFileName, setResultFileName] = useState<string>('');
  const [originalSize, setOriginalSize] = useState<number | null>(null);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);

  const handleFileSelected = async (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setResultUri(null);
    try {
      const info = new File(selectedFile.uri).info();
      setOriginalSize(info.exists && typeof info.size === 'number' ? info.size : selectedFile.size || null);
    } catch {
      setOriginalSize(selectedFile.size || null);
    }
  };

  const handleCompress = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const result = await PDFService.compressPDF(file.uri, file.name);
      setResultUri(result);
      setResultFileName(file.name || 'Compressed PDF.pdf');
      
      const fileInfo = new File(result).info();
      if (fileInfo.exists && typeof fileInfo.size === 'number') {
        setCompressedSize(fileInfo.size);
      }
      
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to compress PDF');
    } finally {
      setProcessing(false);
    }
  };

  const formatSize = (bytes: number | null): string => {
    if (!bytes) return 'Unknown';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  };

  const compressionRatio = originalSize && compressedSize
    ? ((1 - compressedSize / originalSize) * 100).toFixed(1)
    : null;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Compress</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary, marginTop: 8 }]}>{file.name}</Text>
          )}
          {file && (
            <PDFPreview fileUri={file.uri} fileName={file.name} fileSize={originalSize || undefined} />
          )}
        </Card>

        {originalSize && (
          <Card>
            <Text style={[styles.label, { color: colors.text }]}>File Size</Text>
            <View style={styles.sizeContainer}>
              <View>
                <Text style={[styles.sizeLabel, { color: colors.textSecondary }]}>Original</Text>
                <Text style={[styles.sizeValue, { color: colors.text }]}>
                  {formatSize(originalSize)}
                </Text>
              </View>
              {compressedSize && (
                <>
                  <Text style={[styles.arrow, { color: colors.textSecondary }]}>→</Text>
                  <View>
                    <Text style={[styles.sizeLabel, { color: colors.textSecondary }]}>Compressed</Text>
                    <Text style={[styles.sizeValue, { color: colors.success }]}>
                      {formatSize(compressedSize)}
                    </Text>
                  </View>
                </>
              )}
            </View>
            {compressionRatio && (
              <Text style={[styles.ratio, { color: colors.success }]}>
                {compressionRatio}% reduction
              </Text>
            )}
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Compressing PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF compressed successfully!
            </Text>
            <RenameFileInput
              initialFileName={resultFileName}
              onRename={setResultFileName}
              fileExtension="pdf"
            />
            <PDFPreview fileUri={resultUri} fileName={resultFileName} fileSize={compressedSize || undefined} />
            <FileActionButtons fileUri={resultUri} fileName={resultFileName} />
          </Card>
        )}

        <Button
          title="Compress PDF"
          onPress={handleCompress}
          disabled={!file || processing}
          loading={processing}
          style={styles.button}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  fileName: {
    fontSize: 14,
    marginTop: 8,
  },
  sizeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 8,
  },
  sizeLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  sizeValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  arrow: {
    fontSize: 24,
    marginTop: 16,
  },
  ratio: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
  button: {
    marginTop: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
});

