import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { FileUp } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { PDFFile } from '@/types';
import { pickPDFs } from '@/utils/files';

interface FilePickerProps {
  onFileSelected: (file: PDFFile) => void;
  multiple?: boolean;
}

export const FilePicker: React.FC<FilePickerProps> = ({ onFileSelected, multiple = false }) => {
  const { colors } = useTheme();

  const pickDocument = async () => {
    try {
      const files = await pickPDFs(multiple);
      if (!files) return;

      if (multiple) {
        files.forEach(onFileSelected);
      } else if (files[0]) {
        onFileSelected(files[0]);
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

