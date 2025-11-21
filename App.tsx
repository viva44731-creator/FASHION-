import React, { useState, useEffect, useCallback } from 'react';
import { 
  Home, 
  Shirt, 
  Scissors, 
  BarChart2, 
  User, 
  Plus, 
  Sparkles,
  LogOut
} from 'lucide-react';
import { WardrobeView } from './views/WardrobeView';
import { StudioView } from './views/StudioView';
import { AnalysisView } from './views/AnalysisView';
import { ProfileView } from './views/ProfileView';
import { DashboardView } from './views/DashboardView';
import { ClothingItem, Outfit, UserProfile, ViewState } from './types';

// Mock initial data
const INITIAL_USER: UserProfile = {
  id: 'u1',
  name: '时尚达人',
  avatar: 'https://picsum.photos/200/200',
  stats: {
    totalItems: 12,
    totalOutfits: 3,
    styleScore: 85
  }
};

const INITIAL_WARDROBE: ClothingItem[] = [
  { id: '1', type: 'top', category: 'T-Shirt', color: 'White', season: 'Summer', image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=500&q=60', tags: ['casual', 'basic'] },
  { id: '2', type: 'bottom', category: 'Jeans', color: 'Blue', season: 'All', image: 'https://images.unsplash.com/photo-1542272454324-d14e318f796f?auto=format&fit=crop&w=500&q=60', tags: ['denim', 'classic'] },
  { id: '3', type: 'outerwear', category: 'Blazer', color: 'Black', season: 'Fall', image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=500&q=60', tags: ['formal', 'work'] },
  { id: '4', type: 'shoes', category: 'Sneakers', color: 'White', season: 'All', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=500&q=60', tags: ['sporty', 'comfort'] },
  { id: '5', type: 'top', category: 'Blouse', color: 'Pink', season: 'Spring', image: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?auto=format&fit=crop&w=500&q=60', tags: ['chic'] },
  { id: '6', type: 'accessory', category: 'Bag', color: 'Brown', season: 'All', image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=60', tags: ['leather'] },
];

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [wardrobe, setWardrobe] = useState<ClothingItem[]>(INITIAL_WARDROBE);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [user] = useState<UserProfile>(INITIAL_USER);

  const handleAddItem = (newItem: ClothingItem) => {
    setWardrobe(prev => [newItem, ...prev]);
  };

  const handleUpdateItem = (updatedItem: ClothingItem) => {
    setWardrobe(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item));
  };

  const handleDeleteItem = (id: string) => {
    setWardrobe(prev => prev.filter(item => item.id !== id));
  };

  const handleSaveOutfit = (newOutfit: Outfit) => {
    setOutfits(prev => [newOutfit, ...prev]);
  };

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <DashboardView user={user} wardrobe={wardrobe} outfits={outfits} onChangeView={setCurrentView} />;
      case 'wardrobe':
        return (
          <WardrobeView 
            wardrobe={wardrobe} 
            onAddItem={handleAddItem} 
            onUpdateItem={handleUpdateItem}
            onDeleteItem={handleDeleteItem}
          />
        );
      case 'studio':
        return <StudioView wardrobe={wardrobe} onSaveOutfit={handleSaveOutfit} />;
      case 'analysis':
        return <AnalysisView wardrobe={wardrobe} outfits={outfits} />;
      case 'profile':
        return <ProfileView user={user} />;
      default:
        return <DashboardView user={user} wardrobe={wardrobe} outfits={outfits} onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row text-gray-900 font-sans">
      {/* Mobile Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-6 py-3 flex justify-between items-center shadow-lg">
        <NavBtn active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<Home size={20} />} label="主页" />
        <NavBtn active={currentView === 'wardrobe'} onClick={() => setCurrentView('wardrobe')} icon={<Shirt size={20} />} label="衣柜" />
        <div className="relative -top-6">
          <button 
            onClick={() => setCurrentView('studio')}
            className="bg-primary hover:bg-indigo-700 text-white p-4 rounded-full shadow-lg transition-all transform hover:scale-105"
          >
            <Scissors size={24} />
          </button>
        </div>
        <NavBtn active={currentView === 'analysis'} onClick={() => setCurrentView('analysis')} icon={<BarChart2 size={20} />} label="分析" />
        <NavBtn active={currentView === 'profile'} onClick={() => setCurrentView('profile')} icon={<User size={20} />} label="我的" />
      </nav>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-tr from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold">
            F
          </div>
          <h1 className="text-xl font-bold tracking-tight">Fashion 穿搭</h1>
        </div>

        <div className="flex-1 px-4 py-4 space-y-2">
          <SidebarItem active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<Home size={20} />} label="概览 Dashboard" />
          <SidebarItem active={currentView === 'wardrobe'} onClick={() => setCurrentView('wardrobe')} icon={<Shirt size={20} />} label="电子衣柜 Wardrobe" />
          <SidebarItem active={currentView === 'studio'} onClick={() => setCurrentView('studio')} icon={<Scissors size={20} />} label="试衣间 Studio" />
          <SidebarItem active={currentView === 'analysis'} onClick={() => setCurrentView('analysis')} icon={<BarChart2 size={20} />} label="统计分析 Analysis" />
          <SidebarItem active={currentView === 'profile'} onClick={() => setCurrentView('profile')} icon={<User size={20} />} label="个人中心 Profile" />
        </div>

        <div className="p-4 border-t border-gray-100">
           <div className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors text-gray-600">
            <LogOut size={18} />
            <span className="text-sm font-medium">退出登录</span>
           </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto h-screen pb-20 md:pb-0">
        {renderView()}
      </main>
    </div>
  );
}

// Helper Components for Navigation
const NavBtn = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 ${active ? 'text-primary' : 'text-gray-400'}`}
  >
    {icon}
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

const SidebarItem = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      active 
        ? 'bg-primary/10 text-primary shadow-sm' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    {icon}
    {label}
  </button>
);