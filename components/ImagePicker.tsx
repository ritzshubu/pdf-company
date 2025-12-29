import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView } from 'react-native';
import * as ExpoImagePicker from 'expo-image-picker';
import { X, Image as ImageIcon } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';

interface ImagePickerProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
}

export const ImagePicker: React.FC<ImagePickerProps> = ({
  images,
  onImagesChange,
  maxImages = 10,
}) => {
  const { colors } = useTheme();

  const pickImages = async () => {
    try {
      // Use MediaTypeOptions if available (deprecated but still works in some versions)
      // Otherwise use MediaType array or string
      let mediaTypes: any;
      if (ExpoImagePicker.MediaTypeOptions && ExpoImagePicker.MediaTypeOptions.Images) {
        mediaTypes = ExpoImagePicker.MediaTypeOptions.Images;
      } else {
        // Use string 'images' as fallback
        mediaTypes = 'images';
      }
      
      const result = await ExpoImagePicker.launchImageLibraryAsync({
        mediaTypes,
        allowsMultipleSelection: true,
        quality: 1,
      });

      if (!result.canceled && result.assets) {
        const newImages = [
          ...images,
          ...result.assets.slice(0, maxImages - images.length).map((asset) => asset.uri),
        ];
        onImagesChange(newImages);
      }
    } catch (error) {
      console.error('Error picking images:', error);
    }
  };

  const removeImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <View>
      <TouchableOpacity
        style={[styles.picker, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={pickImages}
        activeOpacity={0.7}
        disabled={images.length >= maxImages}
      >
        <ImageIcon size={24} color={colors.primary} />
        <Text style={[styles.text, { color: colors.text }]}>
          {images.length >= maxImages ? 'Max images reached' : 'Select Images'}
        </Text>
      </TouchableOpacity>

      {images.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.preview}>
          {images.map((uri, index) => (
            <View key={index} style={styles.imageContainer}>
              <Image source={{ uri }} style={styles.image} />
              <TouchableOpacity
                style={[styles.removeButton, { backgroundColor: colors.error }]}
                onPress={() => removeImage(index)}
              >
                <X size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    gap: 12,
    marginBottom: 16,
  },
  text: {
    fontSize: 16,
    fontWeight: '500',
  },
  preview: {
    marginTop: 8,
  },
  imageContainer: {
    marginRight: 12,
    position: 'relative',
  },
  image: {
    width: 100,
    height: 100,
    borderRadius: 8,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

