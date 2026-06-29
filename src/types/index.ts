// 学习记录类型
export interface LearningRecord {
  id: string;
  title: string;
  category: string;
  tags: string[];
  
  concept: {
    name: string;
    domain: string;
    source: SourceType;
    sourceDetail?: string;
  };
  
  explanation: {
    content: string;
    wordCount: number;
  };
  
  gaps: {
    items: GapItem[];
  };
  
  analogy: {
    mindMap: MindMapData | null;
    summary: string;
  };
  
  editorMode: 'feynman' | 'free';
  templateType: TemplateType;
  
  status: RecordStatus;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  
  review: {
    count: number;
    lastAt?: Date;
    nextAt?: Date;
  };
}

export type SourceType = 'book' | 'course' | 'article' | 'video' | 'other';
export type RecordStatus = 'draft' | 'completed' | 'archived';
export type TemplateType = 'feynman' | 'card' | 'compare' | 'custom';

export interface GapItem {
  id: string;
  description: string;
  status: 'pending' | 'resolved';
  resolvedNote?: string;
  createdAt: Date;
}

// 蛋图类型
export interface MindMapData {
  id: string;
  root: MindMapNode;
  layout: 'tree' | 'radial' | 'free';
}

export interface MindMapNode {
  id: string;
  text: string;
  children: MindMapNode[];
  parentId?: string;
  position: { x: number; y: number };
  style: NodeStyle;
}

export interface NodeStyle {
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
}

// 分类和标签
export interface Category {
  id: string;
  name: string;
  parentId?: string;
  icon?: string;
  color: string;
  order: number;
  recordCount: number;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
  usageCount: number;
}

// 模板
export interface Template {
  id: string;
  name: string;
  description: string;
  type: TemplateType;
  icon: string;
  sections: TemplateSection[];
  isBuiltin: boolean;
}

export interface TemplateSection {
  id: string;
  title: string;
  description: string;
  order: number;
  required: boolean;
  contentType: 'text' | 'mindmap' | 'table' | 'list';
  hints: string[];
  placeholder?: string;
}

// 学习分析
export interface LearningStats {
  totalRecords: number;
  completedRecords: number;
  draftRecords: number;
  todayRecords: number;
  weekRecords: number;
  pendingGaps: number;
  avgWordCount: number;
  reviewDue: number;
}

export interface LearningPlan {
  tasks: PlanTask[];
  weeklyProgress: number;
  streakDays: number;
}

export interface PlanTask {
  type: 'review' | 'gap-fill' | 'new-learning';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  recordId?: string;
  estimatedTime: number;
}