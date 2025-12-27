import { Stack } from 'expo-router';
import { PDFProvider } from '@/contexts/PDFContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { StatusBar } from 'expo-status-bar';

function RootLayoutNav() {
  const { colorScheme } = useTheme();

  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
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
      >
        <Stack.Screen name="index" options={{ title: 'PDF Company' }} />
        {/* Nesting: the child stack lives at tools/_layout.tsx with [id] inside */}
        <Stack.Screen name="tools" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <PDFProvider>
        <RootLayoutNav />
      </PDFProvider>
    </ThemeProvider>
  );
}

