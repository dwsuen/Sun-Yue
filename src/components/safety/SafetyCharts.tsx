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

  // 安全检查问题数量趋势（按周统计）
  const checkIssueTrendData = (() => {
    // 辅助函数：获取日期所在周的开始日期（周一）
    const getWeekStart = (dateStr: string): string => {
      const date = new Date(dateStr);
      const day = date.getDay();
      const diff = date.getDate() - day + (day === 0 ? -6 : 1); // 调整为周一
      date.setDate(diff);
      return date.toISOString().split('T')[0];
    };

    // 辅助函数：获取周数（一年中的第几周）
    const getWeekNumber = (dateStr: string): number => {
      const date = new Date(dateStr);
      const startOfYear = new Date(date.getFullYear(), 0, 1);
      const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
      return Math.ceil((days + startOfYear.getDay() + 1) / 7);
    };

    // 按周聚合数据
    const weeklyData = checks.reduce((acc, c) => {
      const weekStart = getWeekStart(c.checkDate);
      if (!acc[weekStart]) {
        acc[weekStart] = { total: 0, issues: 0 };
      }
      acc[weekStart].total++;
      // 不合格的记录算作问题
      if (c.result === '不合格') {
        acc[weekStart].issues++;
      }
      return acc;
    }, {} as Record<string, { total: number; issues: number }>);

    // 按日期排序，取最近12周，确保从早到晚（周数从小到大）
    const sortedEntries = Object.entries(weeklyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12);

    return sortedEntries
      .map(([weekStart, data]) => ({
        week: `第${getWeekNumber(weekStart)}周`,
        total: data.total,
        issues: data.issues,
        weekNum: getWeekNumber(weekStart), // 用于排序
      }))
      .sort((a, b) => a.weekNum - b.weekNum) // 按周数从小到大排序
      .map(({ weekNum, ...rest }) => rest); // 移除 weekNum 字段
  })();

  // 培训统计
  const trainingTypeData = Object.entries(
    trainings.reduce((acc, t) => {
      acc[t.trainingType] = (acc[t.trainingType] || 0) + 1;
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
      {/* 安全检查问题数量趋势 */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">安全检查问题数量趋势（按周统计）</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={checkIssueTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="total" 
                stroke="#8884d8" 
                strokeWidth={2} 
                name="检查总数" 
              />
              <Line 
                type="monotone" 
                dataKey="issues" 
                stroke="#ff7300" 
                strokeWidth={2} 
                name="问题数量" 
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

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
