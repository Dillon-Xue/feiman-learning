import type { Template, TemplateSection } from '@/types';

// 费曼四步模板
export const FEYNMAN_TEMPLATE: Template = {
  id: 'feynman',
  name: '费曼四步模板',
  description: '完整的费曼学习法四步骤引导模板',
  type: 'feynman',
  icon: '📚',
  isBuiltin: true,
  sections: [
    {
      id: 'concept',
      title: '第一步：选择概念',
      description: '明确要学习的知识点',
      order: 1,
      required: true,
      contentType: 'text',
      hints: [
        '选择一个你想深入理解的概念',
        '可以是新学的，也可以是复习的',
        '建议选择具体的、可定义的概念',
      ],
    },
    {
      id: 'explain',
      title: '第二步：简单解释',
      description: '用孩子能懂的语言解释',
      order: 2,
      required: true,
      contentType: 'text',
      hints: [
        '想象你在教一个8岁的孩子',
        '不要使用专业术语',
        '如果需要用术语，先解释术语本身',
      ],
      placeholder: '开始用简单的语言解释这个概念...',
    },
    {
      id: 'gaps',
      title: '第三步：发现缺口',
      description: '找出解释不清的地方',
      order: 3,
      required: true,
      contentType: 'list',
      hints: [
        '在解释过程中哪里卡住了？',
        '哪些地方你只能说"因为就是这样"？',
        '这些就是你需要补强的缺口',
      ],
    },
    {
      id: 'analogy',
      title: '第四步：简化类比',
      description: '用类比重新组织理解',
      order: 4,
      required: true,
      contentType: 'mindmap',
      hints: [
        '用什么生活中的例子可以类比？',
        '能否用一个故事来说明？',
        '是否可以简化为更基础的概念？',
      ],
    },
  ],
};

// 知识卡片模板
export const CARD_TEMPLATE: Template = {
  id: 'card',
  name: '知识卡片模板',
  description: '精简的单概念记录模板',
  type: 'card',
  icon: '🃏',
  isBuiltin: true,
  sections: [
    {
      id: 'concept',
      title: '概念',
      description: '',
      order: 1,
      required: true,
      contentType: 'text',
      hints: ['输入概念名称和一句话定义'],
    },
    {
      id: 'keypoints',
      title: '关键点',
      description: '',
      order: 2,
      required: true,
      contentType: 'list',
      hints: ['列出3-5个关键要点'],
    },
    {
      id: 'example',
      title: '示例',
      description: '',
      order: 3,
      required: false,
      contentType: 'text',
      hints: ['给出一个应用示例'],
    },
  ],
};

// 对比分析模板
export const COMPARE_TEMPLATE: Template = {
  id: 'compare',
  name: '对比分析模板',
  description: '多概念对比学习模板',
  type: 'compare',
  icon: '⚖️',
  isBuiltin: true,
  sections: [
    {
      id: 'concepts',
      title: '对比概念',
      description: '输入要对比的概念',
      order: 1,
      required: true,
      contentType: 'table',
      hints: ['列出要对比的两个或多个概念'],
    },
    {
      id: 'compare',
      title: '对比维度',
      description: '',
      order: 2,
      required: true,
      contentType: 'table',
      hints: ['列出对比维度，逐项分析差异'],
    },
    {
      id: 'summary',
      title: '总结',
      description: '',
      order: 3,
      required: true,
      contentType: 'text',
      hints: ['总结对比结果和启示'],
    },
  ],
};

// 所有内置模板
export const BUILTIN_TEMPLATES: Template[] = [
  FEYNMAN_TEMPLATE,
  CARD_TEMPLATE,
  COMPARE_TEMPLATE,
];

// 获取模板
export const getTemplate = (id: string): Template | undefined => 
  BUILTIN_TEMPLATES.find((t) => t.id === id);