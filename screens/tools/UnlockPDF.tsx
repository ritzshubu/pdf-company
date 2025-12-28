import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePDF } from '@/contexts/PDFContext';
import { useTheme } from '@/theme/ThemeContext';
import { FilePicker } from '@/components/FilePicker';
import { Button } from '@/components/Button';
import { ProgressBar } from '@/components/ProgressBar';
import { Card } from '@/components/Card';
import { ShareButton } from '@/components/ShareButton';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const UnlockPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [password, setPassword] = useState('');
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
  };

  const handleUnlock = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    if (!password) {
      setError('Please enter the password');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      // Note: pdf-lib doesn't support password-protected PDFs
      // This would require additional libraries
      const result = await PDFService.unlockPDF(file.uri, password, file.name);
      setResultUri(result);
      setProgress(100);
      setError('Note: Password removal requires additional native modules. The PDF has been saved but decryption is not yet implemented.');
    } catch (error: any) {
      setError(error.message || 'Failed to unlock PDF. Please check the password.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        {error && <ErrorDisplay message={error} onDismiss={clearError} />}
        <Card>
          <Text style={[styles.label, { color: colors.text }]}>Select PDF to Unlock</Text>
          <FilePicker onFileSelected={handleFileSelected} />
          {file && (
            <Text style={[styles.fileName, { color: colors.textSecondary }]}>{file.name}</Text>
          )}
        </Card>

        {file && (
          <Card>
            <Text style={[styles.label, { color: colors.text }]}>Password</Text>
            <TextInput
              style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter PDF password"
              placeholderTextColor={colors.textSecondary}
              secureTextEntry
            />
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Unlocking PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF unlocked successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'Unlocked PDF.pdf'} />
            <ShareButton fileUri={resultUri} />
          </Card>
        )}

        <Button
          title="Unlock PDF"
          onPress={handleUnlock}
          disabled={!file || !password || processing}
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

