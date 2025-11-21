import React from 'react';
import { ClothingItem, Outfit, UserProfile, ViewState } from '../types';
import { ArrowRight, Sun, Calendar, Sparkles } from 'lucide-react';

interface DashboardProps {
  user: UserProfile;
  wardrobe: ClothingItem[];
  outfits: Outfit[];
  onChangeView: (view: ViewState) => void;
}

export const DashboardView: React.FC<DashboardProps> = ({ user, wardrobe, outfits, onChangeView }) => {
  // Mock weather data
  const weather = { temp: 24, condition: 'Sunny', location: 'Shanghai' };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">早安, {user.name}</h2>
          <p className="text-gray-500 mt-1">今天是个搭配的好日子 ✨</p>
        </div>
        <button 
            onClick={() => onChangeView('wardrobe')}
            className="bg-black text-white px-6 py-3 rounded-full font-medium hover:bg-gray-800 transition-colors flex items-center gap-2"
        >
            上传新衣物 <ArrowRight size={18} />
        </button>
      </div>

      {/* Weather & Suggestion Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl">
            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="bg-white/20 backdrop-blur-md p-2 rounded-lg">
                        <Sun className="text-yellow-300" size={24} />
                    </div>
                    <div>
                        <div className="font-semibold">{weather.location} · {weather.temp}°C</div>
                        <div className="text-indigo-100 text-sm">{weather.condition}</div>
                    </div>
                </div>
                <h3 className="text-2xl font-bold mb-2">今日穿搭灵感</h3>
                <p className="text-indigo-100 max-w-md mb-6">
                    天气晴朗，适合穿轻薄透气的棉质T恤搭配浅色牛仔裤。别忘了带上墨镜！
                </p>
                <button 
                    onClick={() => onChangeView('studio')}
                    className="bg-white text-indigo-600 px-5 py-2 rounded-xl font-semibold text-sm hover:bg-indigo-50 transition-colors"
                >
                    去试衣间搭配
                </button>
            </div>
            {/* Decorative circles */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 bg-black/10 rounded-full blur-3xl"></div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col justify-between">
            <div>
                <div className="flex items-center gap-2 text-gray-500 mb-4">
                    <Calendar size={18} />
                    <span className="text-sm font-medium">穿搭日历</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">本周回顾</h3>
                <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar pb-2">
                    {[1, 2, 3, 4, 5].map((d) => (
                        <div key={d} className="flex-shrink-0 w-12 h-16 rounded-lg bg-gray-50 border border-gray-100 flex flex-col items-center justify-center">
                            <span className="text-xs text-gray-400">周{d}</span>
                            <div className={`w-2 h-2 rounded-full mt-2 ${d < 4 ? 'bg-green-400' : 'bg-gray-300'}`}></div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-50">
                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">搭配率</span>
                    <span className="font-bold text-green-600">85%</span>
                </div>
            </div>
        </div>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="衣物总数" value={wardrobe.length} icon="👕" color="bg-blue-50 text-blue-600" />
        <StatCard label="已存搭配" value={outfits.length} icon="✨" color="bg-purple-50 text-purple-600" />
        <StatCard label="总价值 (估)" value="¥2.4k" icon="💰" color="bg-green-50 text-green-600" />
        <StatCard label="闲置率" value="12%" icon="📉" color="bg-orange-50 text-orange-600" />
      </div>

      {/* Recent Additions */}
      <div>
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-bold text-gray-900">最近添加</h3>
            <button onClick={() => onChangeView('wardrobe')} className="text-sm text-primary font-medium hover:underline">查看全部</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {wardrobe.slice(0, 6).map(item => (
                <div key={item.id} className="aspect-square rounded-xl bg-white border border-gray-100 p-2 shadow-sm hover:shadow-md transition-shadow group relative">
                    <img src={item.image} alt={item.category} className="w-full h-full object-cover rounded-lg" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white text-xs font-medium">
                        {item.category}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ label, value, icon, color }: { label: string, value: string | number, icon: string, color: string }) => (
    <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${color}`}>
            {icon}
        </div>
        <div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
        </div>
    </div>
);
