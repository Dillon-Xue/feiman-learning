import { Link } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Clock,
  Target,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';
import type { LearningRecord } from '@/types';

const Home = () => {
  const { records, categories, getStats } = useRecordStore();
  const stats = getStats();

  // 最近记录
  const recentRecords = [...records]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  // 获取分类名称
  const getCategoryName = (categoryId: string) => 
    categories.find(c => c.id === categoryId)?.name || '未分类';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Hero区域 */}
      <section className="mb-12">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-800 to-primary-600 p-8 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent-400/20 rounded-full blur-3xl"></div>
          
          <div className="relative">
            <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
              费曼学习法
            </h2>
            <p className="text-lg text-white/80 mb-6 max-w-xl">
              如果你不能简单地解释它，你就没有真正理解它。通过"教学式学习"深度掌握知识。
            </p>
            
            <div className="flex gap-4">
              <Link to="/record/new" className="btn-accent flex items-center gap-2">
                <Plus className="w-5 h-5" />
                开始学习
              </Link>
              <Link to="/analysis" className="bg-white/20 text-white px-6 py-3 rounded-lg font-medium hover:bg-white/30 transition-colors">
                查看分析
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 统计卡片 */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <BookOpen className="w-8 h-8 text-primary-600" />
            <span className="text-xs text-primary-500">总计</span>
          </div>
          <p className="text-3xl font-bold text-primary-800">{stats.totalRecords}</p>
          <p className="text-sm text-primary-600">学习记录</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <CheckCircle className="w-8 h-8 text-accent-500" />
            <span className="text-xs text-primary-500">完成</span>
          </div>
          <p className="text-3xl font-bold text-primary-800">{stats.completedRecords}</p>
          <p className="text-sm text-primary-600">已完成</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <AlertCircle className="w-8 h-8 text-softblue" />
            <span className="text-xs text-primary-500">缺口</span>
          </div>
          <p className="text-3xl font-bold text-primary-800">{stats.pendingGaps}</p>
          <p className="text-sm text-primary-600">待补强</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <Clock className="w-8 h-8 text-softpink" />
            <span className="text-xs text-primary-500">复习</span>
          </div>
          <p className="text-3xl font-bold text-primary-800">{stats.reviewDue}</p>
          <p className="text-sm text-primary-600">待复习</p>
        </div>
      </section>

      {/* 最近记录 */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-display font-bold text-primary-800">
            最近学习记录
          </h3>
          <Link 
            to="/category"
            className="text-primary-600 hover:text-primary-800 flex items-center gap-1"
          >
            查看全部
            <TrendingUp className="w-4 h-4" />
          </Link>
        </div>

        {recentRecords.length === 0 ? (
          <div className="card p-12 text-center">
            <Target className="w-16 h-16 text-primary-300 mx-auto mb-4" />
            <p className="text-primary-600 mb-4">
              还没有学习记录，开始你的第一次费曼学习吧！
            </p>
            <Link to="/record/new" className="btn-primary">
              创建第一条记录
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {recentRecords.map((record) => (
              <RecordCard key={record.id} record={record} categoryName={getCategoryName(record.category)} />
            ))}
          </div>
        )}
      </section>

      {/* 分类快捷入口 */}
      <section>
        <h3 className="text-xl font-display font-bold text-primary-800 mb-4">
          分类浏览
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/category?category=${category.id}`}
              className="card-hover p-6 text-center"
            >
              <div 
                className="w-12 h-12 rounded-full mx-auto mb-3"
                style={{ backgroundColor: category.color + '20' }}
              />
              <p className="font-medium text-primary-800">{category.name}</p>
              <p className="text-sm text-primary-500">{category.recordCount}条记录</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

// 记录卡片组件
const RecordCard = ({ record, categoryName }: { record: LearningRecord; categoryName: string }) => {
  const statusColors = {
    draft: 'bg-softblue/20 text-softblue',
    completed: 'bg-accent-500/20 text-accent-600',
    archived: 'bg-primary-200/50 text-primary-500',
  };

  const statusLabels = {
    draft: '草稿',
    completed: '完成',
    archived: '归档',
  };

  return (
    <Link to={`/record/${record.id}`} className="card-hover p-6 flex items-start gap-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className={`tag ${statusColors[record.status]}`}>
            {statusLabels[record.status]}
          </span>
          <span className="tag bg-primary-100/50 text-primary-600">
            {categoryName}
          </span>
        </div>
        
        <h4 className="font-bold text-primary-800 mb-2">{record.title}</h4>
        
        <p className="text-sm text-primary-600 line-clamp-2">
          {record.concept.name}
        </p>
        
        <div className="flex items-center gap-4 mt-3 text-xs text-primary-500">
          <span>{record.explanation.wordCount}字</span>
          <span>{record.gaps.items.length}个缺口</span>
          <span>{record.review.count}次复习</span>
        </div>
      </div>
    </Link>
  );
};

export default Home;