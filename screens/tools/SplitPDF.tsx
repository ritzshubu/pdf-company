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
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const SplitPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pageRange, setPageRange] = useState({ start: '1', end: '1' });
  const [resultUris, setResultUris] = useState<string[]>([]);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
  };

  const handleSplit = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    const start = parseInt(pageRange.start);
    const end = parseInt(pageRange.end);

    if (isNaN(start) || isNaN(end) || start < 1 || end < start) {
      setError('Invalid page range');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const totalPages = await PDFService.getPageCount(file.uri);
      if (end > totalPages) {
        setError(`Page range exceeds document length (${totalPages} pages)`);
        setProcessing(false);
        return;
      }

      const results = await PDFService.splitPDF(file.uri, [{ start, end }], file.name);
      setResultUris(results);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to split PDF');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Split</Text>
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
            <Text style={[styles.label, { color: colors.text }]}>Page Range</Text>
            <View style={styles.rangeContainer}>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>From</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  value={pageRange.start}
                  onChangeText={(text) => setPageRange((prev) => ({ ...prev, start: text }))}
                  keyboardType="numeric"
                  placeholder="1"
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>To</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  value={pageRange.end}
                  onChangeText={(text) => setPageRange((prev) => ({ ...prev, end: text }))}
                  keyboardType="numeric"
                  placeholder="1"
                />
              </View>
            </View>
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Splitting PDF..." />}

        {resultUris.length > 0 && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF split successfully!
            </Text>
            {resultUris.map((uri, index) => (
              <React.Fragment key={index}>
                <PDFPreview fileUri={uri} fileName={`Split PDF ${index + 1}.pdf`} />
                <FileActionButtons fileUri={uri} fileName={`Split PDF ${index + 1}.pdf`} />
              </React.Fragment>
            ))}
          </Card>
        )}

        <Button
          title="Split PDF"
          onPress={handleSplit}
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
  rangeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  inputContainer: {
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

