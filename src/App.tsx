import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout/Layout';
import Home from '@/pages/Home';
import RecordEdit from '@/pages/RecordEdit';
import RecordDetail from '@/pages/RecordDetail';
import CategoryManage from '@/pages/CategoryManage';
import Analysis from '@/pages/Analysis';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/record/new" element={<RecordEdit />} />
          <Route path="/record/:id" element={<RecordDetail />} />
          <Route path="/record/:id/edit" element={<RecordEdit />} />
          <Route path="/category" element={<CategoryManage />} />
          <Route path="/analysis" element={<Analysis />} />
        </Route>
      </Routes>
    </Router>
  );
}