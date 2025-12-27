import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { X, AlertCircle } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';

interface ErrorDisplayProps {
  message: string;
  onDismiss: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message, onDismiss }) => {
  const { colors } = useTheme();

  if (!message) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: `${colors.error}15`,
          borderColor: colors.error,
        },
      ]}
    >
      <AlertCircle size={20} color={colors.error} />
      <Text style={[styles.message, { color: colors.error }]}>{message}</Text>
      <TouchableOpacity onPress={onDismiss}>
        <X size={20} color={colors.error} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    gap: 12,
    marginBottom: 16,
  },
  message: {
    flex: 1,
    fontSize: 14,
  },
});

