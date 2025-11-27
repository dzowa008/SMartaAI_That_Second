import React from 'react';

interface StatCardProps {
  icon: React.ReactNode;
  title: string;
  value: string;
  change: string;
  color: string;
  changeColor: string;
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, change, color, changeColor }) => {
  return (
    <div className="bg-[#192237] p-5 rounded-2xl shadow-lg flex flex-col justify-between h-48">
      <div>
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
        <p className="text-slate-400 text-sm mt-4">{title}</p>
      </div>
      <div className="text-right">
        <p className={`text-xs font-semibold ${changeColor}`}>{change}</p>
        <p className="text-white text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
