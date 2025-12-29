import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { FileActionButtons } from '@/components/FileActionButtons';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile, PageNumberOptions } from '@/types';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const PageNumbersPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [options, setOptions] = useState<PageNumberOptions>({
    position: 'bottom-center',
    fontSize: 12,
    color: '#000000',
    startFrom: 1,
  });
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
  };

  const handleAddPageNumbers = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const result = await PDFService.addPageNumbers(file.uri, options, file.name);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to add page numbers');
    } finally {
      setProcessing(false);
    }
  };

  const positions = [
    'top-left',
    'top-center',
    'top-right',
    'bottom-left',
    'bottom-center',
    'bottom-right',
  ] as const;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF</Text>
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
              <Text style={[styles.label, { color: colors.text }]}>Position</Text>
              <View style={styles.positionGrid}>
                {positions.map((pos) => (
                  <TouchableOpacity
                    key={pos}
                    style={[
                      styles.positionButton,
                      {
                        backgroundColor: options.position === pos ? colors.primary : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setOptions((prev) => ({ ...prev, position: pos }))}
                  >
                    <Text
                      style={[
                        styles.positionButtonText,
                        { color: options.position === pos ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {pos.replace('-', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>

            <Card>
              <Text style={[styles.label, { color: colors.text }]}>Font Size</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={options.fontSize.toString()}
                onChangeText={(text) =>
                  setOptions((prev) => ({ ...prev, fontSize: parseInt(text) || 12 }))
                }
                keyboardType="numeric"
                placeholder="12"
                placeholderTextColor={colors.textSecondary}
              />
            </Card>

            <Card>
              <Text style={[styles.label, { color: colors.text }]}>Color</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={options.color}
                onChangeText={(color) => setOptions((prev) => ({ ...prev, color }))}
                placeholder="#000000"
                placeholderTextColor={colors.textSecondary}
              />
            </Card>

            <Card>
              <Text style={[styles.label, { color: colors.text }]}>Start From</Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={options.startFrom?.toString() || '1'}
                onChangeText={(text) =>
                  setOptions((prev) => ({ ...prev, startFrom: parseInt(text) || 1 }))
                }
                keyboardType="numeric"
                placeholder="1"
                placeholderTextColor={colors.textSecondary}
              />
            </Card>
          </>
        )}

        {processing && <ProgressBar progress={progress} label="Adding page numbers..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              Page numbers added successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'PDF with Page Numbers.pdf'} />
            <FileActionButtons fileUri={resultUri} fileName={file?.name || 'PDF with Page Numbers.pdf'} />
          </Card>
        )}

        <Button
          title="Add Page Numbers"
          onPress={handleAddPageNumbers}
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
  positionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  positionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 100,
    alignItems: 'center',
  },
  positionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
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

