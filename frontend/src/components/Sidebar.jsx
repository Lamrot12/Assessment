import React from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ArrowLeftRight, 
  Users, 
  Plus, 
  UserPlus,
  X
} from 'lucide-react';

export default function Sidebar({ currentView, setView, onOpenAddProduct, onOpenRegistration, isOpen, onClose }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Add Product', icon: Package },
    { id: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <>
      <aside 
        id="sidebar"
        className={`fixed left-0 top-0 h-screen w-64 border-r border-[#7dd3fc]/10 bg-[#0f1524]/60 backdrop-blur-xl shadow-[0_0_30px_rgba(125,211,252,0.05)] z-40 flex flex-col justify-between transition-transform duration-300 ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}
      >
      <div>
        <div className="p-6">
          <h1 className="text-xl font-semibold tracking-tight text-[#7dd3fc]">Ellatech</h1>
          <p className="text-xs text-[#a0b4c4]/70 mt-1 uppercase tracking-widest font-medium">Inventory Systems</p>
        </div>

        <nav className="px-4 space-y-1 mt-4">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => setView(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all active:scale-95 duration-200 text-left ${
                  isActive 
                    ? 'bg-[#7dd3fc]/10 text-[#7dd3fc] border-r-2 border-[#7dd3fc] font-medium' 
                    : 'text-[#a0b4c4] hover:text-[#e0e8f0] hover:bg-[#7dd3fc]/5'
                }`}
              >
                <IconComponent className="w-5 h-5" />
                <span className="font-sans text-sm">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 space-y-4">
        <div className="space-y-2">
          <button
            id="sidebar-add-product"
            onClick={onOpenAddProduct}
            className="w-full py-3 px-4 rounded-xl bg-[#7dd3fc]/10 border border-[#7dd3fc]/20 text-[#7dd3fc] font-medium hover:bg-[#7dd3fc]/20 transition-all flex items-center justify-center gap-2 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Product
          </button>
          
          <button
            id="sidebar-register-user"
            onClick={onOpenRegistration}
            className="w-full py-2.5 px-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-300 font-medium hover:bg-purple-500/20 transition-all flex items-center justify-center gap-2 text-xs cursor-pointer"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Register User
          </button>
        </div>
      </div>
      
      <button
        onClick={onClose}
        className="lg:hidden absolute top-4 right-4 text-[#a0b4c4] hover:text-[#e0e8f0]"
      >
        <X className="w-6 h-6" />
      </button>
    </aside>
    
    {isOpen && (
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-black/50 z-30 lg:hidden"
      />
    )}
    </>
  );
}
