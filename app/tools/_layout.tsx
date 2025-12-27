import { Stack } from 'expo-router';
import { useTheme } from '@/theme/ThemeContext';

export default function ToolsLayout() {
  const { colorScheme } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colorScheme === 'dark' ? '#111827' : '#FFFFFF',
        },
        headerTintColor: colorScheme === 'dark' ? '#F9FAFB' : '#111827',
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    />
  );
}

