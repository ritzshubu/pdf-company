import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { ImagePicker } from '@/components/ImagePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { ShareButton } from '@/components/ShareButton';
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

      // Use first image name or default
      const firstImageName = images[0] ? images[0].split('/').pop()?.replace(/\.[^/.]+$/, '') || 'images' : 'images';
      const result = await PDFService.imagesToPDF(images, firstImageName);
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
          {images.length > 0 && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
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
            <PDFPreview fileUri={resultUri} fileName="Converted PDF.pdf" />
            <ShareButton fileUri={resultUri} />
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

