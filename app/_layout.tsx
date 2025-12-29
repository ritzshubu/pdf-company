import { useEffect } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { Drawer } from 'expo-router/drawer';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import { PDFProvider } from '@/contexts/PDFContext';
import { ThemeProvider, useTheme } from '@/theme/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import { Sidebar } from '@/components/Sidebar';

SplashScreen.preventAutoHideAsync();

// Disable console logging in production
if (!__DEV__) {
  const noop = () => {};
  // Suppress all console outputs in release builds
  console.log = noop;
  console.info = noop;
  console.debug = noop;
  console.warn = noop;
  console.error = noop;
}

function AppDrawer() {
  const { colorScheme } = useTheme();
  return (
    <>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Drawer
        screenOptions={{
          headerShown: false,
          drawerType: 'front',
        }}
        drawerContent={(props) => <Sidebar {...props} />}
      >
        <Drawer.Screen name="index" options={{ title: 'Home' }} />
        <Drawer.Screen
          name="tools"
          options={{
            drawerItemStyle: { display: 'none' },
            title: 'Tool',
          }}
        />
        <Drawer.Screen
          name="viewer"
          options={{
            drawerItemStyle: { display: 'none' },
            title: 'Viewer',
          }}
        />
      </Drawer>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ThemeProvider>
      <PDFProvider>
        <AppDrawer />
      </PDFProvider>
    </ThemeProvider>
  );
}

