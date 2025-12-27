import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions } from '@react-navigation/native';
import {
  AlignJustify,
  Bell,
  Search,
  SlidersHorizontal,
  FileText,
  FolderOpen,
  History,
  LucideIcon,
} from 'lucide-react-native';
import * as Icons from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { ToolCard } from '@/components/ToolCard';
import { TOOLS } from '@/constants/tools';

type QuickAction = {
  id: string;
  label: string;
  color: string;
  icon: keyof typeof Icons;
};

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'jpg-to-pdf', label: 'JPG to PDF', color: '#10B981', icon: 'Image' },
  { id: 'compress', label: 'Compress PDF', color: '#EF4444', icon: 'Minimize2' },
  { id: 'merge', label: 'Merge PDF', color: '#F59E0B', icon: 'FileStack' },
  { id: 'pdf-to-jpg', label: 'PDF to JPG', color: '#8B5CF6', icon: 'FileImage' },
];

//TODO: Add recent files logic
const RECENT_FILES = [
  { name: 'Store.pdf', size: '12.6 MB', date: '12 May, 2024', pages: '12 pages' },
  { name: 'Sample File.pdf', size: '22.4 MB', date: '10 May, 2024', pages: '8 pages' },
  { name: 'File.pdf', size: '9.2 MB', date: '08 May, 2024', pages: '6 pages' },
];

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();

  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity style={[styles.iconButton, { borderColor: colors.border }]} onPress={openDrawer}>
            <AlignJustify size={20} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.topTitle}>
            <Text style={[styles.title, { color: colors.text }]}>PDF Company</Text>
          </View>
        </View>

        <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            placeholder="Search PDF"
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
          />
          <TouchableOpacity>
            <SlidersHorizontal size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick actions</Text>
        </View>

        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((item) => {
            const IconComponent = Icons[item.icon] as LucideIcon;
            return (
            <TouchableOpacity
              key={item.id}
              style={[styles.quickItem, { backgroundColor: `${item.color}12` }]}
              activeOpacity={0.8}
              onPress={() => router.push(`/tools/${item.id}`)}
            >
              <View style={[styles.quickIcon, { backgroundColor: `${item.color}22` }]}>
                {IconComponent && (
                  <IconComponent size={22} color={item.color} strokeWidth={2} />
                )}
              </View>
              <Text style={[styles.quickLabel, { color: colors.text }]}>{item.label}</Text>
            </TouchableOpacity>
          );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent</Text>
          <TouchableOpacity>
            <Text style={[styles.link, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentList}>
          {RECENT_FILES.map((file, idx) => (
            <TouchableOpacity
              key={`${file.name}-${idx}`}
              style={[styles.recentCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
              activeOpacity={0.8}
            >
              <View style={[styles.recentIcon, { backgroundColor: `${colors.primary}15` }]}>
                <FileText size={18} color={colors.primary} />
              </View>
              <View style={styles.recentMeta}>
                <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                  {file.name}
                </Text>
                <Text style={[styles.recentInfo, { color: colors.textSecondary }]}>
                  {file.pages} • {file.size}
                </Text>
                <Text style={[styles.recentDate, { color: colors.textSecondary }]}>{file.date}</Text>
              </View>
              <TouchableOpacity style={styles.recentAction}>
                <History size={16} color={colors.textSecondary} />
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>All tools</Text>
        </View>

        <View style={styles.grid}>
          {TOOLS.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onPress={() => router.push(`/tools/${tool.id}`)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 12,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  topTitle: {
    flex: 1,
    marginHorizontal: 12,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 20,
    gap: 10,
    maxHeight: 60,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  link: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickItem: {
    width: '48%',
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  quickIconImage: {
    width: 28,
    height: 28,
  },
  quickLabel: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
  },
  recentList: {
    marginBottom: 16,
  },
  recentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  recentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  recentMeta: {
    flex: 1,
  },
  recentName: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  recentInfo: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginTop: 2,
  },
  recentDate: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  recentAction: {
    padding: 6,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

