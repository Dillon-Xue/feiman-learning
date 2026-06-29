import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FolderTree,
  Plus,
  Search,
  Filter,
  BookOpen,
  Edit,
  Trash2,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';

const CategoryManage = () => {
  const [searchParams] = useSearchParams();
  const selectedCategoryId = searchParams.get('category');
  
  const { records, categories, getStats, searchRecords, deleteRecord } = useRecordStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(selectedCategoryId || '');
  const [filterStatus, setFilterStatus] = useState<'all' | 'draft' | 'completed' | 'archived'>('all');

  // 筛选记录
  const filteredRecords = records.filter(r => {
    if (selectedCategory && r.category !== selectedCategory) return false;
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (searchKeyword && !searchRecords(searchKeyword).includes(r)) return false;
    return true;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const stats = getStats();

  const getCategoryName = (id: string) => 
    categories.find(c => c.id === id)?.name || '未分类';

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这条记录吗？')) {
      deleteRecord(id);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex flex-col md:flex-row gap-8">
        {/* 左侧：分类树 */}
        <aside className="md:w-64 flex-shrink-0">
          <div className="card p-4 sticky top-24">
            <h2 className="font-display font-bold text-primary-800 mb-4 flex items-center gap-2">
              <FolderTree className="w-5 h-5" />
              分类目录
            </h2>
            
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory('')}
                className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                  !selectedCategory 
                    ? 'bg-primary-100 text-primary-800 font-medium'
                    : 'text-primary-600 hover:bg-primary-50'
                }`}
              >
                全部记录 ({records.length})
              </button>
              
              {categories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-colors flex items-center justify-between ${
                    selectedCategory === category.id 
                      ? 'bg-primary-100 text-primary-800 font-medium'
                      : 'text-primary-600 hover:bg-primary-50'
                  }`}
                >
                  <span>{category.name}</span>
                  <span className="text-xs">
                    {records.filter(r => r.category === category.id).length}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* 右侧：记录列表 */}
        <main className="flex-1">
          {/* 搜索和筛选 */}
          <div className="card p-4 mb-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-primary-400" />
                <input 
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="搜索记录标题、概念..."
                  className="input-field pl-12"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-primary-500" />
                <select 
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="input-field w-auto"
                >
                  <option value="all">全部状态</option>
                  <option value="draft">草稿</option>
                  <option value="completed">已完成</option>
                  <option value="archived">归档</option>
                </select>
              </div>
              
              <Link to="/record/new" className="btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" />
                新建
              </Link>
            </div>
          </div>

          {/* 统计概览 */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="card p-4 text-center">
              <p className="text-2xl font-bold text-primary-800">{filteredRecords.length}</p>
              <p className="text-sm text-primary-500">当前筛选</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-2xl font-bold text-accent-600">
                {filteredRecords.filter(r => r.status === 'completed').length}
              </p>
              <p className="text-sm text-primary-500">已完成</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-2xl font-bold text-softblue">
                {filteredRecords.filter(r => r.status === 'draft').length}
              </p>
              <p className="text-sm text-primary-500">草稿</p>
            </div>
            <div className="card p-4 text-center">
              <p className="text-2xl font-bold text-softpink">
                {filteredRecords.reduce((sum, r) => sum + r.gaps.items.filter(g => g.status === 'pending').length, 0)}
              </p>
              <p className="text-sm text-primary-500">缺口</p>
            </div>
          </div>

          {/* 记录列表 */}
          {filteredRecords.length === 0 ? (
            <div className="card p-12 text-center">
              <BookOpen className="w-16 h-16 text-primary-300 mx-auto mb-4" />
              <p className="text-primary-600 mb-4">
                {searchKeyword ? '没有找到匹配的记录' : '这个分类下还没有记录'}
              </p>
              <Link to="/record/new" className="btn-primary">
                创建第一条记录
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecords.map((record) => (
                <div key={record.id} className="card-hover p-4 flex items-center gap-4">
                  <Link to={`/record/${record.id}`} className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`tag ${
                        record.status === 'completed' 
                          ? 'bg-accent-500/20 text-accent-600'
                          : record.status === 'draft'
                            ? 'bg-softblue/20 text-softblue'
                            : 'bg-primary-200/50 text-primary-500'
                      }`}>
                        {record.status === 'completed' ? '完成' : record.status === 'draft' ? '草稿' : '归档'}
                      </span>
                      <span className="tag bg-primary-100/50 text-primary-600">
                        {getCategoryName(record.category)}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-primary-800">{record.title}</h3>
                    <p className="text-sm text-primary-600 mt-1">{record.concept.name}</p>
                    
                    <div className="flex items-center gap-4 mt-2 text-xs text-primary-500">
                      <span>{record.explanation.wordCount}字</span>
                      <span>{record.gaps.items.length}个缺口</span>
                      <span>{new Date(record.createdAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </Link>
                  
                  <div className="flex items-center gap-2">
                    <Link 
                      to={`/record/${record.id}/edit`}
                      className="p-2 rounded-lg bg-primary-50 hover:bg-primary-100 text-primary-600"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>
                    <button 
                      onClick={() => handleDelete(record.id)}
                      className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-500"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default CategoryManage;