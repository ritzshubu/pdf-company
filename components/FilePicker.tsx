import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { FileUp } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { PDFFile } from '@/types';

interface FilePickerProps {
  onFileSelected: (file: PDFFile) => void;
  multiple?: boolean;
  accept?: string[];
}

export const FilePicker: React.FC<FilePickerProps> = ({
  onFileSelected,
  multiple = false,
  accept = ['application/pdf'],
}) => {
  const { colors } = useTheme();

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: accept,
        multiple,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets) {
        if (multiple) {
          result.assets.forEach((asset) => {
            onFileSelected({
              uri: asset.uri,
              name: asset.name || 'document.pdf',
              size: asset.size,
            });
          });
        } else {
          const asset = result.assets[0];
          onFileSelected({
            uri: asset.uri,
            name: asset.name || 'document.pdf',
            size: asset.size,
          });
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
    }
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={pickDocument}
      activeOpacity={0.7}
    >
      <FileUp size={24} color={colors.primary} />
      <Text style={[styles.text, { color: colors.text }]}>
        {multiple ? 'Select PDFs' : 'Select PDF'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    gap: 12,
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
  },
});

