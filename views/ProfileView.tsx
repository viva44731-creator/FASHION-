import React from 'react';
import { UserProfile } from '../types';
import { Settings, CreditCard, Bell, HelpCircle, Camera } from 'lucide-react';

interface ProfileProps {
  user: UserProfile;
}

export const ProfileView: React.FC<ProfileProps> = ({ user }) => {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 flex flex-col items-center md:flex-row md:items-start gap-6 mb-6">
        <div className="relative">
            <img src={user.avatar} alt={user.name} className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md" />
            <button className="absolute bottom-0 right-0 bg-black text-white p-2 rounded-full hover:bg-gray-800">
                <Camera size={14} />
            </button>
        </div>
        <div className="text-center md:text-left flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
            <p className="text-gray-500 text-sm mb-4">Fashion Enthusiast · Joined 2023</p>
            <div className="flex justify-center md:justify-start gap-6 text-sm">
                <div className="text-center md:text-left">
                    <span className="block font-bold text-gray-900 text-lg">{user.stats.totalItems}</span>
                    <span className="text-gray-400">Items</span>
                </div>
                <div className="text-center md:text-left">
                    <span className="block font-bold text-gray-900 text-lg">{user.stats.totalOutfits}</span>
                    <span className="text-gray-400">Outfits</span>
                </div>
                <div className="text-center md:text-left">
                    <span className="block font-bold text-green-600 text-lg">{user.stats.styleScore}</span>
                    <span className="text-gray-400">Style Score</span>
                </div>
            </div>
        </div>
        <button className="px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">
            编辑资料
        </button>
      </div>

      {/* Body Measurement Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-bold text-gray-900 mb-4">身材数据 (用于虚拟试衣)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 bg-gray-50 rounded-lg text-center">
                <div className="text-xs text-gray-500 mb-1">身高</div>
                <div className="font-semibold text-gray-900">165 cm</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
                <div className="text-xs text-gray-500 mb-1">体重</div>
                <div className="font-semibold text-gray-900">52 kg</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
                <div className="text-xs text-gray-500 mb-1">胸围</div>
                <div className="font-semibold text-gray-900">86 cm</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-center">
                <div className="text-xs text-gray-500 mb-1">腰围</div>
                <div className="font-semibold text-gray-900">64 cm</div>
            </div>
        </div>
      </div>

      {/* Menu Options */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <MenuItem icon={<Settings size={20} />} label="设置" />
        <MenuItem icon={<Bell size={20} />} label="通知" badge="2" />
        <MenuItem icon={<CreditCard size={20} />} label="会员订阅" subLabel="Pro Plan Active" />
        <MenuItem icon={<HelpCircle size={20} />} label="帮助与反馈" />
      </div>
    </div>
  );
};

const MenuItem = ({ icon, label, subLabel, badge }: { icon: React.ReactNode, label: string, subLabel?: string, badge?: string }) => (
    <div className="flex items-center gap-4 p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors last:border-0">
        <div className="text-gray-400">{icon}</div>
        <div className="flex-1">
            <div className="font-medium text-gray-900">{label}</div>
            {subLabel && <div className="text-xs text-gray-400">{subLabel}</div>}
        </div>
        {badge && <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{badge}</span>}
    </div>
);
