'use client';

import { SafetyHazard, SafetyCheck, SafetyTraining, AccidentRecord, TrainingType, HSEAssessment } from '@/types/safety';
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
  hseAssessments?: HSEAssessment[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

export function SafetyCharts({ hazards, checks, trainings, accidents, hseAssessments = [] }: SafetyChartsProps) {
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
    // 辅助函数：获取ISO周数（一年中的第几周，符合法定日历）
    const getISOWeek = (dateStr: string): number => {
      const date = new Date(dateStr);
      const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      const dayNum = d.getUTCDay() || 7;
      d.setUTCDate(d.getUTCDate() + 4 - dayNum);
      const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
      return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    };

    // 辅助函数：获取日期所在的周标识（年-周）
    const getWeekKey = (dateStr: string): string => {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const week = getISOWeek(dateStr);
      return `${year}-${week.toString().padStart(2, '0')}`;
    };

    // 按周聚合数据
    const weeklyData = checks.reduce((acc, c) => {
      const weekKey = getWeekKey(c.checkDate);
      if (!acc[weekKey]) {
        acc[weekKey] = { total: 0, issues: 0 };
      }
      acc[weekKey].total++;
      // 不合格的记录算作问题
      if (c.result === '不合格') {
        acc[weekKey].issues++;
      }
      return acc;
    }, {} as Record<string, { total: number; issues: number }>);

    // 按周标识排序，填充缺失的周，确保周数连续
    const sorted = Object.entries(weeklyData)
      .sort(([a], [b]) => a.localeCompare(b));
    
    if (sorted.length === 0) return [];
    
    // 取最近12周的数据范围
    const recentSorted = sorted.slice(-12);
    const startWeekKey = recentSorted[0][0];
    const endWeekKey = recentSorted[recentSorted.length - 1][0];
    
    // 解析起始和结束的年、周
    const [startYear, startWeek] = startWeekKey.split('-').map(Number);
    const [endYear, endWeek] = endWeekKey.split('-').map(Number);
    
    // 生成连续的周序列（按年-周顺序，确保从小到大）
    const continuousData: { week: string; total: number; issues: number; sortKey: string }[] = [];
    let currentYear = startYear;
    let currentWeek = startWeek;
    
    while (currentYear < endYear || (currentYear === endYear && currentWeek <= endWeek)) {
      const weekKey = `${currentYear}-${currentWeek.toString().padStart(2, '0')}`;
      const data = weeklyData[weekKey] || { total: 0, issues: 0 };
      
      // 显示格式：同年只显示周数，跨年显示年份
      const weekLabel = startYear === endYear 
        ? `第${currentWeek}周` 
        : `${currentYear}年第${currentWeek}周`;
      
      continuousData.push({
        week: weekLabel,
        total: data.total,
        issues: data.issues,
        sortKey: weekKey,
      });
      
      // 移动到下一周
      currentWeek++;
      if (currentWeek > 53) {
        currentWeek = 1;
        currentYear++;
      }
    }
    
    // 再次确保按 sortKey 排序（从小到大）
    return continuousData.sort((a, b) => a.sortKey.localeCompare(b.sortKey)).map(({ sortKey, ...rest }) => rest);
  })();

  // 培训统计 - 按月份和培训类型
  const trainingByMonthAndType = (() => {
    const trainingTypes: TrainingType[] = ['入场教育', '专项培训', '安全交底', '应急演练', '三级安全教育'];
    
    // 按月份和类型聚合
    const monthlyData = trainings.reduce((acc, t) => {
      const month = t.trainingDate.substring(0, 7); // YYYY-MM
      if (!acc[month]) {
        acc[month] = {} as Record<TrainingType, number>;
        trainingTypes.forEach(type => acc[month][type] = 0);
      }
      acc[month][t.trainingType] = (acc[month][t.trainingType] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<TrainingType, number>>);

    // 排序并取最近12个月
    const sortedMonths = Object.keys(monthlyData).sort();
    const recentMonths = sortedMonths.slice(-12);

    return recentMonths.map(month => {
      const label = `${parseInt(month.split('-')[1])}月`;
      return {
        month: label,
        fullMonth: month,
        入场教育: monthlyData[month]['入场教育'] || 0,
        专项培训: monthlyData[month]['专项培训'] || 0,
        安全交底: monthlyData[month]['安全交底'] || 0,
        应急演练: monthlyData[month]['应急演练'] || 0,
        三级安全教育: monthlyData[month]['三级安全教育'] || 0,
      };
    });
  })();

  // 培训类型分布
  const trainingTypeData = Object.entries(
    trainings.reduce((acc, t) => {
      acc[t.trainingType] = (acc[t.trainingType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // HSE考核统计 - 按考核对象
  const assessmentByTarget = Object.entries(
    hseAssessments.reduce((acc, a) => {
      acc[a.targetName] = (acc[a.targetName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // HSE考核统计 - 按违章类型
  const assessmentByViolationType = Object.entries(
    hseAssessments.reduce((acc, a) => {
      if (a.violationType) {
        acc[a.violationType] = (acc[a.violationType] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // HSE考核统计 - 按考核对象的金额汇总
  const amountByTarget = Object.entries(
    hseAssessments.reduce((acc, a) => {
      acc[a.targetName] = (acc[a.targetName] || 0) + (a.amount || 0);
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value: Math.round(value) }))
   .sort((a, b) => b.value - a.value)
   .slice(0, 10); // 取前10名

  // HSE考核统计 - 按违章类型的金额汇总
  const amountByViolationType = Object.entries(
    hseAssessments.reduce((acc, a) => {
      if (a.violationType) {
        acc[a.violationType] = (acc[a.violationType] || 0) + (a.amount || 0);
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value: Math.round(value) }));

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

      {/* 培训人数趋势（按月份和类型） */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-lg">培训人数趋势（按月份和类型）</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={trainingByMonthAndType}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="入场教育" stackId="a" fill="#3b82f6" name="入场教育" />
              <Bar dataKey="专项培训" stackId="a" fill="#8b5cf6" name="专项培训" />
              <Bar dataKey="安全交底" stackId="a" fill="#22c55e" name="安全交底" />
              <Bar dataKey="应急演练" stackId="a" fill="#f97316" name="应急演练" />
              <Bar dataKey="三级安全教育" stackId="a" fill="#ef4444" name="三级安全教育" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 培训类型分布 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">培训类型分布</CardTitle>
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

      {/* HSE考核统计区块 */}
      {hseAssessments.length > 0 && (
        <>
          <div className="lg:col-span-2 flex items-center pt-4">
            <h3 className="text-lg font-semibold text-gray-800">HSE考核统计</h3>
            <div className="flex-1 h-px bg-gray-200 ml-4" />
          </div>

          {/* HSE考核 - 考核对象分布 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">考核对象分布</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={assessmentByTarget}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name.length > 6 ? name.slice(0, 6) + '...' : name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {assessmentByTarget.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* HSE考核 - 违章类型分布 */}
          {assessmentByViolationType.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">违章类型分布</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={assessmentByViolationType}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={60}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      <Cell fill="#ef4444" />
                      <Cell fill="#f97316" />
                      <Cell fill="#eab308" />
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {/* HSE考核 - 考核金额排名 */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">考核金额排名（前10）</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={amountByTarget} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => `${value.toLocaleString()} 元`} />
                  <Bar dataKey="value" fill="#ef4444" name="考核金额" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* HSE考核 - 违章类型金额汇总 */}
          {amountByViolationType.length > 0 && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">违章类型金额汇总</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={amountByViolationType}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value: number) => `${value.toLocaleString()} 元`} />
                    <Bar dataKey="value" name="考核金额">
                      <Cell fill="#ef4444" />
                      <Cell fill="#f97316" />
                      <Cell fill="#eab308" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
