import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Users,
  Calendar,
  FileText,
  CreditCard,
  Monitor,
  DollarSign,
  ArrowUpRight,
} from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  trend?: string;
  variant?: 'primary' | 'success' | 'warning' | 'error' | 'teal';
  icon?: React.ReactNode;
  href?: string;
}

const variantColors: Record<string, { bg: string; text: string; border: string }> = {
  primary: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-100' },
  success: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-100' },
  warning: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-100' },
  error: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-100' },
  teal: { bg: 'bg-teal-50', text: 'text-teal-600', border: 'border-teal-100' },
};

const iconMap: Record<string, React.ElementType> = {
  users: Users,
  activity: Activity,
  calendar: Calendar,
  'file-text': FileText,
  'credit-card': CreditCard,
  monitor: Monitor,
  'dollar-sign': DollarSign,
  default: Monitor,
};

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, trend, variant = 'primary', icon, href }) => {
  const colors = variantColors[variant];
  const Icon = iconMap[title.toLowerCase().replace(/\s+/g, '-')] || iconMap.default;
  const isPositive = trend === 'up' || trend === 'positive';
  const isNegative = trend === 'down' || trend === 'negative';
  const trendColor = isPositive ? 'text-green-600' : isNegative ? 'text-red-600' : 'text-secondaryText';
  const trendDir = isPositive ? '▲' : isNegative ? '▼' : '';

  return (
    <div
      className={`card ${href ? 'cursor-pointer group hover:bg-blue-50/50 transition-colors duration-200' : ''}`}
    >
      <div className="flex justify-between items-start mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${colors.bg} ${colors.border}`}>
          {icon || <Icon className={`w-5 h-5 ${colors.text}`} />}
        </div>
        {href && <ArrowUpRight className="w-4 h-4 text-secondaryText group-hover:text-primaryText transition-colors" />}
      </div>
      <p className="text-sm font-medium text-secondaryText mb-1">{title}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-primaryText font-sans tabular-nums">{value}</span>
        {trend && (
          <span className={`text-xs font-medium ${trendColor}`}>
            {trendDir} {trend}
          </span>
        )}
      </div>
      {href && (
        <Link to={href} className="mt-4 inline-flex items-center gap-1 text-sm text-primaryText hover:text-blue-600 transition-colors">
          View details <span className="w-3 h-3 text-blue-600">→</span>
        </Link>
      )}
    </div>
  );
};
