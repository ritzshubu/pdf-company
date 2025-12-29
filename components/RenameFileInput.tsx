import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { Edit2, Check, X } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';

interface RenameFileInputProps {
  initialFileName: string;
  onRename: (newName: string) => void;
  fileExtension: string;
}

export const RenameFileInput: React.FC<RenameFileInputProps> = ({
  initialFileName,
  onRename,
  fileExtension,
}) => {
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [fileName, setFileName] = useState(initialFileName.replace(`.${fileExtension}`, ''));

  const handleSave = () => {
    const newName = fileName.trim() || initialFileName.replace(`.${fileExtension}`, '');
    onRename(`${newName}.${fileExtension}`);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFileName(initialFileName.replace(`.${fileExtension}`, ''));
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <View style={styles.container}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
          value={fileName}
          onChangeText={setFileName}
          autoFocus
          placeholder="Enter file name"
          placeholderTextColor={colors.textSecondary}
        />
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.success }]}
            onPress={handleSave}
          >
            <Check size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconButton, { backgroundColor: colors.error }]}
            onPress={handleCancel}
          >
            <X size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={[styles.fileName, { color: colors.text }]} numberOfLines={1}>
        {initialFileName}
      </Text>
      <TouchableOpacity
        style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => setIsEditing(true)}
      >
        <Edit2 size={16} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});

