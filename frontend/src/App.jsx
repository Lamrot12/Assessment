import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import UserRegistration from './components/UserRegistration';
import ProductRegistration from './components/ProductRegistration';
import ProductDashboard from './components/ProductDashboard';
import TransactionLedger from './components/TransactionLedger';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  const renderViewContent = () => {
    switch (currentView) {
      case 'users':
        return <UserRegistration onSuccess={handleRefresh} />;
      case 'products':
        return <ProductRegistration onSuccess={handleRefresh} />;
      case 'dashboard':
        return <ProductDashboard key={refreshKey} />;
      case 'transactions':
        return <TransactionLedger key={refreshKey} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0e1a] text-[#e0e8f0] font-sans antialiased">
      <Sidebar 
        currentView={currentView}
        setView={setCurrentView}
        onOpenAddProduct={() => setShowAddProductModal(true)}
        onOpenRegistration={() => setCurrentView('users')}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <Header onMenuClick={() => setSidebarOpen(true)} />

      <main className="ml-0 lg:ml-64 pt-20 lg:pt-24 pb-12 px-4 lg:px-8 min-h-[calc(100vh-5rem)]">
        {renderViewContent()}
      </main>

      {showAddProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0f1524] border border-[#7dd3fc]/20 rounded-2xl p-8 max-w-md w-full mx-4 animate-scale-up shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#7dd3fc]">Add New Product</h3>
              <button 
                onClick={() => setShowAddProductModal(false)}
                className="text-[#a0b4c4] hover:text-[#e0e8f0] transition-colors"
              >
                ✕
              </button>
            </div>
            <ProductRegistration 
              onSuccess={() => {
                setShowAddProductModal(false);
                handleRefresh();
              }}
              inline={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
