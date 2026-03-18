'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SafetyStatistics } from '@/types/safety';
import { AlertTriangle, CheckCircle, ClipboardCheck, Users, AlertCircle, BarChart3 } from 'lucide-react';

interface StatsCardsProps {
  statistics: SafetyStatistics;
}

export function StatsCards({ statistics }: StatsCardsProps) {
  const stats = [
    {
      title: '隐患总数',
      value: statistics.totalHazards,
      icon: AlertTriangle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: '待整改隐患',
      value: statistics.pendingHazards,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
    },
    {
      title: '已整改隐患',
      value: statistics.completedHazards,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: '检查合格率',
      value: `${statistics.passRate}%`,
      icon: BarChart3,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: '安全培训',
      value: statistics.totalTrainings,
      icon: ClipboardCheck,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      subText: `${statistics.totalParticipants}人次参训`,
    },
    {
      title: '事故记录',
      value: statistics.totalAccidents,
      icon: AlertCircle,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
      subText: `${statistics.totalCasualties}人伤亡`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            {stat.subText && (
              <p className="text-xs text-gray-500 mt-1">{stat.subText}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
