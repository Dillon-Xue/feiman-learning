import { useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Calendar,
  Target,
  BookOpen,
  Clock,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';
import { Link } from 'react-router-dom';

const Analysis = () => {
  const { records, getStats } = useRecordStore();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'all'>('week');
  const stats = getStats();

  // 计算时间范围内的数据
  const getTimeRangeRecords = () => {
    const now = new Date();
    const startDate = new Date(now);
    
    if (timeRange === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (timeRange === 'month') {
      startDate.setMonth(startDate.getMonth() - 1);
    } else {
      startDate.setFullYear(startDate.getFullYear() - 100); // 全部
    }
    
    return records.filter(r => new Date(r.createdAt) >= startDate);
  };

  const rangeRecords = getTimeRangeRecords();

  // 学习热力图数据（最近7天）
  const getHeatmapData = () => {
    const days = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      
      const dayRecords = records.filter(r => 
        new Date(r.createdAt).toISOString().split('T')[0] === dateStr
      );
      
      days.push({
        date: dateStr,
        count: dayRecords.length,
        words: dayRecords.reduce((sum, r) => sum + r.explanation.wordCount, 0),
        label: date.toLocaleDateString('zh-CN', { weekday: 'short' }),
      });
    }
    
    return days;
  };

  const heatmapData = getHeatmapData();

  // 知识缺口分析
  const allGaps = records.flatMap(r => 
    r.gaps.items.map(g => ({
      ...g,
      recordId: r.id,
      recordTitle: r.title,
      category: r.category,
    }))
  );
  
  const pendingGaps = allGaps.filter(g => g.status === 'pending');

  // 学习建议
  const getRecommendations = () => {
    const recommendations = [];
    
    // 复习建议
    if (stats.reviewDue > 0) {
      recommendations.push({
        type: 'review',
        priority: 'high',
        title: '复习提醒',
        description: `有 ${stats.reviewDue} 条记录需要复习`,
        action: '立即复习',
        icon: Calendar,
      });
    }
    
    // 缺口补强
    if (pendingGaps.length > 0) {
      recommendations.push({
        type: 'gap-fill',
        priority: 'medium',
        title: '知识缺口',
        description: `有 ${pendingGaps.length} 个知识缺口待解决`,
        action: '查看缺口',
        icon: AlertCircle,
      });
    }
    
    // 完成草稿
    if (stats.draftRecords > 0) {
      recommendations.push({
        type: 'complete',
        priority: 'low',
        title: '完成草稿',
        description: `有 ${stats.draftRecords} 条草稿未完成`,
        action: '继续编辑',
        icon: EditIcon,
      });
    }
    
    // 学习建议
    if (stats.weekRecords < 3) {
      recommendations.push({
        type: 'new',
        priority: 'low',
        title: '学习建议',
        description: '本周学习记录较少，建议增加新内容',
        action: '开始学习',
        icon: Lightbulb,
      });
    }
    
    return recommendations;
  };

  const recommendations = getRecommendations();

  // 完成率计算
  const completionRate = stats.totalRecords > 0 
    ? Math.round(stats.completedRecords / stats.totalRecords * 100)
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* 页面标题 */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-bold text-primary-800 flex items-center gap-3">
          <BarChart3 className="w-8 h-8" />
          学习分析
        </h1>
        
        <select 
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value as any)}
          className="input-field w-auto"
        >
          <option value="week">最近7天</option>
          <option value="month">最近30天</option>
          <option value="all">全部时间</option>
        </select>
      </div>

      {/* 统计卡片 */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <BookOpen className="w-8 h-8 text-primary-600" />
          </div>
          <p className="text-3xl font-bold text-primary-800">{rangeRecords.length}</p>
          <p className="text-sm text-primary-600">学习记录</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <CheckCircle className="w-8 h-8 text-accent-500" />
          </div>
          <p className="text-3xl font-bold text-primary-800">{completionRate}%</p>
          <p className="text-sm text-primary-600">完成率</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <TrendingUp className="w-8 h-8 text-softblue" />
          </div>
          <p className="text-3xl font-bold text-primary-800">
            {rangeRecords.reduce((sum, r) => sum + r.explanation.wordCount, 0)}
          </p>
          <p className="text-sm text-primary-600">总字数</p>
        </div>
        
        <div className="card p-6">
          <div className="flex items-center justify-between mb-3">
            <Clock className="w-8 h-8 text-softpink" />
          </div>
          <p className="text-3xl font-bold text-primary-800">
            {Math.round(rangeRecords.reduce((sum, r) => sum + r.explanation.wordCount, 0) / 200)}
          </p>
          <p className="text-sm text-primary-600">估计学习时长(分钟)</p>
        </div>
      </section>

      {/* 学习热力图 */}
      <section className="card p-6 mb-8">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4">
          学习活动热力图
        </h2>
        
        <div className="grid grid-cols-7 gap-2">
          {heatmapData.map((day) => (
            <div key={day.date} className="text-center">
              <p className="text-xs text-primary-500 mb-1">{day.label}</p>
              <div 
                className={`aspect-square rounded-lg flex items-center justify-center ${
                  day.count === 0 
                    ? 'bg-primary-50'
                    : day.count === 1
                      ? 'bg-primary-100'
                      : day.count === 2
                        ? 'bg-primary-200'
                        : 'bg-primary-300'
                }`}
              >
                <span className="text-sm font-bold text-primary-700">
                  {day.count}
                </span>
              </div>
            </div>
          ))}
        </div>
        
        <p className="text-sm text-primary-500 mt-4 text-center">
          数字表示当天创建的学习记录数量
        </p>
      </section>

      {/* 知识缺口分析 */}
      <section className="card p-6 mb-8">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <AlertCircle className="w-6 h-6 text-softpink" />
          知识缺口分析
        </h2>
        
        {pendingGaps.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-accent-500 mx-auto mb-3" />
            <p className="text-primary-600">
              太棒了！所有知识缺口都已解决
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingGaps.slice(0, 5).map((gap) => (
              <Link 
                key={gap.id}
                to={`/record/${gap.recordId}`}
                className="flex items-start gap-3 p-4 rounded-lg bg-softpink/10 border border-softpink/30 hover:bg-softpink/20 transition-colors"
              >
                <AlertCircle className="w-5 h-5 text-softpink mt-0.5" />
                <div>
                  <p className="text-primary-800">{gap.description}</p>
                  <p className="text-sm text-primary-500 mt-1">
                    来自: {gap.recordTitle}
                  </p>
                </div>
              </Link>
            ))}
            
            {pendingGaps.length > 5 && (
              <p className="text-sm text-primary-500 text-center">
                还有 {pendingGaps.length - 5} 个缺口...
              </p>
            )}
          </div>
        )}
      </section>

      {/* 学习建议 */}
      <section className="card p-6">
        <h2 className="text-xl font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-accent-500" />
          学习计划建议
        </h2>
        
        {recommendations.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-accent-500 mx-auto mb-3" />
            <p className="text-primary-600">
              学习状态良好，继续保持！
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {recommendations.map((rec, index) => (
              <div 
                key={index}
                className={`flex items-center justify-between p-4 rounded-lg ${
                  rec.priority === 'high' 
                    ? 'bg-accent-50 border border-accent-200'
                    : rec.priority === 'medium'
                      ? 'bg-softblue/10 border border-softblue/30'
                      : 'bg-primary-50 border border-primary-100'
                }`}
              >
                <div className="flex items-center gap-3">
                  <rec.icon className={`w-6 h-6 ${
                    rec.priority === 'high' 
                      ? 'text-accent-500'
                      : rec.priority === 'medium'
                        ? 'text-softblue'
                        : 'text-primary-500'
                  }`} />
                  <div>
                    <p className="font-medium text-primary-800">{rec.title}</p>
                    <p className="text-sm text-primary-600">{rec.description}</p>
                  </div>
                </div>
                
                <Link 
                  to="/category"
                  className="flex items-center gap-1 text-primary-600 hover:text-primary-800"
                >
                  {rec.action}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

// 编辑图标组件
const EditIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

export default Analysis;