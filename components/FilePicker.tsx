import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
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

  const ensureLocalCopy = async (asset: DocumentPicker.DocumentPickerAsset): Promise<PDFFile> => {
    const safeName = (asset.name || 'document.pdf').replace(/\s+/g, '_');
    const needsCopy = asset.uri.startsWith('content://') || !asset.uri.startsWith('file://');
    const targetFile = needsCopy ? new File(Paths.cache, `${Date.now()}_${safeName}`) : new File(asset.uri);

    if (needsCopy) {
      const source = new File(asset.uri);
      source.copy(targetFile);
    }

    let size = asset.size;
    if (size == null) {
      try {
        const info = targetFile.info();
        if (info.exists && typeof info.size === 'number') {
          size = info.size;
        }
      } catch {
        // ignore, will fall back below
      }
    }

    return {
      uri: targetFile.uri,
      name: safeName,
      size,
    };
  };

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: accept,
        multiple,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets) {
        if (multiple) {
          const prepared = await Promise.all(result.assets.map(ensureLocalCopy));
          prepared.forEach(onFileSelected);
        } else {
          const asset = await ensureLocalCopy(result.assets[0]);
          onFileSelected(asset);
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

