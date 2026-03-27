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
      } else {
        acc['其他'] = (acc['其他'] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  // HSE考核统计 - 按违章类型的金额汇总
  const amountByViolationType = Object.entries(
    hseAssessments.reduce((acc, a) => {
      if (a.violationType) {
        acc[a.violationType] = (acc[a.violationType] || 0) + (a.amount || 0);
      } else {
        acc['其他'] = (acc['其他'] || 0) + (a.amount || 0);
      }
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value: Math.round(value) }));

  // HSE考核总金额
  const totalAmount = hseAssessments.reduce((sum, a) => sum + (a.amount || 0), 0);

  // 违章类型颜色映射
  const violationTypeColors: Record<string, string> = {
    '违章指挥': '#ef4444',
    '违章操作': '#f97316',
    '违反劳动纪律': '#eab308',
    '其他': '#6b7280',
  };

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

          {/* HSE考核 - 嵌套饼图 + 金额统计 */}
          <Card className="lg:col-span-2">
            <CardContent className="pt-6">
              <div className="flex flex-col lg:flex-row items-center gap-6">
                {/* 嵌套饼图 */}
                <div className="flex-shrink-0">
                  <ResponsiveContainer width={320} height={280}>
                    <PieChart>
                      {/* 外环 - 考核对象 */}
                      <Pie
                        data={assessmentByTarget}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {assessmentByTarget.map((_, index) => (
                          <Cell key={`outer-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      {/* 内环 - 违章类型 */}
                      <Pie
                        data={assessmentByViolationType}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={75}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {assessmentByViolationType.map((entry, index) => (
                          <Cell 
                            key={`inner-${index}`} 
                            fill={violationTypeColors[entry.name] || '#6b7280'} 
                          />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: number, name: string, props: any) => {
                          const payload = props.payload;
                          return [`${value} 次`, payload.name];
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* 图例说明 */}
                  <div className="flex justify-center gap-4 mt-2 text-xs">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-gray-300 border-2 border-gray-400" />
                      <span>外环：考核对象</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-gray-400" />
                      <span>内环：违章类型</span>
                    </div>
                  </div>
                </div>

                {/* 金额统计 */}
                <div className="flex-1 min-w-0">
                  <div className="mb-4">
                    <p className="text-sm text-gray-500">考核总金额</p>
                    <p className="text-3xl font-bold text-red-600">{totalAmount.toLocaleString()} 元</p>
                  </div>
                  <div className="space-y-3">
                    <p className="text-sm font-medium text-gray-700 mb-2">违章类型金额明细</p>
                    {amountByViolationType.map((item) => (
                      <div key={item.name} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: violationTypeColors[item.name] || '#6b7280' }} 
                          />
                          <span className="text-sm">{item.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-semibold text-red-600">
                            {item.value.toLocaleString()} 元
                          </span>
                          <span className="text-xs text-gray-400 ml-2">
                            ({totalAmount > 0 ? ((item.value / totalAmount) * 100).toFixed(1) : 0}%)
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
