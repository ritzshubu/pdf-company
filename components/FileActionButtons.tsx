import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, Platform } from 'react-native';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { Share2, Download } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';

interface FileActionButtonsProps {
  fileUri: string;
  fileName?: string;
  isImage?: boolean;
  onFileNameChange?: (newFileName: string) => void;
}

export const FileActionButtons: React.FC<FileActionButtonsProps> = ({ 
  fileUri, 
  fileName,
  isImage = false,
  onFileNameChange
}) => {
  const { colors } = useTheme();
  const [sharing, setSharing] = useState(false);
  const [saving, setSaving] = useState(false);

  const shareFile = async () => {
    try {
      setSharing(true);
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: isImage ? 'image/jpeg' : 'application/pdf',
          dialogTitle: isImage ? 'Share Image' : 'Share PDF',
          UTI: isImage ? 'public.jpeg' : 'com.adobe.pdf',
        });
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error: any) {
      console.error('Error sharing file:', error);
      Alert.alert('Error', error.message || 'Failed to share file');
    } finally {
      setSharing(false);
    }
  };

  const saveFile = async () => {
    try {
      setSaving(true);

      if (isImage) {
        // For images, use MediaLibrary
        // Request read/write access for photos only (no audio)
        const { status } = await MediaLibrary.requestPermissionsAsync(false, ['photo']);
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Please grant permission to save images to your gallery.');
          return;
        }

        const asset = await MediaLibrary.createAssetAsync(fileUri);
        await MediaLibrary.createAlbumAsync('PDF Company', asset, false);
        Alert.alert('Success', 'Image saved to gallery!');
      } else {
        // For PDFs, use Sharing API which opens system file picker
        // This is better for documents and doesn't require special permissions
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          // Sharing API opens the system dialog where user can save to any location
          await Sharing.shareAsync(fileUri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Save PDF',
            UTI: 'com.adobe.pdf',
          });
        } else {
          Alert.alert('Error', 'Sharing is not available on this device. Please use the Share button instead.');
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
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={shareFile}
        disabled={sharing || saving}
        activeOpacity={0.7}
      >
        <Share2 size={20} color="#FFFFFF" />
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={saveFile}
        disabled={sharing || saving}
        activeOpacity={0.7}
      >
        <Download size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  button: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

