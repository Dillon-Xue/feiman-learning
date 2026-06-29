import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Download,
  CheckCircle,
  AlertCircle,
  BookOpen,
  Clock,
  Calendar,
  FileText,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';
import type { RecordStatus } from '@/types';

const RecordDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getRecord, deleteRecord, categories } = useRecordStore();
  
  const record = getRecord(id!);
  
  if (!record) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card p-12 text-center">
          <p className="text-primary-600 mb-4">记录不存在或已删除</p>
          <Link to="/" className="btn-primary">返回首页</Link>
        </div>
      </div>
    );
  }

  const category = categories.find(c => c.id === record.category);
  
  // 状态显示
  const statusConfig = {
    draft: { label: '草稿', color: 'bg-softblue/20 text-softblue', icon: FileText },
    completed: { label: '已完成', color: 'bg-accent-500/20 text-accent-600', icon: CheckCircle },
    archived: { label: '归档', color: 'bg-primary-200/50 text-primary-500', icon: BookOpen },
  };
  
  const currentStatus = statusConfig[record.status];

  // 删除记录
  const handleDelete = () => {
    if (confirm('确定要删除这条学习记录吗？此操作无法撤销。')) {
      deleteRecord(id!);
      navigate('/');
    }
  };

  // 格式化日期
  const formatDate = (date: Date) => 
    new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      {/* 顶部操作栏 */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => navigate(-1)} className="btn-outline flex items-center gap-2">
          <ArrowLeft className="w-5 h-5" />
          返回
        </button>
        
        <div className="flex items-center gap-3">
          <Link to={`/record/${id}/edit`} className="btn-outline flex items-center gap-2">
            <Edit className="w-5 h-5" />
            编辑
          </Link>
          <button className="btn-primary flex items-center gap-2">
            <Download className="w-5 h-5" />
            导出PDF
          </button>
          <button onClick={handleDelete} className="p-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-500">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 标题和状态 */}
      <div className="card p-6 mb-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <span className={`tag ${currentStatus.color} mb-2`}>
              <currentStatus.icon className="w-4 h-4 mr-1" />
              {currentStatus.label}
            </span>
            <h1 className="text-3xl font-display font-bold text-primary-800">
              {record.title}
            </h1>
          </div>
          {category && (
            <span className="tag bg-primary-100/50 text-primary-600">
              {category.name}
            </span>
          )}
        </div>
        
        {/* 元信息 */}
        <div className="flex items-center gap-6 text-sm text-primary-500">
          <span className="flex items-center gap-1">
            <Calendar className="w-4 h-4" />
            创建于 {formatDate(record.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            更新于 {formatDate(record.updatedAt)}
          </span>
          <span className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            复习 {record.review.count} 次
          </span>
        </div>
      </div>

      {/* 第一步：概念 */}
      <div className="card p-6 mb-6">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <span className="step-badge step-complete">1</span>
          选择概念
        </h2>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-500 mb-1">概念名称</p>
            <p className="font-bold text-primary-800">{record.concept.name}</p>
          </div>
          <div className="p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-500 mb-1">所属领域</p>
            <p className="font-bold text-primary-800">{record.concept.domain || '未填写'}</p>
          </div>
          <div className="p-4 bg-primary-50 rounded-lg">
            <p className="text-sm text-primary-500 mb-1">学习来源</p>
            <p className="font-bold text-primary-800">
              {['书籍', '课程', '文章', '视频', '其他'][['book', 'course', 'article', 'video', 'other'].indexOf(record.concept.source)]}
            </p>
          </div>
        </div>
      </div>

      {/* 第二步：解释 */}
      <div className="card p-6 mb-6">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <span className="step-badge step-complete">2</span>
          简单解释
        </h2>
        
        <div className="bg-paper rounded-lg p-6 border border-primary-100">
          <p className="text-primary-800 leading-relaxed whitespace-pre-wrap">
            {record.explanation.content}
          </p>
        </div>
        
        <p className="text-sm text-primary-500 mt-4 text-right">
          共 {record.explanation.wordCount} 字
        </p>
      </div>

      {/* 第三步：缺口 */}
      <div className="card p-6 mb-6">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <span className="step-badge step-complete">3</span>
          发现缺口
        </h2>
        
        {record.gaps.items.length === 0 ? (
          <p className="text-primary-500 text-center py-4">
            没有标记知识缺口
          </p>
        ) : (
          <div className="space-y-3">
            {record.gaps.items.map((gap) => (
              <div 
                key={gap.id}
                className={`flex items-start gap-3 p-4 rounded-lg ${
                  gap.status === 'pending' 
                    ? 'bg-softpink/10 border border-softpink/30'
                    : 'bg-accent-50 border border-accent-200'
                }`}
              >
                {gap.status === 'pending' ? (
                  <AlertCircle className="w-5 h-5 text-softpink mt-0.5" />
                ) : (
                  <CheckCircle className="w-5 h-5 text-accent-500 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="text-primary-800">{gap.description}</p>
                  {gap.resolvedNote && (
                    <p className="text-sm text-accent-600 mt-2">
                      解决方式: {gap.resolvedNote}
                    </p>
                  )}
                </div>
                <span className={`tag ${
                  gap.status === 'pending' 
                    ? 'bg-softpink/20 text-softpink'
                    : 'bg-accent-200 text-accent-700'
                }`}>
                  {gap.status === 'pending' ? '待解决' : '已解决'}
                </span>
              </div>
            ))}
          </div>
        )}
        
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-primary-100">
          <span className="text-sm text-primary-500">
            共 {record.gaps.items.length} 个缺口
          </span>
          <span className="text-sm text-accent-600">
            已解决 {record.gaps.items.filter(g => g.status === 'resolved').length} 个
          </span>
        </div>
      </div>

      {/* 第四步：类比 */}
      <div className="card p-6 mb-6">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <span className="step-badge step-complete">4</span>
          简化类比
        </h2>
        
        {record.analogy.summary ? (
          <div className="bg-paper rounded-lg p-6 border border-primary-100">
            <p className="text-primary-800 leading-relaxed whitespace-pre-wrap">
              {record.analogy.summary}
            </p>
          </div>
        ) : (
          <p className="text-primary-500 text-center py-4">
            暂无类比总结
          </p>
        )}
        
        {record.analogy.mindMap && (
          <div className="mt-4 p-6 bg-primary-50 rounded-lg text-center">
            <p className="text-primary-600">
              脑图数据已保存，查看功能即将推出
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecordDetail;