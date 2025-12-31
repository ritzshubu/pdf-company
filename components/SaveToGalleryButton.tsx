import React, { useState } from 'react';
import * as Sharing from 'expo-sharing';
import { Alert } from 'react-native';
import { Button } from './Button';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '@/theme/ThemeContext';

interface SaveToGalleryButtonProps {
  fileUri: string;
  fileName?: string;
  isImage?: boolean;
}

export const SaveToGalleryButton: React.FC<SaveToGalleryButtonProps> = ({ 
  fileUri, 
  fileName,
  isImage = false 
}) => {
  const { colors } = useTheme();
  const [saving, setSaving] = useState(false);

  const saveFile = async () => {
    try {
      setSaving(true);

      // Use Sharing API for all file types - opens system share sheet
      // User can choose where to save (gallery, files, etc.) without requiring permissions
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: isImage ? 'image/jpeg' : 'application/pdf',
          dialogTitle: isImage ? 'Save Image' : 'Save PDF',
          UTI: isImage ? 'public.jpeg' : 'com.adobe.pdf',
        });
      } else {
        Alert.alert('Error', 'Sharing is not available on this device.');
      }
    } catch (error: any) {
      console.error('Error saving file:', error);
      Alert.alert('Error', error.message || 'Failed to save file');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        title="Save to Gallery"
        onPress={saveFile}
        variant="primary"
        loading={saving}
        disabled={saving}
        style={styles.button}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

