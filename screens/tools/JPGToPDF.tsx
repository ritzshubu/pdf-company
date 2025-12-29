import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { ImagePicker } from '@/components/ImagePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { FileActionButtons } from '@/components/FileActionButtons';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFService } from '@/services/pdfService';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const JPGToPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [images, setImages] = useState<string[]>([]);
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleConvert = async () => {
    if (images.length === 0) {
      setError('Please select at least one image');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      // Use default name
      const result = await PDFService.imagesToPDF(images, 'imagesToPDF');
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to convert images to PDF');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select Images</Text>
          <ImagePicker images={images} onImagesChange={setImages} maxImages={20} />
          {images.length > 0 && !resultUri && (
            <Text style={[styles.hint, { color: colors.textSecondary, marginTop: 8 }]}>
              {images.length} image(s) selected
            </Text>
          )}
        </Card>

        {processing && <ProgressBar progress={progress} label="Converting to PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF created successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName="imagesToPDF.pdf" />
            <FileActionButtons fileUri={resultUri} fileName="imagesToPDF.pdf" />
          </Card>
        )}

        <Button
          title="Convert to PDF"
          onPress={handleConvert}
          disabled={images.length === 0 || processing}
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
  hint: {
    fontSize: 12,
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

