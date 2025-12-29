import React, { useState } from 'react';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform, Alert } from 'react-native';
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

      if (isImage) {
        // For images, use MediaLibrary
        const { status } = await MediaLibrary.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Please grant permission to save images to your gallery.');
          return;
        }

        const asset = await MediaLibrary.createAssetAsync(fileUri);
        await MediaLibrary.createAlbumAsync('PDF Company', asset, false);
        Alert.alert('Success', 'Image saved to gallery!');
      } else {
        // For PDFs, use Sharing API which opens file manager/system dialog
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          // This will open the system share dialog where user can save to gallery/files
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save PDF',
            UTI: 'com.adobe.pdf',
          });
        } else {
          // Fallback to MediaLibrary if sharing is not available
          const { status } = await MediaLibrary.requestPermissionsAsync();
          if (status !== 'granted') {
            Alert.alert('Permission Denied', 'Please grant permission to save files.');
            return;
          }

          const asset = await MediaLibrary.createAssetAsync(fileUri);
          if (Platform.OS === 'android') {
            Alert.alert('Success', 'PDF saved to Downloads folder!');
          } else {
            Alert.alert('Success', 'PDF saved to Files app!');
          }
        }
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

