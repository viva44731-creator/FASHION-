import React, { useState } from 'react';
import { ClothingItem, Outfit } from '../types';
import { getStylistAdvice } from '../services/geminiService';
import { Save, RotateCcw, Wand2, Share2, X, Sparkles } from 'lucide-react';

interface StudioProps {
  wardrobe: ClothingItem[];
  onSaveOutfit: (outfit: Outfit) => void;
}

type EquippedItems = {
  [key in 'top' | 'bottom' | 'outerwear' | 'shoes' | 'accessory']?: ClothingItem | null;
};

export const StudioView: React.FC<StudioProps> = ({ wardrobe, onSaveOutfit }) => {
  const [equipped, setEquipped] = useState<EquippedItems>({});
  const [activeTab, setActiveTab] = useState<'clothes' | 'advice'>('clothes');
  const [advice, setAdvice] = useState<string>("");
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [outfitName, setOutfitName] = useState("");

  const handleEquip = (item: ClothingItem) => {
    // Simple logic: equipping a full body item replaces top and bottom
    if (item.type === 'full') {
        setEquipped(prev => ({ ...prev, top: null, bottom: null, [item.type]: item }));
    } else {
        setEquipped(prev => ({ ...prev, [item.type]: item }));
    }
  };

  const handleRemove = (type: keyof EquippedItems) => {
    setEquipped(prev => ({ ...prev, [type]: null }));
  };

  const handleGetAdvice = async () => {
    setLoadingAdvice(true);
    setActiveTab('advice');
    // Get currently equipped items or random if empty
    const currentItems = Object.values(equipped).filter(Boolean) as ClothingItem[];
    const itemsToAnalyze = currentItems.length > 0 ? currentItems : wardrobe.slice(0, 5);
    
    const adviceText = await getStylistAdvice(itemsToAnalyze);
    setAdvice(adviceText);
    setLoadingAdvice(false);
  };

  const saveCurrentOutfit = () => {
    const items = Object.values(equipped).filter(Boolean) as ClothingItem[];
    if (items.length === 0) return;
    
    const newOutfit: Outfit = {
        id: Date.now().toString(),
        name: outfitName || "我的穿搭 " + new Date().toLocaleDateString(),
        items: items,
        createdAt: new Date()
    };
    onSaveOutfit(newOutfit);
    setShowSaveModal(false);
    setOutfitName("");
    // Optional: Show toast
  };

  return (
    <div className="h-full flex flex-col md:flex-row overflow-hidden">
      {/* Left Panel: Wardrobe Selector */}
      <div className="w-full md:w-80 bg-white border-r border-gray-200 flex flex-col h-[40vh] md:h-full shadow-md z-10">
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-900">选择单品</h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-3 gap-2 content-start">
            {wardrobe.map(item => (
                <button 
                    key={item.id} 
                    onClick={() => handleEquip(item)}
                    className="aspect-square rounded-lg overflow-hidden border border-gray-200 hover:border-primary focus:ring-2 focus:ring-primary relative group"
                >
                    <img src={item.image} alt={item.category} className="w-full h-full object-cover" />
                    {Object.values(equipped).some((e: any) => e?.id === item.id) && (
                        <div className="absolute inset-0 bg-primary/40 flex items-center justify-center text-white text-xs font-bold">
                            已穿
                        </div>
                    )}
                </button>
            ))}
        </div>
      </div>

      {/* Center: Canvas / Avatar */}
      <div className="flex-1 bg-gray-100 relative flex items-center justify-center p-8 overflow-hidden">
        {/* Simple 2D Layered Avatar Representation */}
        <div className="relative w-[300px] h-[500px] md:w-[400px] md:h-[600px] bg-white rounded-full shadow-2xl flex flex-col items-center py-10 px-4 overflow-hidden border-4 border-white">
            {/* Background pattern inside avatar circle */}
            <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-gray-200 -z-10"></div>

            {/* Avatar Body Slots - Visualizing layers simply with CSS Flex/Absolute */}
            
            {/* Head/Accessory */}
            <div className="w-full flex justify-center mb-2 relative z-20 min-h-[40px]">
                {equipped.accessory && (
                    <img src={equipped.accessory.image} className="w-24 h-24 object-contain drop-shadow-md" alt="acc" />
                )}
            </div>

            {/* Torso/Outerwear */}
            <div className="relative z-10 w-full flex justify-center -mb-8">
                 {/* Base Layer (Top) */}
                 {equipped.top && (
                    <img src={equipped.top.image} className="w-48 h-48 object-contain drop-shadow-lg relative z-10" alt="top" />
                 )}
                 {/* Outer Layer */}
                 {equipped.outerwear && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20">
                         <img src={equipped.outerwear.image} className="w-56 h-56 object-contain drop-shadow-xl scale-110" alt="outer" />
                    </div>
                 )}
            </div>

            {/* Legs */}
            <div className="relative z-0 w-full flex justify-center -mt-4">
                {equipped.bottom && (
                    <img src={equipped.bottom.image} className="w-40 h-56 object-contain drop-shadow-md" alt="btm" />
                )}
            </div>

            {/* Feet */}
            <div className="relative z-10 w-full flex justify-center -mt-10">
                {equipped.shoes && (
                    <img src={equipped.shoes.image} className="w-32 h-32 object-contain drop-shadow-md" alt="shoe" />
                )}
            </div>
            
            {/* Empty State Placeholder */}
            {Object.keys(equipped).every(k => !equipped[k as keyof EquippedItems]) && (
                <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-medium">
                    拖拽或点击衣物进行试穿
                </div>
            )}
        </div>

        {/* Canvas Controls */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-lg flex gap-4">
            <button onClick={() => setEquipped({})} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 tooltip" title="重置">
                <RotateCcw size={20} />
            </button>
            <button onClick={handleGetAdvice} className="p-2 hover:bg-purple-50 rounded-full text-purple-600" title="AI 建议">
                <Wand2 size={20} />
            </button>
            <div className="w-px bg-gray-300 mx-2"></div>
            <button onClick={() => setShowSaveModal(true)} className="p-2 bg-black text-white rounded-full hover:scale-105 transition-transform flex items-center gap-2 px-4">
                <Save size={18} /> <span className="text-sm font-medium">保存搭配</span>
            </button>
        </div>
      </div>

      {/* Right Panel: Details & AI */}
      <div className="w-full md:w-80 bg-white border-l border-gray-200 flex flex-col h-[30vh] md:h-full z-10">
        <div className="flex border-b border-gray-200">
            <button 
                className={`flex-1 py-3 text-sm font-medium ${activeTab === 'clothes' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}
                onClick={() => setActiveTab('clothes')}
            >
                当前穿着
            </button>
            <button 
                className={`flex-1 py-3 text-sm font-medium ${activeTab === 'advice' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}
                onClick={() => setActiveTab('advice')}
            >
                AI 顾问
            </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'clothes' ? (
                <div className="space-y-3">
                    {(['outerwear', 'top', 'bottom', 'shoes', 'accessory'] as const).map(slot => {
                        const item = equipped[slot];
                        return (
                            <div key={slot} className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 border border-gray-100">
                                <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center border border-gray-200 text-xs text-gray-400">
                                    {item ? <img src={item.image} className="w-full h-full object-cover rounded" /> : slot}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-900 truncate">{item ? item.category : '未选择'}</p>
                                    <p className="text-xs text-gray-500 capitalize">{slot}</p>
                                </div>
                                {item && (
                                    <button onClick={() => handleRemove(slot)} className="text-gray-400 hover:text-red-500">
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="space-y-4">
                    {loadingAdvice ? (
                        <div className="flex flex-col items-center justify-center py-8 text-gray-500">
                            <Wand2 className="animate-pulse mb-2 text-purple-500" size={24} />
                            <p className="text-sm">Stylist is thinking...</p>
                        </div>
                    ) : (
                        <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
                            <div className="flex items-center gap-2 mb-2 text-purple-800 font-semibold">
                                <Sparkles size={16} /> 建议
                            </div>
                            <p className="text-sm text-gray-700 leading-relaxed">
                                {advice || "点击魔法棒获取针对当前衣物的搭配建议！"}
                            </p>
                        </div>
                    )}
                </div>
            )}
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4 shadow-2xl">
                <h3 className="text-lg font-bold">保存这套搭配</h3>
                <input 
                    type="text" 
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    placeholder="例如：周末野餐装"
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                />
                <div className="flex gap-3 mt-4">
                    <button onClick={() => setShowSaveModal(false)} className="flex-1 py-2 text-gray-600 font-medium hover:bg-gray-50 rounded-lg">取消</button>
                    <button onClick={saveCurrentOutfit} className="flex-1 py-2 bg-primary text-white font-medium rounded-lg hover:bg-indigo-700">保存</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};