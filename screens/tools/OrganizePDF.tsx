import React, { useState, useEffect } from 'react';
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
import { InlinePDFPreview } from '@/components/InlinePDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const OrganizePDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [pageOrder, setPageOrder] = useState('');
  const [pagesToDelete, setPagesToDelete] = useState('');
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [generatingPreview, setGeneratingPreview] = useState(false);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
    setPreviewUri(null);
    setResultUri(null);
    setPageOrder('');
    setPagesToDelete('');
  };

  // Generate preview when page order or deletion changes
  useEffect(() => {
    if (file && (pageOrder.trim() || pagesToDelete.trim())) {
      const generatePreview = async () => {
        try {
          setGeneratingPreview(true);
          const order = pageOrder
            ? pageOrder.split(',').map((n) => parseInt(n.trim())).filter((n) => !isNaN(n) && n > 0)
            : [];
          const toDelete = pagesToDelete
            ? pagesToDelete.split(',').map((n) => parseInt(n.trim()) - 1).filter((n) => !isNaN(n) && n >= 0)
            : [];

          // Only generate preview if we have valid inputs
          if (order.length > 0 || toDelete.length > 0) {
            const preview = await PDFService.organizePDF(file.uri, order, toDelete, file.name);
            setPreviewUri(preview);
          } else {
            setPreviewUri(null);
          }
        } catch (err) {
          console.error('Failed to generate preview:', err);
          setPreviewUri(null);
        } finally {
          setGeneratingPreview(false);
        }
      };

      // Debounce preview generation
      const timer = setTimeout(generatePreview, 800);
      return () => clearTimeout(timer);
    } else if (file && !pageOrder.trim() && !pagesToDelete.trim()) {
      // Show original file if no changes
      setPreviewUri(null);
    }
  }, [file, pageOrder, pagesToDelete]);

  const handleOrganize = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const order = pageOrder
        ? pageOrder.split(',').map((n) => parseInt(n.trim())).filter((n) => !isNaN(n))
        : [];
      const toDelete = pagesToDelete
        ? pagesToDelete.split(',').map((n) => parseInt(n.trim()) - 1).filter((n) => !isNaN(n))
        : [];

      const result = await PDFService.organizePDF(file.uri, order, toDelete, file.name);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to organize PDF');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Organize</Text>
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
              <Text style={[styles.label, { color: colors.text }]}>Page Order (Optional)</Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Enter page numbers separated by commas (e.g., 3,1,2)
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={pageOrder}
                onChangeText={setPageOrder}
                placeholder="1,2,3"
                placeholderTextColor={colors.textSecondary}
              />
            </Card>

            <Card>
              <Text style={[styles.label, { color: colors.text }]}>Pages to Delete (Optional)</Text>
              <Text style={[styles.hint, { color: colors.textSecondary }]}>
                Enter page numbers separated by commas (e.g., 5,10)
              </Text>
              <TextInput
                style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                value={pagesToDelete}
                onChangeText={setPagesToDelete}
                placeholder="5,10"
                placeholderTextColor={colors.textSecondary}
              />
            </Card>

            {previewUri && !generatingPreview && (
              <Card>
                <InlinePDFPreview
                  fileUri={previewUri}
                  fileName={file.name}
                  height={350}
                />
              </Card>
            )}

            {generatingPreview && (
              <Card>
                <Text style={[styles.previewLoading, { color: colors.textSecondary }]}>
                  Generating preview...
                </Text>
              </Card>
            )}
          </>
        )}

        {processing && <ProgressBar progress={progress} label="Organizing PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF organized successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'Organized PDF.pdf'} />
            <FileActionButtons fileUri={resultUri} fileName={file?.name || 'Organized PDF.pdf'} />
          </Card>
        )}

        <Button
          title="Organize PDF"
          onPress={handleOrganize}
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
  hint: {
    fontSize: 12,
    marginBottom: 8,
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
  previewLoading: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
    padding: 16,
  },
});

