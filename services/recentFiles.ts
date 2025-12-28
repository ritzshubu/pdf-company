import AsyncStorage from '@react-native-async-storage/async-storage';
import { PDFFile } from '@/types';

const STORAGE_KEY = '@pdf_company_recent_files';
const MAX_ITEMS = 5;

export interface RecentFile extends PDFFile {
  openedAt: number;
}

const sanitizeList = (value: string | null): RecentFile[] => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value) as RecentFile[];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item) => item?.uri && item?.name);
  } catch {
    return [];
  }
};

export const RecentFiles = {
  async get(): Promise<RecentFile[]> {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return sanitizeList(stored);
  },

  async add(file: PDFFile): Promise<RecentFile[]> {
    const existing = await this.get();
    const filtered = existing.filter((item) => item.uri !== file.uri && item.name !== file.name);
    const updated: RecentFile[] = [{ ...file, openedAt: Date.now() }, ...filtered].slice(0, MAX_ITEMS);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  async clear() {
    await AsyncStorage.removeItem(STORAGE_KEY);
  },
};

