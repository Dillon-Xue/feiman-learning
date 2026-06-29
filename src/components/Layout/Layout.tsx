import { NavLink, Outlet } from 'react-router-dom';
import { 
  BookOpen, 
  BarChart3, 
  FolderTree, 
  Settings, 
  Plus,
  GraduationCap,
} from 'lucide-react';
import { useRecordStore } from '@/store/recordStore';

const Layout = () => {
  const { getStats } = useRecordStore();
  const stats = getStats();
  
  const navItems = [
    { path: '/', label: '首页', icon: BookOpen },
    { path: '/analysis', label: '学习分析', icon: BarChart3 },
    { path: '/category', label: '分类管理', icon: FolderTree },
    { path: '/settings', label: '设置', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-paper">
      {/* 顶部导航 */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-md border-b border-primary-100 z-50">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-800 to-accent-500 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-display font-bold text-primary-800">
              FeynMaster
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    isActive
                      ? 'bg-primary-100 text-primary-800'
                      : 'text-primary-600 hover:bg-primary-50'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <NavLink
            to="/record/new"
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>新建记录</span>
          </NavLink>
        </div>
      </header>

      {/* 移动端底部导航 */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-primary-100 z-50">
        <div className="flex justify-around py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-4 py-2 ${
                  isActive ? 'text-primary-800' : 'text-primary-600'
                }`
              }
            >
              <item.icon className="w-6 h-6" />
              <span className="text-xs">{item.label}</span>
            </NavLink>
          ))}
          <NavLink
            to="/record/new"
            className="flex flex-col items-center gap-1 px-4 py-2 text-accent-500"
          >
            <Plus className="w-6 h-6" />
            <span className="text-xs">新建</span>
          </NavLink>
        </div>
      </nav>

      {/* 主内容区 */}
      <main className="pt-16 pb-20 md:pb-8 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;