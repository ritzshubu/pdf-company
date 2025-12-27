import React from 'react';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { Button } from './Button';
import { Share2 } from 'lucide-react-native';
import { View, StyleSheet } from 'react-native';

interface ShareButtonProps {
  fileUri: string;
  fileName?: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({ fileUri, fileName }) => {
  const shareFile = async () => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share PDF',
        });
      }
    } catch (error) {
      console.error('Error sharing file:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Button
        title="Share PDF"
        onPress={shareFile}
        variant="primary"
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

