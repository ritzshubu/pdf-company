import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeContext';

export default function ToolsLayout() {
  const { colorScheme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}

