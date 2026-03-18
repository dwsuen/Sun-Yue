'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ClassificationResult } from './DailyCheckForm';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface DailyCheckItem {
  id: string;
  problem: string;
  result: ClassificationResult;
  timestamp: Date;
}

interface DailyCheckStatsProps {
  items: DailyCheckItem[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

const levelColors: Record<string, string> = {
  '一般': 'bg-blue-100 text-blue-800',
  '较大': 'bg-yellow-100 text-yellow-800',
  '重大': 'bg-orange-100 text-orange-800',
  '特别重大': 'bg-red-100 text-red-800',
};

const urgencyColors: Record<string, string> = {
  '紧急': 'bg-red-100 text-red-800',
  '较急': 'bg-orange-100 text-orange-800',
  '一般': 'bg-green-100 text-green-800',
};

const categoryColors: Record<string, string> = {
  '高处坠落': 'bg-purple-100 text-purple-800',
  '坍塌': 'bg-red-100 text-red-800',
  '物体打击': 'bg-yellow-100 text-yellow-800',
  '机械伤害': 'bg-orange-100 text-orange-800',
  '触电': 'bg-blue-100 text-blue-800',
  '火灾': 'bg-red-100 text-red-800',
  '其他': 'bg-gray-100 text-gray-800',
};

export function DailyCheckStats({ items }: DailyCheckStatsProps) {
  if (items.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>今日检查统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            暂无检查记录，请先输入安全问题进行分类
          </div>
        </CardContent>
      </Card>
    );
  }

  // 统计数据
  const categoryStats = items.reduce((acc, item) => {
    acc[item.result.category] = (acc[item.result.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const levelStats = items.reduce((acc, item) => {
    acc[item.result.level] = (acc[item.result.level] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const urgencyStats = items.reduce((acc, item) => {
    acc[item.result.urgency] = (acc[item.result.urgency] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = Object.entries(categoryStats).map(([name, value]) => ({
    name,
    value,
  }));

  const levelData = Object.entries(levelStats).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <div className="space-y-4">
      {/* 汇总统计 */}
      <Card>
        <CardHeader>
          <CardTitle>今日检查统计</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{items.length}</div>
              <div className="text-sm text-gray-600">问题总数</div>
            </div>
            <div className="text-center p-3 bg-red-50 rounded-lg">
              <div className="text-2xl font-bold text-red-600">
                {levelStats['重大'] || 0 + (levelStats['特别重大'] || 0)}
              </div>
              <div className="text-sm text-gray-600">重大隐患</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {urgencyStats['紧急'] || 0}
              </div>
              <div className="text-sm text-gray-600">紧急问题</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Object.keys(categoryStats).length}
              </div>
              <div className="text-sm text-gray-600">问题类型</div>
            </div>
          </div>

          {/* 图表 */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">隐患类型分布</h4>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">隐患等级分布</h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={levelData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#8884d8" name="数量" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 问题列表 */}
      <Card>
        <CardHeader>
          <CardTitle>今日问题列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-gray-900">
                        {index + 1}. {item.problem}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-2">
                      <Badge className={categoryColors[item.result.category] || categoryColors['其他']}>
                        {item.result.category}
                      </Badge>
                      <Badge className={levelColors[item.result.level] || levelColors['一般']}>
                        {item.result.level}
                      </Badge>
                      <Badge className={urgencyColors[item.result.urgency] || urgencyColors['一般']}>
                        {item.result.urgency}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mt-2">
                      <span className="font-medium">整改建议：</span>
                      {item.result.rectificationMeasure}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.timestamp.toLocaleTimeString('zh-CN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
