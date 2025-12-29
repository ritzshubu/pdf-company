import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { FileActionButtons } from '@/components/FileActionButtons';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFFile } from '@/types';
import { PDFService } from '@/services/pdfService';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const CropPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [cropValues, setCropValues] = useState({
    top: '0',
    bottom: '0',
    left: '0',
    right: '0',
  });
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setResultUri(null);
    clearError();
  };

  const handleCrop = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    const top = parseInt(cropValues.top, 10) || 0;
    const bottom = parseInt(cropValues.bottom, 10) || 0;
    const left = parseInt(cropValues.left, 10) || 0;
    const right = parseInt(cropValues.right, 10) || 0;

    if ([top, bottom, left, right].some((v) => v < 0)) {
      setError('Crop values cannot be negative');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);
      const result = await PDFService.cropPDF(file.uri, { top, bottom, left, right }, file.name);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to crop PDF');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Crop</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary, marginTop: 8 }]}>{file.name}</Text>
          )}
          {file && (
            <PDFPreview fileUri={file.uri} fileName={file.name} />
          )}
        </Card>

        {file && (
          <Card>
            <Text style={[styles.label, { color: colors.text }]}>Crop Margins (points)</Text>
            <View style={styles.cropContainer}>
              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Top</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                    value={cropValues.top}
                    onChangeText={(text) =>
                      setCropValues((prev) => ({ ...prev, top: text }))
                    }
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Bottom</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                    value={cropValues.bottom}
                    onChangeText={(text) =>
                      setCropValues((prev) => ({ ...prev, bottom: text }))
                    }
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
              </View>
              <View style={styles.inputRow}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Left</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                    value={cropValues.left}
                    onChangeText={(text) =>
                      setCropValues((prev) => ({ ...prev, left: text }))
                    }
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Right</Text>
                  <TextInput
                    style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                    value={cropValues.right}
                    onChangeText={(text) =>
                      setCropValues((prev) => ({ ...prev, right: text }))
                    }
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
              </View>
            </View>
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Cropping PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF cropped successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'Cropped PDF.pdf'} />
            <FileActionButtons fileUri={resultUri} fileName={file?.name || 'Cropped PDF.pdf'} />
          </Card>
        )}

        <Button
          title="Crop PDF"
          onPress={handleCrop}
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
  cropContainer: {
    gap: 12,
    marginTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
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

