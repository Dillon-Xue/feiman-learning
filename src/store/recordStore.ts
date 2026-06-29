import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { LearningRecord, Category, Tag, LearningStats } from '@/types';

// 生成唯一ID
const generateId = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

// 记录状态
interface RecordState {
  records: LearningRecord[];
  categories: Category[];
  tags: Tag[];
  currentRecord: LearningRecord | null;
  
  addRecord: (record: Omit<LearningRecord, 'id' | 'createdAt' | 'updatedAt'>) => LearningRecord;
  updateRecord: (id: string, data: Partial<LearningRecord>) => void;
  deleteRecord: (id: string) => void;
  setCurrentRecord: (record: LearningRecord | null) => void;
  getRecord: (id: string) => LearningRecord | undefined;
  
  addCategory: (category: Omit<Category, 'id' | 'recordCount'>) => void;
  updateCategory: (id: string, data: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  
  addTag: (name: string) => Tag;
  
  getStats: () => LearningStats;
  filterByCategory: (categoryId: string) => LearningRecord[];
  searchRecords: (keyword: string) => LearningRecord[];
}

// 默认分类
const defaultCategories: Category[] = [
  { id: 'cat-1', name: '编程技术', color: '#2d5016', order: 1, recordCount: 0 },
  { id: 'cat-2', name: '数学科学', color: '#d4a574', order: 2, recordCount: 0 },
  { id: 'cat-3', name: '人文社科', color: '#7eb8da', order: 3, recordCount: 0 },
  { id: 'cat-4', name: '语言学习', color: '#e8c4c4', order: 4, recordCount: 0 },
  { id: 'cat-5', name: '其他', color: '#888', order: 5, recordCount: 0 },
];

export const useRecordStore = create<RecordState>()(
  persist(
    (set, get) => ({
      records: [],
      categories: defaultCategories,
      tags: [],
      currentRecord: null,
      
      addRecord: (recordData) => {
        const now = new Date();
        const record: LearningRecord = {
          ...recordData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ records: [...state.records, record] }));
        return record;
      },
      
      updateRecord: (id, data) => set((state) => ({
        records: state.records.map((r) =>
          r.id === id ? { ...r, ...data, updatedAt: new Date() } : r
        ),
        currentRecord: state.currentRecord?.id === id 
          ? { ...state.currentRecord, ...data, updatedAt: new Date() }
          : state.currentRecord,
      })),
      
      deleteRecord: (id) => set((state) => ({
        records: state.records.filter((r) => r.id !== id),
        currentRecord: state.currentRecord?.id === id ? null : state.currentRecord,
      })),
      
      setCurrentRecord: (record) => set({ currentRecord: record }),
      
      getRecord: (id) => get().records.find((r) => r.id === id),
      
      addCategory: (categoryData) => {
        const category: Category = {
          ...categoryData,
          id: generateId(),
          recordCount: 0,
        };
        set((state) => ({ 
          categories: [...state.categories, category].sort((a, b) => a.order - b.order)
        }));
      },
      
      updateCategory: (id, data) => set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...data } : c
        ),
      })),
      
      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      })),
      
      addTag: (name) => {
        const existing = get().tags.find((t) => t.name === name);
        if (existing) {
          set((state) => ({
            tags: state.tags.map((t) =>
              t.name === name ? { ...t, usageCount: t.usageCount + 1 } : t
            ),
          }));
          return existing;
        }
        const colors = ['#2d5016', '#d4a574', '#7eb8da', '#e8c4c4', '#888'];
        const tag: Tag = {
          id: generateId(),
          name,
          color: colors[Math.floor(Math.random() * colors.length)],
          usageCount: 1,
        };
        set((state) => ({ tags: [...state.tags, tag] }));
        return tag;
      },
      
      getStats: () => {
        const records = get().records;
        const now = new Date();
        const todayStart = new Date(now.setHours(0, 0, 0, 0));
        const weekStart = new Date(todayStart);
        weekStart.setDate(weekStart.getDate() - 7);
        
        return {
          totalRecords: records.length,
          completedRecords: records.filter((r) => r.status === 'completed').length,
          draftRecords: records.filter((r) => r.status === 'draft').length,
          todayRecords: records.filter((r) => new Date(r.createdAt) >= todayStart).length,
          weekRecords: records.filter((r) => new Date(r.createdAt) >= weekStart).length,
          pendingGaps: records.reduce((sum, r) => 
            sum + r.gaps.items.filter((g) => g.status === 'pending').length, 0),
          avgWordCount: records.length > 0 
            ? records.reduce((sum, r) => sum + r.explanation.wordCount, 0) / records.length 
            : 0,
          reviewDue: records.filter((r) => 
            r.review.nextAt && new Date(r.review.nextAt) <= now
          ).length,
        };
      },
      
      filterByCategory: (categoryId) => 
        get().records.filter((r) => r.category === categoryId),
      
      searchRecords: (keyword) => {
        const lowerKeyword = keyword.toLowerCase();
        return get().records.filter((r) =>
          r.title.toLowerCase().includes(lowerKeyword) ||
          r.concept.name.toLowerCase().includes(lowerKeyword) ||
          r.explanation.content.toLowerCase().includes(lowerKeyword)
        );
      },
    }),
    { name: 'feynmaster-storage' }
  )
);