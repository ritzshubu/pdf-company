import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import * as Icons from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { Tool } from '@/types';

interface ToolCardProps {
  tool: Tool;
  onPress: () => void;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, onPress }) => {
  const { colors } = useTheme();
  const IconComponent = (Icons as any)[tool.icon] as LucideIcon;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.iconContainer, { backgroundColor: `${tool.color}15` }]}>
        {IconComponent && (
          <IconComponent size={28} color={tool.color} strokeWidth={2} />
        )}
      </View>
      <Text style={[styles.name, { color: colors.text }]}>{tool.name}</Text>
      <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
        {tool.description}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    minHeight: 140,
    width: '48%',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 0.1,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_500Medium',
  },
});

