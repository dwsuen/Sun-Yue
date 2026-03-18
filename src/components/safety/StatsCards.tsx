'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SafetyStatistics } from '@/types/safety';
import { AlertTriangle, CheckCircle, ClipboardCheck, Users, AlertCircle, BarChart3, IdCard, Clock } from 'lucide-react';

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
    {
      title: '特种作业人员',
      value: statistics.totalSpecialWorkers || 0,
      icon: IdCard,
      color: 'text-cyan-600',
      bgColor: 'bg-cyan-50',
      subText: `${statistics.validCertificates || 0}人证书有效`,
    },
    {
      title: '证书即将到期',
      value: statistics.expiringCertificates || 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      subText: `${statistics.expiredCertificates || 0}人证书已过期`,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
      {stats.map((stat) => (
        <Card key={stat.title}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-medium text-gray-600">
              {stat.title}
            </CardTitle>
            <div className={`p-1.5 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className={`text-xl font-bold ${stat.color}`}>{stat.value}</div>
            {stat.subText && (
              <p className="text-xs text-gray-500 mt-0.5">{stat.subText}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
