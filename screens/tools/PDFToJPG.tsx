import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { PDFFile } from '@/types';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const PDFToJPG: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [converted, setConverted] = useState(false);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setConverted(false);
  };

  const handleConvert = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      // Note: pdf-lib doesn't support rendering PDF pages as images directly
      // This would require additional native modules like react-native-pdf-renderer
      // For now, we'll show a message that this feature needs additional setup
      setError('PDF to JPG conversion requires additional native modules. This feature is coming soon.');
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to convert PDF to images');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Convert</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary }]}>{file.name}</Text>
          )}
        </Card>

        {processing && <ProgressBar progress={progress} label="Converting PDF to images..." />}

        {converted && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              Images saved to gallery!
            </Text>
          </Card>
        )}

        <Button
          title="Convert to Images"
          onPress={handleConvert}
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
  button: {
    marginTop: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
});

