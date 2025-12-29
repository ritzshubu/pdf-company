import React, { useEffect } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, BackHandler } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { useCallback } from 'react';
import { TOOLS } from '@/constants/tools';
import { MergePDF } from '@/screens/tools/MergePDF';
import { SplitPDF } from '@/screens/tools/SplitPDF';
import { CompressPDF } from '@/screens/tools/CompressPDF';
import { RotatePDF } from '@/screens/tools/RotatePDF';
import { OrganizePDF } from '@/screens/tools/OrganizePDF';
import { JPGToPDF } from '@/screens/tools/JPGToPDF';
import { PDFToJPG } from '@/screens/tools/PDFToJPG';
import { WatermarkPDF } from '@/screens/tools/WatermarkPDF';
import { PageNumbersPDF } from '@/screens/tools/PageNumbersPDF';
import { CropPDF } from '@/screens/tools/CropPDF';
import { ProtectPDF } from '@/screens/tools/ProtectPDF';
import { UnlockPDF } from '@/screens/tools/UnlockPDF';
import { ToolId } from '@/types';

const TOOL_COMPONENTS: Record<ToolId, React.ComponentType> = {
  merge: MergePDF,
  split: SplitPDF,
  compress: CompressPDF,
  rotate: RotatePDF,
  organize: OrganizePDF,
  'jpg-to-pdf': JPGToPDF,
  'pdf-to-jpg': PDFToJPG,
  watermark: WatermarkPDF,
  'page-numbers': PageNumbersPDF,
  crop: CropPDF,
  protect: ProtectPDF,
  unlock: UnlockPDF,
};

export default function ToolScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id: ToolId | string }>();
  const { colors } = useTheme();
  const [key, setKey] = React.useState(0);

  const toolId = Array.isArray(params.id) ? params.id[0] : params.id;
  const tool = TOOLS.find((t) => t.id === toolId);
  const ToolComponent = (toolId && TOOL_COMPONENTS[toolId as ToolId]) || null;

  const handleBack = () => {
    router.replace('/');
  };

  // Reset component when screen comes into focus (user navigates back)
  useFocusEffect(
    useCallback(() => {
      setKey((prev) => prev + 1);
    }, [toolId])
  );

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => sub.remove();
  }, [router]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <TouchableOpacity
          onPress={handleBack}
          style={[styles.backButton, { borderColor: colors.border }]}
          activeOpacity={0.8}
        >
          <ArrowLeft size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>
          {tool?.name ?? 'Tool'}
        </Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        {ToolComponent ? <ToolComponent key={key} /> : <Text style={{ color: colors.textSecondary }}>Tool not found.</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  body: {
    padding: 16,
    paddingBottom: 32,
  },
});

