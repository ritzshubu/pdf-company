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
import { PDFFile, WatermarkOptions } from '@/types';
import * as DocumentPicker from 'expo-document-picker';
import { ErrorDisplay } from '@/components/ErrorDisplay';

export const WatermarkPDF: React.FC = () => {
  const { colors } = useTheme();
  const { processing, setProcessing, progress, setProgress, error, setError, clearError } = usePDF();
  const [file, setFile] = useState<PDFFile | null>(null);
  const [watermarkType, setWatermarkType] = useState<'text' | 'image'>('text');
  const [options, setOptions] = useState<WatermarkOptions>({
    text: '',
    imageUri: undefined,
    opacity: 0.5,
    position: 'center',
    rotation: 0,
    fontSize: 24,
    color: '#000000',
  });
  const [resultUri, setResultUri] = useState<string | null>(null);

  const handleFileSelected = (selectedFile: PDFFile) => {
    setFile(selectedFile);
  };

  const applyCrossMark = () => {
    clearError();
    setWatermarkType('text');
    setOptions((prev) => ({
      ...prev,
      text: 'CANCELLED',
      imageUri: undefined,
      position: 'center',
      rotation: 45,
      opacity: 0.25,
      fontSize: 48,
      color: '#FF0000',
    }));
  };

  const pickImage = async () => {
    try {
      // Use document picker to select image - no permissions required
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        setOptions((prev) => ({ ...prev, imageUri: result.assets[0].uri }));
      }
    } catch (error) {
      console.error('Error picking image:', error);
    }
  };

  const handleAddWatermark = async () => {
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    if (watermarkType === 'text' && !options.text) {
      setError('Please enter watermark text');
      return;
    }

    if (watermarkType === 'image' && !options.imageUri) {
      setError('Please select a watermark image');
      return;
    }

    try {
      setProcessing(true);
      setProgress(0);

      const result = await PDFService.addWatermark(file.uri, options, file.name);
      setResultUri(result);
      setProgress(100);
    } catch (error: any) {
      setError(error.message || 'Failed to add watermark');
    } finally {
      setProcessing(false);
    }
  };

  const positions = [
    'center',
    'top-left',
    'top-right',
    'bottom-left',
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
              <Text style={[styles.label, { color: colors.text }]}>Watermark Type</Text>
              <View style={styles.typeContainer}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    {
                      backgroundColor: watermarkType === 'text' ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setWatermarkType('text')}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      { color: watermarkType === 'text' ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    Text
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    {
                      backgroundColor: watermarkType === 'image' ? colors.primary : colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setWatermarkType('image')}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      { color: watermarkType === 'image' ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    Image
                  </Text>
                </TouchableOpacity>
              </View>
              <Button
                title="Cross Watermark"
                onPress={applyCrossMark}
                variant="outline"
                style={{ marginTop: 12 }}
              />
            </Card>

            {watermarkType === 'text' ? (
              <Card>
                <Text style={[styles.label, { color: colors.text }]}>Watermark Text</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  value={options.text}
                  onChangeText={(text) => setOptions((prev) => ({ ...prev, text }))}
                  placeholder="Enter watermark text"
                  placeholderTextColor={colors.textSecondary}
                />
                <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Font Size</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  value={options.fontSize?.toString()}
                  onChangeText={(text) =>
                    setOptions((prev) => ({ ...prev, fontSize: parseInt(text) || 24 }))
                  }
                  keyboardType="numeric"
                  placeholder="24"
                  placeholderTextColor={colors.textSecondary}
                />
                <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Color</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
                  value={options.color}
                  onChangeText={(color) => setOptions((prev) => ({ ...prev, color }))}
                  placeholder="#000000"
                  placeholderTextColor={colors.textSecondary}
                />
              </Card>
            ) : (
              <Card>
                <Text style={[styles.label, { color: colors.text }]}>Watermark Image</Text>
                <Button
                  title="Select Image"
                  onPress={pickImage}
                  variant="outline"
                  style={styles.imageButton}
                />
                {options.imageUri && (
                  <Text style={[styles.hint, { color: colors.textSecondary }]}>
                    Image selected
                  </Text>
                )}
              </Card>
            )}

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
              <Text style={[styles.label, { color: colors.text }]}>Opacity: {options.opacity}</Text>
              <View style={styles.sliderContainer}>
                <Text style={[styles.sliderValue, { color: colors.textSecondary }]}>0</Text>
                <View style={styles.sliderTrack}>
                  <View
                    style={[
                      styles.sliderFill,
                      { width: `${options.opacity * 100}%`, backgroundColor: colors.primary },
                    ]}
                  />
                </View>
                <Text style={[styles.sliderValue, { color: colors.textSecondary }]}>1</Text>
              </View>
              <View style={styles.sliderButtons}>
                {[0.3, 0.5, 0.7, 1.0].map((val) => (
                  <TouchableOpacity
                    key={val}
                    style={[
                      styles.sliderButton,
                      {
                        backgroundColor: options.opacity === val ? colors.primary : colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setOptions((prev) => ({ ...prev, opacity: val }))}
                  >
                    <Text
                      style={[
                        styles.sliderButtonText,
                        { color: options.opacity === val ? '#FFFFFF' : colors.text },
                      ]}
                    >
                      {val}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Card>
          </>
        )}

        {processing && <ProgressBar progress={progress} label="Adding watermark..." />}

        {resultUri && (
          <Card>
            <Text style={[styles.successText, { color: colors.success }]}>
              Watermark added successfully!
            </Text>
            <PDFPreview fileUri={resultUri} fileName={file?.name || 'Watermarked PDF.pdf'} />
            <FileActionButtons fileUri={resultUri} fileName={file?.name || 'Watermarked PDF.pdf'} />
          </Card>
        )}

        <Button
          title="Add Watermark"
          onPress={handleAddWatermark}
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
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginTop: 8,
  },
  imageButton: {
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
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
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  sliderTrack: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  sliderFill: {
    height: '100%',
    borderRadius: 4,
  },
  sliderValue: {
    fontSize: 12,
    width: 20,
  },
  sliderButtons: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  sliderButton: {
    flex: 1,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  sliderButtonText: {
    fontSize: 12,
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
});

