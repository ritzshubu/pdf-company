import React, { useState } from 'react';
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
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { X, GripVertical } from 'lucide-react-native';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const MergePDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleFileSelected = (file: PDFFile) => {
    setFiles((prev) => [...prev, file]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Please select at least 2 PDFs to merge');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const result = await PDFService.mergePDFs(files);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to merge PDFs');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDFs to Merge</Text>
          <FilePicker onFileSelected={handleFileSelected} multiple={true} />
        </Card>

        {files.length > 0 && (
          <Card style={styles.filesCard}>
            <Text style={[styles.label, { color: colors.text }]}>
              Selected Files ({files.length})
            </Text>
            {files.map((file, index) => (
              <View
                key={index}
                style={[styles.fileItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <GripVertical size={20} color={colors.textSecondary} />
                <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
                  {file.name}
                </Text>
                <TouchableOpacity onPress={() => removeFile(index)}>
                  <X size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
            ))}
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Merging PDFs..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDFs merged successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName="Merged PDF.pdf" />
            <FileActionButtons fileUri={resultUri} fileName="Merged PDF.pdf" />
          </Card>
        )}

        <Button
          title="Merge PDFs"
          onPress={handleMerge}
          disabled={files.length < 2 || processing}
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
  filesCard: {
    marginTop: 8,
  },
  fileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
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

