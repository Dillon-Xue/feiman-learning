import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  ChevronRight, 
  ChevronLeft,
  CheckCircle,
  Plus,
  Trash2,
  Lightbulb,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';
import { FEYNMAN_TEMPLATE } from '@/data/templates';
import type { LearningRecord, GapItem, SourceType, RecordStatus } from '@/types';

const RecordEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { addRecord, updateRecord, getRecord, setCurrentRecord, categories } = useRecordStore();
  
  const isEdit = Boolean(id);
  const existingRecord = id ? getRecord(id) : null;
  
  // 表单状态
  const [currentStep, setCurrentStep] = useState(1);
  const [title, setTitle] = useState(existingRecord?.title || '');
  const [category, setCategory] = useState(existingRecord?.category || 'cat-1');
  const [conceptName, setConceptName] = useState(existingRecord?.concept.name || '');
  const [conceptDomain, setConceptDomain] = useState(existingRecord?.concept.domain || '');
  const [conceptSource, setConceptSource] = useState<SourceType>(existingRecord?.concept.source || 'book');
  const [explanation, setExplanation] = useState(existingRecord?.explanation.content || '');
  const [gaps, setGaps] = useState<GapItem[]>(existingRecord?.gaps.items || []);
  const [analogySummary, setAnalogySummary] = useState(existingRecord?.analogy.summary || '');
  const [status, setStatus] = useState<RecordStatus>(existingRecord?.status || 'draft');
  
  const steps = FEYNMAN_TEMPLATE.sections;
  
  // 字数统计
  const wordCount = explanation.length;
  
  // 添加缺口
  const addGap = () => {
    const newGap: GapItem = {
      id: Date.now().toString(36),
      description: '',
      status: 'pending',
      createdAt: new Date(),
    };
    setGaps([...gaps, newGap]);
  };
  
  // 删除缺口
  const deleteGap = (gapId: string) => {
    setGaps(gaps.filter(g => g.id !== gapId));
  };
  
  // 更新缺口内容
  const updateGap = (gapId: string, description: string) => {
    setGaps(gaps.map(g => g.id === gapId ? { ...g, description } : g));
  };
  
  // 保存记录
  const handleSave = (saveStatus: RecordStatus = status) => {
    const recordData = {
      title: title || conceptName,
      category,
      tags: [],
      concept: {
        name: conceptName,
        domain: conceptDomain,
        source: conceptSource,
      },
      explanation: {
        content: explanation,
        wordCount,
      },
      gaps: {
        items: gaps.filter(g => g.description),
      },
      analogy: {
        mindMap: null,
        summary: analogySummary,
      },
      editorMode: 'feynman' as const,
      templateType: 'feynman' as const,
      status: saveStatus,
      review: {
        count: existingRecord?.review.count || 0,
        lastAt: existingRecord?.review.lastAt,
        nextAt: existingRecord?.review.nextAt,
      },
      completedAt: saveStatus === 'completed' ? new Date() : existingRecord?.completedAt,
    };
    
    if (isEdit && existingRecord) {
      updateRecord(id!, recordData);
    } else {
      const newRecord = addRecord(recordData);
      setCurrentRecord(newRecord);
    }
    
    navigate('/');
  };
  
  // 步骤是否完成
  const isStepComplete = (step: number) => {
    switch(step) {
      case 1: return conceptName.length > 0;
      case 2: return explanation.length >= 50;
      case 3: return gaps.some(g => g.description);
      case 4: return analogySummary.length > 0;
      default: return false;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* 顶部导航 */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="btn-outline flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>
        
        <div className="flex items-center gap-4">
          <button onClick={() => handleSave('draft')} className="btn-outline">
            <Save className="w-4 h-4 mr-2" />
            保存草稿
          </button>
          <button onClick={() => handleSave('completed')} className="btn-primary">
            完成记录
          </button>
        </div>
      </div>

      {/* 步骤进度条 */}
      <div className="card p-4 mb-6">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div 
              key={step.id}
              onClick={() => setCurrentStep(index + 1)}
              className={`flex items-center gap-2 cursor-pointer ${
                currentStep === index + 1 
                  ? 'text-primary-800 font-bold'
                  : isStepComplete(index + 1)
                    ? 'text-accent-500'
                    : 'text-primary-400'
              }`}
            >
              <div className={`step-badge ${
                currentStep === index + 1 
                  ? 'step-active'
                  : isStepComplete(index + 1)
                    ? 'step-complete'
                    : ''
              }`}>
                {isStepComplete(index + 1) ? <CheckCircle className="w-5 h-5" /> : index + 1}
              </div>
              <span className="hidden md:block">{step.title.split('：')[1]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 基本信息 */}
      <div className="card p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              记录标题
            </label>
            <input 
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="给这条学习记录起个名字"
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              所属分类
            </label>
            <select 
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field"
            >
              {categories.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 当前步骤内容 */}
      <div className="card p-6 mb-6">
        <div className="mb-4">
          <h2 className="text-2xl font-display font-bold text-primary-800">
            {steps[currentStep - 1].title}
          </h2>
          <p className="text-primary-600 mt-2">
            {steps[currentStep - 1].description}
          </p>
        </div>

        {/* 步骤提示 */}
        <div className="bg-accent-50 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <Lightbulb className="w-5 h-5 text-accent-500 mt-0.5" />
            <ul className="text-sm text-primary-700 space-y-1">
              {steps[currentStep - 1].hints.map((hint, i) => (
                <li key={i}>{hint}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* 第一步：概念 */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                概念名称 *
              </label>
              <input 
                type="text"
                value={conceptName}
                onChange={(e) => setConceptName(e.target.value)}
                placeholder="例如：牛顿第一定律、递归函数"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                所属领域
              </label>
              <input 
                type="text"
                value={conceptDomain}
                onChange={(e) => setConceptDomain(e.target.value)}
                placeholder="例如：物理学、计算机科学"
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-primary-700 mb-2">
                学习来源
              </label>
              <select 
                value={conceptSource}
                onChange={(e) => setConceptSource(e.target.value as SourceType)}
                className="input-field"
              >
                <option value="book">书籍</option>
                <option value="course">课程</option>
                <option value="article">文章</option>
                <option value="video">视频</option>
                <option value="other">其他</option>
              </select>
            </div>
          </div>
        )}

        {/* 第二步：简单解释 */}
        {currentStep === 2 && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-primary-700">
                用简单的语言解释这个概念 *
              </label>
              <span className={`text-sm ${wordCount < 50 ? 'text-softpink' : 'text-accent-500'}`}>
                {wordCount}字 {wordCount < 50 && '(建议至少50字)'}
              </span>
            </div>
            <textarea 
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder={steps[currentStep - 1].placeholder}
              rows={10}
              className="input-field"
            />
          </div>
        )}

        {/* 第三步：发现缺口 */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-primary-600 mb-4">
              列出你在解释过程中遇到的困难点，这些是需要补强的知识缺口。
            </p>
            
            {gaps.map((gap) => (
              <div key={gap.id} className="flex items-start gap-2">
                <input 
                  type="text"
                  value={gap.description}
                  onChange={(e) => updateGap(gap.id, e.target.value)}
                  placeholder="描述一个知识缺口..."
                  className="input-field flex-1"
                />
                <button 
                  onClick={() => deleteGap(gap.id)}
                  className="p-3 rounded-lg bg-primary-100 hover:bg-primary-200 text-primary-600"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            
            <button 
              onClick={addGap}
              className="btn-outline flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              添加缺口项
            </button>
          </div>
        )}

        {/* 第四步：简化类比 */}
        {currentStep === 4 && (
          <div>
            <label className="block text-sm font-medium text-primary-700 mb-2">
              用类比重新组织你的理解
            </label>
            <textarea 
              value={analogySummary}
              onChange={(e) => setAnalogySummary(e.target.value)}
              placeholder="用生活中的例子类比这个概念，或者简化为更基础的概念..."
              rows={8}
              className="input-field"
            />
            
            {/* 简化脑图区域提示 */}
            <div className="mt-4 p-6 bg-primary-50 rounded-lg text-center">
              <p className="text-primary-600">
                脑图编辑器功能即将推出，暂时请用文字描述类比关系
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 步骤导航 */}
      <div className="flex items-center justify-between">
        <button 
          onClick={() => setCurrentStep(currentStep - 1)}
          disabled={currentStep === 1}
          className={`btn-outline flex items-center gap-2 ${
            currentStep === 1 ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <ChevronLeft className="w-5 h-5" />
          上一步
        </button>
        
        {currentStep < 4 ? (
          <button 
            onClick={() => setCurrentStep(currentStep + 1)}
            className="btn-primary flex items-center gap-2"
          >
            下一步
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : (
          <button 
            onClick={() => handleSave('completed')}
            className="btn-accent flex items-center gap-2"
          >
            <CheckCircle className="w-5 h-5" />
            完成学习
          </button>
        )}
      </div>
    </div>
  );
};

export default RecordEdit;