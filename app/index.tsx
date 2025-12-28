import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useNavigation } from 'expo-router';
import { DrawerActions, useFocusEffect } from '@react-navigation/native';
import { AlignJustify, Search, FileText, FolderOpen, History, LucideIcon } from 'lucide-react-native';
import * as Icons from 'lucide-react-native';
import { useTheme } from '@/theme/ThemeContext';
import { ToolCard } from '@/components/ToolCard';
import { TOOLS } from '@/constants/tools';
import { Button } from '@/components/Button';
import { usePDF } from '@/contexts/PDFContext';
import { RecentFiles, RecentFile } from '@/services/recentFiles';
import { formatFileSize, formatOpenedAt, pickPDFs } from '@/utils/files';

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

export default function HomeScreen() {
  const router = useRouter();
  const navigation = useNavigation();
  const { colors } = useTheme();
  const { setCurrentFile } = usePDF();
  const [recentFiles, setRecentFiles] = useState<RecentFile[]>([]);
  const [loadingRecents, setLoadingRecents] = useState(true);

  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());

  const loadRecentFiles = useCallback(async () => {
    setLoadingRecents(true);
    const files = await RecentFiles.get();
    setRecentFiles(files);
    setLoadingRecents(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadRecentFiles();
    }, [loadRecentFiles])
  );

  useEffect(() => {
    loadRecentFiles();
  }, [loadRecentFiles]);

  const openViewer = async (file: RecentFile) => {
    setCurrentFile(file);
    await RecentFiles.add(file);
    router.push({
      pathname: '/viewer',
      params: {
        uri: file.uri,
        name: file.name,
        size: file.size ? String(file.size) : undefined,
      },
    });
  };

  const handleBrowse = async () => {
    const files = await pickPDFs(false);
    if (!files || !files[0]) return;

    const [file] = files;
    const updated = await RecentFiles.add(file);
    setCurrentFile(file);
    setRecentFiles(updated);
    router.push({
      pathname: '/viewer',
      params: {
        uri: file.uri,
        name: file.name,
        size: file.size ? String(file.size) : undefined,
      },
    });
  };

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
          <TouchableOpacity onPress={handleBrowse}>
            <Text style={[styles.link, { color: colors.primary }]}>See all</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.recentList}>
          {loadingRecents ? (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Loading recent files...</Text>
            </View>
          ) : recentFiles.length === 0 ? (
            <View
              style={[
                styles.emptyState,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <FolderOpen size={24} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Nothing explored yet</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Start by browsing a PDF from your device.
              </Text>
              <Button title="Browse" onPress={handleBrowse} style={styles.emptyButton} />
            </View>
          ) : (
            recentFiles.map((file) => (
              <TouchableOpacity
                key={`${file.uri}-${file.openedAt}`}
                style={[
                  styles.recentCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
                activeOpacity={0.8}
                onPress={() => openViewer(file)}
              >
                <View style={[styles.recentIcon, { backgroundColor: `${colors.primary}15` }]}>
                  <FileText size={18} color={colors.primary} />
                </View>
                <View style={styles.recentMeta}>
                  <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                    {file.name}
                  </Text>
                  <Text style={[styles.recentInfo, { color: colors.textSecondary }]}>
                    {formatFileSize(file.size)} • {formatOpenedAt(file.openedAt)}
                  </Text>
                </View>
                <TouchableOpacity style={styles.recentAction} onPress={() => openViewer(file)}>
                  <History size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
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
  emptyState: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    textAlign: 'center',
  },
  emptyButton: {
    marginTop: 8,
    alignSelf: 'stretch',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

