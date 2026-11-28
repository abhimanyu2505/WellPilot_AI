import React from 'react';
import { ActionType } from '../../types';
import { CheckCircle2, ArrowUpRight, ArrowDownRight, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface ActionBadgeProps {
  action: ActionType;
  size?: 'sm' | 'md' | 'lg';
}

export const ActionBadge: React.FC<ActionBadgeProps> = ({ action, size = 'md' }) => {
  const { t } = useTranslation();

  const badgeConfig = {
    MAINTAIN: {
      label: t('actions.MAINTAIN'),
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
    },
    OPEN_CHOKE: {
      label: t('actions.OPEN_CHOKE'),
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: ArrowUpRight,
    },
    CLOSE_CHOKE: {
      label: t('actions.CLOSE_CHOKE'),
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      icon: ArrowDownRight,
    },
    THRESHOLD_WARN: {
      label: t('actions.THRESHOLD_WARN'),
      bg: 'bg-rose-50 text-rose-700 border-rose-200',
      icon: AlertTriangle,
    },
  }[action];

  const Icon = badgeConfig.icon;

  const sizeStyles = {
    sm: 'text-[10px] px-2 py-0.5 space-x-1',
    md: 'text-xs px-2.5 py-1 space-x-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 space-x-2 font-bold',
  }[size];

  return (
    <span className={`inline-flex items-center rounded-full border ${badgeConfig.bg} ${sizeStyles} shadow-2xs`}>
      <Icon className={size === 'sm' ? 'w-3 h-3' : size === 'lg' ? 'w-4 h-4' : 'w-3.5 h-3.5'} />
      <span>{badgeConfig.label}</span>
    </span>
  );
};
