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
import { RenameFileInput } from '@/components/RenameFileInput';
import { PDFPreview } from '@/components/PDFPreview';
import { PDFService } from '@/services/pdfService';
import { PDFFile } from '@/types';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const UnlockPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [password, setPassword] = useState('');
  const [removePassword, setRemovePassword] = useState(false);
  const [resultUri, setResultUri] = useState<string | null>(null);
  const [resultFileName, setResultFileName] = useState<string>('');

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

      // Try to read PDF with password
      try {
        // Note: pdf-lib doesn't support password-protected PDFs directly
        // This would require additional libraries like pdfjs-dist
        // For now, we'll attempt to read it and show appropriate message
        const result = await PDFService.unlockPDF(file.uri, password, file.name);
        setResultUri(result);
        setResultFileName(removePassword ? file.name.replace('.pdf', '_unlocked.pdf') : file.name);
        setProgress(100);
        if (removePassword) {
          setError('Note: Password removal requires additional native modules. The PDF has been saved but decryption is not yet implemented.');
        }
      } catch (err: any) {
        if (err.message?.includes('password') || err.message?.includes('encrypted')) {
          setError('Invalid password or PDF is encrypted. Please check the password and try again.');
        } else {
          throw err;
        }
      }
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
            <Text style={[styles.fileName, { color: colors.textSecondary, marginTop: 8 }]}>{file.name}</Text>
          )}
          {file && (
            <PDFPreview fileUri={file.uri} fileName={file.name} />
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
            <View style={styles.toggleContainer}>
              <Text style={[styles.toggleLabel, { color: colors.text }]}>
                Remove password protection
              </Text>
              <TouchableOpacity
                style={[
                  styles.toggle,
                  { backgroundColor: removePassword ? colors.primary : colors.surface, borderColor: colors.border }
                ]}
                onPress={() => setRemovePassword(!removePassword)}
              >
                <View style={[
                  styles.toggleThumb,
                  { backgroundColor: removePassword ? '#FFFFFF' : colors.textSecondary, left: removePassword ? 20 : 2 }
                ]} />
              </TouchableOpacity>
            </View>
          </Card>
        )}

        {processing && <ProgressBar progress={progress} label="Unlocking PDF..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              PDF {removePassword ? 'unlocked' : 'processed'} successfully!
            </Text>
            <RenameFileInput
              initialFileName={resultFileName}
              onRename={setResultFileName}
              fileExtension="pdf"
            />
            <PDFPreview fileUri={resultUri} fileName={resultFileName} />
            <FileActionButtons fileUri={resultUri} fileName={resultFileName} />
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
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  toggleLabel: {
    fontSize: 14,
    flex: 1,
  },
  toggle: {
    width: 44,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    position: 'relative',
  },
  toggleThumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    position: 'absolute',
    top: 1,
    transition: 'left 0.2s',
  },
});

