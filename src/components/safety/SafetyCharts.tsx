'use client';

import { SafetyHazard, SafetyCheck, SafetyTraining, AccidentRecord } from '@/types/safety';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SafetyChartsProps {
  hazards: SafetyHazard[];
  checks: SafetyCheck[];
  trainings: SafetyTraining[];
  accidents: AccidentRecord[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export function SafetyCharts({ hazards, checks, trainings, accidents }: SafetyChartsProps) {
  // 隐患类型分布
  const hazardCategoryData = Object.entries(
    hazards.reduce((acc, h) => {
      acc[h.category] = (acc[h.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // 隐患状态分布
  const hazardStatusData = Object.entries(
    hazards.reduce((acc, h) => {
      acc[h.status] = (acc[h.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // 隐患等级分布
  const hazardLevelData = Object.entries(
    hazards.reduce((acc, h) => {
      acc[h.level] = (acc[h.level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // 检查合格率趋势（按月份）
  const checkTrendData = Object.entries(
    checks.reduce((acc, c) => {
      const month = c.checkDate.substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = { total: 0, passed: 0 };
      }
      acc[month].total++;
      if (c.result === '合格' || c.result === '整改后合格') {
        acc[month].passed++;
      }
      return acc;
    }, {} as Record<string, { total: number; passed: number }>)
  )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, data]) => ({
      month: month.substring(5), // MM
      rate: Math.round((data.passed / data.total) * 100),
    }));

  // 培训统计
  const trainingTypeData = Object.entries(
    trainings.reduce((acc, t) => {
      acc[t.trainingType] = (acc[t.trainingType] || 0) + t.participants;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // 各项目隐患数量
  const projectHazardData = Object.entries(
    hazards.reduce((acc, h) => {
      acc[h.projectName] = (acc[h.projectName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name: name.length > 10 ? name.substring(0, 10) + '...' : name, value }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 隐患类型分布 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患类型分布</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={hazardCategoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {hazardCategoryData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 隐患状态分布 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患状态分布</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={hazardStatusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" name="数量" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 隐患等级统计 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患等级统计</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={hazardLevelData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#82ca9d" name="数量" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 各项目隐患数量 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">各项目隐患数量</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={projectHazardData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip />
              <Bar dataKey="value" fill="#ffc658" name="隐患数" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 检查合格率趋势 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">检查合格率趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={checkTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="rate" stroke="#8884d8" strokeWidth={2} name="合格率(%)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 培训人数统计 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">培训人数统计（按类型）</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={trainingTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {trainingTypeData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
