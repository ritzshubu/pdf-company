import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Linking,
} from 'react-native';
import { DrawerContentComponentProps, DrawerContentScrollView } from '@react-navigation/drawer';
import { Share } from 'react-native';
import { useRouter } from 'expo-router';
import { FileStack, Share2, Moon, Sun, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { pickPDFs } from '@/utils/files';
import { RecentFiles } from '@/services/recentFiles';
import { PDFFile } from '@/types';

const DrawerItem = ({
  label,
  icon,
  onPress,
  active,
}: {
  label: string;
  icon: React.ReactNode;
  onPress: () => void;
  active?: boolean;
}) => {
  return (
    <TouchableOpacity
      style={[styles.item, active && styles.itemActive]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.icon}>{icon}</View>
      <Text style={[styles.label, active && styles.labelActive]}>{label}</Text>
    </TouchableOpacity>
  );
};

export const Sidebar: React.FC<DrawerContentComponentProps> = (props) => {
  const router = useRouter();
  const { colorScheme, colors, toggleTheme } = useTheme();

  const openDocuments = async () => {
    try {
      const files = await pickPDFs(false);
      if (!files || !files[0]) return;
      const file: PDFFile = files[0];
      await RecentFiles.add(file);
      router.push({
        pathname: '/viewer',
        params: {
          uri: file.uri,
          name: file.name,
          size: file.size ? String(file.size) : undefined,
        },
      });
    } catch (e) {
      console.warn('Open documents failed', e);
    }
  };
  const shareApp = async () => {
    try {
      await Share.share({
        message: 'Try PDF Company - All-in-One PDF Tools. Process PDFs securely on your device.',
      });
    } catch (e) {
      console.warn('Share failed', e);
    }
  };
  const openPrivacy = async () => {
    try {
      await Linking.openURL('https://shubhamrathour.com/pdf-company/privacy-policy');
    } catch (e) {
      console.warn('Open privacy link failed', e);
    }
  };

  return (
    <DrawerContentScrollView
      {...props}
      contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>PDF company</Text>
      </View>

      <View style={styles.section}>
        <DrawerItem
          label="Documents"
          icon={<FileStack size={20} color={colors.text} />}
          onPress={openDocuments}
        />
        <DrawerItem
          label="Share app"
          icon={<Share2 size={20} color={colors.text} />}
          onPress={shareApp}
        />
        <DrawerItem
          label="Privacy Policy"
          icon={<ShieldCheck size={20} color={colors.text} />}
          onPress={openPrivacy}
        />
      </View>

      <View style={[styles.section, styles.divider, { borderTopColor: colors.border }]}>
        <View style={styles.toggleRow}>
          <View style={styles.toggleLabel}>
            {colorScheme === 'dark' ? (
              <Moon size={20} color={colors.text} />
            ) : (
              <Sun size={20} color={colors.text} />
            )}
            <Text style={[styles.label, { marginLeft: 12, color: colors.text }]}>Dark mode</Text>
          </View>
          <Switch
            value={colorScheme === 'dark'}
            onValueChange={toggleTheme}
            thumbColor={colors.card}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>
      </View>
    </DrawerContentScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    borderTopRightRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 16,
    paddingTop: 48,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    marginTop: 4,
  },
  section: {
    marginBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 16,
  },
  itemActive: {
    backgroundColor: 'rgba(99, 102, 241, 0.1)',
  },
  icon: {
    width: 28,
    alignItems: 'center',
  },
  label: {
    fontSize: 18,
    marginLeft: 8,
    color: '#6B7280',
    fontFamily: 'Inter_600SemiBold',
  },
  labelActive: {
    color: '#4F46E5',
  },
  divider: {
    borderTopWidth: 1,
    paddingTop: 16,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toggleLabel: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});


