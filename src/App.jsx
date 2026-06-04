import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Dashboard from './pages/Dashboard';
import ProductionLine from './pages/ProductionLine';
import WorkOrder from './pages/WorkOrder';
import Traceability from './pages/Traceability';
import Packaging from './pages/Packaging';
import Integration from './pages/Integration';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="production" element={<ProductionLine />} />
          <Route path="workorder" element={<WorkOrder />} />
          <Route path="traceability" element={<Traceability />} />
          <Route path="packaging" element={<Packaging />} />
          <Route path="integration" element={<Integration />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;