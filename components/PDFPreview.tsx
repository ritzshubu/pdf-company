import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';
import { InlinePDFPreview } from './InlinePDFPreview';

interface PDFPreviewProps {
  fileUri: string;
  fileName?: string;
  fileSize?: number;
  onClose?: () => void;
  height?: number;
}

export const PDFPreview: React.FC<PDFPreviewProps> = ({
  fileUri,
  fileName,
  fileSize,
  onClose,
  height = 400,
}) => {
  const { colors } = useTheme();

  if (!fileUri) {
    return null;
  }

  return (
    <View style={styles.container}>
      <InlinePDFPreview
        fileUri={fileUri}
        fileName={fileName}
        height={height}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 12,
  },
});

