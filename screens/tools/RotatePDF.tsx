import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { FileActionButtons } from '@/components/FileActionButtons';
import { PDFPreview } from '@/components/PDFPreview';
import { InlinePDFPreview } from '@/components/InlinePDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { RotateCw } from 'lucide-react-native';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const RotatePDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [rotation, setRotation] = useState(90);
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [generatingPreview, setGeneratingPreview] = useState(false);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setPreviewUri(null);
    setResultUri(null);
  };

  // Generate preview when rotation changes
  useEffect(() => {
    if (file && rotation) {
      const generatePreview = async () => {
        try {
          setGeneratingPreview(true);
          const preview = await PDFService.rotatePDF(file.uri, [], rotation, file.name);
          setPreviewUri(preview);
        } catch (err) {
          console.error('Failed to generate preview:', err);
        } finally {
          setGeneratingPreview(false);
        }
      };

      // Debounce preview generation
      const timer = setTimeout(generatePreview, 500);
      return () => clearTimeout(timer);
    }
  }, [file, rotation]);

  const handleRotate = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      // Rotate all pages (empty array means rotate all)
      const result = await PDFService.rotatePDF(file.uri, [], rotation, file.name);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to rotate PDF');
    } finally {
      setProcessing(false);
    }
  };

  const rotations = [
    { angle: 90, label: '90°' },
    { angle: 180, label: '180°' },
    { angle: 270, label: '270°' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Rotate</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary, marginTop: 8 }]}>{file.name}</Text>
          )}
          {file && (
            <PDFPreview fileUri={file.uri} fileName={file.name} />
          )}
        </Card>

        {file && (
          <>
            <Card>
              <Text style={[styles.label, { color: colors.text }]}>Rotation Angle</Text>
              <View style={styles.rotationContainer}>
                {rotations.map((rot) => (
                  <TouchableOpacity
                    key={rot.angle}
                    style={[
                      styles.rotationButton,
                      {
                        backgroundColor: rotation === rot.angle ? colors.primary : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setRotation(rot.angle)}
                  >
                    <RotateCw
                      size={24}
                      color={rotation === rot.angle ? '#FFFFFF' : colors.text}
                    />
                    <Text
                      style={[
                        styles.rotationLabel,
                        { color: rotation === rot.angle ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {rot.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            {previewUri && !generatingPreview && !resultUri && (
              <Card>
                <InlinePDFPreview
                  fileUri={previewUri}
                  fileName={file.name}
                  height={350}
                />
              </Card>
            )}

            {generatingPreview && !resultUri && (
              <Card>
                <Text style={[styles.previewLoading, { color: colors.textSecondary }]}>
                  Generating preview...
                </Text>
              </Card>
            )}
          </>
        )}

        {processing && <ProgressBar progress={progress} label="Rotating PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF rotated successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'Rotated PDF.pdf'} />
            <FileActionButtons fileUri={resultUri} fileName={file?.name || 'Rotated PDF.pdf'} />
          </Card>
        )}

        <Button
          title="Rotate PDF"
          onPress={handleRotate}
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
  rotationContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  rotationButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  rotationLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    marginTop: 8,
  },
  successText: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  previewLoading: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    padding: 16,
  },
});

