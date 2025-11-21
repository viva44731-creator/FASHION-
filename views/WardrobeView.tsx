
import React, { useState, useRef } from 'react';
import { ClothingItem, ClothingType } from '../types';
import { analyzeClothingImage, AnalysisResult } from '../services/geminiService';
import { Search, Plus, Loader2, Upload, X, Edit, Trash2, Check, Sparkles, Image as ImageIcon, Box } from 'lucide-react';

interface WardrobeProps {
  wardrobe: ClothingItem[];
  onAddItem: (item: ClothingItem) => void;
  onUpdateItem: (item: ClothingItem) => void;
  onDeleteItem: (id: string) => void;
}

export const WardrobeView: React.FC<WardrobeProps> = ({ wardrobe, onAddItem, onUpdateItem, onDeleteItem }) => {
  const [filter, setFilter] = useState<ClothingType | 'all'>('all');
  const [search, setSearch] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // Edit State
  const [editingItem, setEditingItem] = useState<ClothingItem | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredItems = wardrobe.filter(item => {
    const matchesType = filter === 'all' || item.type === filter;
    const matchesSearch = item.category.toLowerCase().includes(search.toLowerCase()) || 
                          item.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchesType && matchesSearch;
  });

  const cropImage = (base64Image: string, box?: number[], boundary?: number[][]): Promise<string> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            if (!ctx) {
                resolve(base64Image);
                return;
            }

            const width = img.width;
            const height = img.height;
            
            // Defaults
            let minX = 0, minY = 0, maxX = 1, maxY = 1;

            if (boundary && boundary.length > 2) {
                // 1. Calculate precise bounds from polygon
                minX = 1; minY = 1; maxX = 0; maxY = 0;
                boundary.forEach(pt => {
                    const [y, x] = pt; // Gemini usually returns [y, x]
                    if (x < minX) minX = x;
                    if (y < minY) minY = y;
                    if (x > maxX) maxX = x;
                    if (y > maxY) maxY = y;
                });
                
                // Add small padding
                const pad = 0.02;
                minX = Math.max(0, minX - pad);
                minY = Math.max(0, minY - pad);
                maxX = Math.min(1, maxX + pad);
                maxY = Math.min(1, maxY + pad);

                // 2. Set Canvas Size
                const cropW = (maxX - minX) * width;
                const cropH = (maxY - minY) * height;
                canvas.width = cropW;
                canvas.height = cropH;

                // 3. Draw Path for Masking
                ctx.beginPath();
                boundary.forEach((pt, i) => {
                    const [y, x] = pt;
                    // Map point to canvas coordinates
                    const drawX = (x - minX) * width;
                    const drawY = (y - minY) * height;
                    if (i === 0) ctx.moveTo(drawX, drawY);
                    else ctx.lineTo(drawX, drawY);
                });
                ctx.closePath();
                ctx.clip();

                // 4. Draw Image offset
                ctx.drawImage(img, -minX * width, -minY * height);

            } else if (box && box.length === 4) {
                // Fallback to simple rect crop
                const [ymin, xmin, ymax, xmax] = box;
                minX = xmin; minY = ymin;
                const cropW = (xmax - xmin) * width;
                const cropH = (ymax - ymin) * height;
                
                canvas.width = cropW;
                canvas.height = cropH;
                
                ctx.drawImage(img, minX * width, minY * height, cropW, cropH, 0, 0, cropW, cropH);
            } else {
                resolve(base64Image);
                return;
            }
            
            resolve(canvas.toDataURL('image/png'));
        };
        img.src = base64Image;
    });
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        // Call AI to analyze
        const analysis: AnalysisResult = await analyzeClothingImage(base64String);

        // Crop image using polygon (boundary) if available, otherwise boundingBox
        let finalImage = base64String;
        if (analysis.boundary || analysis.boundingBox) {
             try {
                finalImage = await cropImage(base64String, analysis.boundingBox, analysis.boundary);
             } catch (e) {
                console.warn("Cropping failed, using original", e);
             }
        }

        const newItem: ClothingItem = {
          id: Date.now().toString(),
          image: finalImage,
          category: analysis.category || 'Unknown',
          type: (analysis.type as ClothingType) || 'top',
          color: analysis.color || 'Unknown',
          tags: analysis.tags || [],
          season: analysis.season || 'All',
          location: 'Home Closet', // Default location
          createdAt: new Date()
        };

        onAddItem(newItem);
        setIsUploading(false);
        setShowUploadModal(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Upload failed", error);
      setIsUploading(false);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
        onUpdateItem(editingItem);
        setEditingItem(null);
    }
  };

  const handleDeleteClick = (id: string) => {
    if (confirm('确定要删除这件衣物吗？此操作不可恢复。')) {
        onDeleteItem(id);
        if (editingItem?.id === id) setEditingItem(null);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">我的电子衣柜</h2>
          <p className="text-gray-500 text-sm mt-1">{wardrobe.length} 件单品在库</p>
        </div>
        
        <div className="flex gap-3 w-full md:w-auto">
           <div className="relative flex-1 md:w-64">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
             <input 
               type="text" 
               placeholder="搜索衣服、颜色、标签..." 
               className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
               value={search}
               onChange={(e) => setSearch(e.target.value)}
             />
           </div>
           <button 
             onClick={() => setShowUploadModal(true)}
             className="bg-primary hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-colors shadow-sm whitespace-nowrap"
           >
             <Plus size={16} /> 添加
           </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
        {(['all', 'top', 'bottom', 'outerwear', 'shoes', 'accessory'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === type 
                ? 'bg-black text-white' 
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {type === 'all' ? '全部' : 
             type === 'top' ? '上装' :
             type === 'bottom' ? '下装' :
             type === 'outerwear' ? '外套' :
             type === 'shoes' ? '鞋履' : '配饰'}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-4 pb-20">
        {filteredItems.map((item) => (
          <div key={item.id} className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300 relative">
            <div className="aspect-[3/4] overflow-hidden bg-gray-50 relative">
              <img 
                src={item.image} 
                alt={item.category} 
                className="w-full h-full object-contain p-2 object-center group-hover:scale-105 transition-transform duration-500" 
              />
              {/* Action Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                 <button 
                    onClick={() => setEditingItem(item)}
                    className="p-2 bg-white rounded-full text-gray-700 hover:text-primary hover:scale-110 transition-all"
                    title="编辑"
                 >
                    <Edit size={18} />
                 </button>
                 <button 
                    onClick={() => handleDeleteClick(item.id)}
                    className="p-2 bg-white rounded-full text-gray-700 hover:text-red-600 hover:scale-110 transition-all"
                    title="删除"
                 >
                    <Trash2 size={18} />
                 </button>
              </div>
            </div>
            <div className="p-3">
              <div className="flex justify-between items-start">
                <div className="min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 truncate">{item.category}</h3>
                  <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                    <Box size={10} />
                    <span className="truncate">{item.location || '衣柜'}</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {item.tags.slice(0,2).map(tag => (
                  <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-md">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">上传新衣物</h3>
              <button onClick={() => setShowUploadModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            {isUploading ? (
              <div className="flex flex-col items-center justify-center py-12 text-center space-y-4">
                <div className="relative">
                    <Loader2 className="animate-spin text-primary" size={48} />
                    <Sparkles className="absolute -top-2 -right-2 text-yellow-400 animate-bounce" size={20} />
                </div>
                <div>
                  <p className="font-medium text-gray-900">AI 正在智能抠图...</p>
                  <p className="text-sm text-gray-500 mt-1">正在移除背景并识别属性</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-12 flex flex-col items-center justify-center text-gray-500 hover:border-primary hover:bg-primary/5 hover:text-primary transition-colors cursor-pointer"
                >
                  <Upload size={32} className="mb-3" />
                  <p className="font-medium">点击上传照片</p>
                  <p className="text-xs mt-1">支持 JPG, PNG (最大 5MB)</p>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                </div>
                <div className="bg-blue-50 p-4 rounded-lg text-xs text-blue-700 flex gap-2">
                  <ImageIcon size={16} className="shrink-0" />
                  <span>
                      AI 将自动识别衣物并进行<b>智能抠图</b>，建议使用背景对比度较高的照片。
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">编辑衣物</h3>
                    <button onClick={() => setEditingItem(null)} className="text-gray-400 hover:text-gray-600">
                        <X size={24} />
                    </button>
                </div>

                <div className="flex gap-4 mb-6">
                    <div className="w-24 h-24 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 shrink-0">
                        <img src={editingItem.image} className="w-full h-full object-contain" alt="preview" />
                    </div>
                    <div className="flex-1 text-sm text-gray-500 space-y-1">
                        <p>背景已自动移除。</p>
                        <p>ID: {editingItem.id.slice(0, 8)}...</p>
                    </div>
                </div>

                <form onSubmit={handleSaveEdit} className="space-y-4 max-h-[50vh] overflow-y-auto pr-2">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">品名 (Category)</label>
                        <input 
                            type="text" 
                            value={editingItem.category} 
                            onChange={e => setEditingItem({...editingItem, category: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">存放位置 (Storage Location)</label>
                        <input 
                            type="text" 
                            value={editingItem.location || ''} 
                            onChange={e => setEditingItem({...editingItem, location: e.target.value})}
                            placeholder="例如: 主卧衣柜、收纳箱 1"
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">类型 (Type)</label>
                            <select 
                                value={editingItem.type}
                                onChange={e => setEditingItem({...editingItem, type: e.target.value as ClothingType})}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white"
                            >
                                <option value="top">上装 (Top)</option>
                                <option value="bottom">下装 (Bottom)</option>
                                <option value="outerwear">外套 (Outerwear)</option>
                                <option value="shoes">鞋履 (Shoes)</option>
                                <option value="accessory">配饰 (Accessory)</option>
                                <option value="full">套装 (Full Body)</option>
                            </select>
                        </div>
                        <div>
                             <label className="block text-sm font-medium text-gray-700 mb-1">颜色 (Color)</label>
                             <input 
                                type="text" 
                                value={editingItem.color} 
                                onChange={e => setEditingItem({...editingItem, color: e.target.value})}
                                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                            />
                        </div>
                    </div>

                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">季节 (Season)</label>
                         <select 
                            value={editingItem.season || 'All'}
                            onChange={e => setEditingItem({...editingItem, season: e.target.value})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none bg-white"
                        >
                            <option value="All">四季 (All)</option>
                            <option value="Spring">春 (Spring)</option>
                            <option value="Summer">夏 (Summer)</option>
                            <option value="Fall">秋 (Fall)</option>
                            <option value="Winter">冬 (Winter)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">标签 (Tags)</label>
                        <input 
                            type="text" 
                            value={editingItem.tags.join(', ')}
                            onChange={e => setEditingItem({...editingItem, tags: e.target.value.split(',').map(t => t.trim()).filter(Boolean)})}
                            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                        />
                    </div>

                    <div className="pt-4 flex gap-3">
                         <button 
                            type="button"
                            onClick={() => handleDeleteClick(editingItem.id)}
                            className="px-4 py-2 text-red-600 bg-red-50 rounded-lg font-medium hover:bg-red-100 transition-colors"
                         >
                            删除
                         </button>
                         <div className="flex-1"></div>
                         <button 
                            type="button"
                            onClick={() => setEditingItem(null)}
                            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                         >
                            取消
                         </button>
                         <button 
                            type="submit"
                            className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-indigo-700 transition-colors shadow-sm flex items-center gap-2"
                         >
                            <Check size={18} /> 保存
                         </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};
