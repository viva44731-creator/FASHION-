import React from 'react';
import { ClothingItem, Outfit } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

interface AnalysisProps {
  wardrobe: ClothingItem[];
  outfits: Outfit[];
}

const COLORS = ['#4f46e5', '#ec4899', '#8b5cf6', '#10b981', '#f59e0b', '#6366f1'];

export const AnalysisView: React.FC<AnalysisProps> = ({ wardrobe, outfits }) => {
  
  // Prepare Data for Category Distribution
  const categoryData = React.useMemo(() => {
    const counts: Record<string, number> = {};
    wardrobe.forEach(item => {
        counts[item.type] = (counts[item.type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [wardrobe]);

  // Prepare Data for Seasonality
  const seasonData = React.useMemo(() => {
    const counts: Record<string, number> = { Summer: 0, Winter: 0, Fall: 0, Spring: 0, All: 0 };
    wardrobe.forEach(item => {
        const s = item.season || 'All';
        counts[s] = (counts[s] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [wardrobe]);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">衣橱数据分析</h2>
        <p className="text-gray-500 mt-1">了解你的穿衣习惯与库存分布</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Category Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-6">衣物类别分布</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={categoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            fill="#8884d8"
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Season Chart */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-gray-800 mb-6">季节性统计</h3>
            <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={seasonData}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                        <Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Text Analysis */}
        <div className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-2xl p-8 text-white md:col-span-2">
            <h3 className="text-xl font-bold mb-4">AI 风格报告</h3>
            <div className="grid md:grid-cols-3 gap-8">
                <div>
                    <div className="text-gray-400 text-sm mb-1">主导色系</div>
                    <div className="text-2xl font-semibold text-indigo-300">中性色 & 蓝色</div>
                    <p className="text-sm text-gray-400 mt-2">你的衣柜偏向简约职场风，基础款占比较高。</p>
                </div>
                <div>
                    <div className="text-gray-400 text-sm mb-1">建议补充</div>
                    <div className="text-2xl font-semibold text-pink-300">亮色配饰</div>
                    <p className="text-sm text-gray-400 mt-2">尝试增加一些高饱和度的丝巾或包袋来点亮造型。</p>
                </div>
                <div>
                    <div className="text-gray-400 text-sm mb-1">闲置预警</div>
                    <div className="text-2xl font-semibold text-orange-300">3 件单品</div>
                    <p className="text-sm text-gray-400 mt-2">超过 90 天未使用的外套，建议考虑清理或重新搭配。</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
