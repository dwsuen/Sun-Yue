'use client';

import { useRef } from 'react';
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
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

interface SafetyChartsProps {
  hazards: SafetyHazard[];
  checks: SafetyCheck[];
  trainings: SafetyTraining[];
  accidents: AccidentRecord[];
  hseAssessments?: HSEAssessment[];
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d', '#ffc658'];

// 隐患类型颜色映射
const hazardCategoryColors: Record<string, string> = {
  '高处坠落': '#0088FE',
  '坍塌': '#00C49F',
  '物体打击': '#FFBB28',
  '机械伤害': '#FF8042',
  '触电': '#8884d8',
  '火灾': '#82ca9d',
  '其他': '#ffc658',
};

// 隐患状态颜色映射
const hazardStatusColors: Record<string, string> = {
  '待整改': '#ef4444',
  '整改中': '#f97316',
  '已整改': '#22c55e',
  '已验收': '#3b82f6',
};

// 隐患等级颜色映射
const hazardLevelColors: Record<string, string> = {
  '一般': '#3b82f6',
  '较大': '#f97316',
  '重大': '#ef4444',
  '特别重大': '#7c3aed',
};

export function SafetyCharts({ hazards, checks, trainings, accidents, hseAssessments = [] }: SafetyChartsProps) {
  const checkChartRef = useRef<HTMLDivElement>(null);

  // 导出图表为图片
  const exportChartAsImage = async () => {
    if (!checkChartRef.current) return;

    try {
      // 动态导入 dom-to-image-more
      const domToImage = await import('dom-to-image-more');
      
      const dataUrl = await domToImage.toPng(checkChartRef.current, {
        quality: 1,
        scale: 2,
        bgcolor: '#ffffff',
      });

      // 创建下载链接
      const link = document.createElement('a');
      link.download = `安全检查问题统计_${new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')}.png`;
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error('导出图片失败:', error);
    }
  };

  // 隐患类型分布（按责任单位分组）
  const hazardCategoryByUnit = (() => {
    // 获取所有责任单位
    const units = [...new Set(hazards.map(h => h.rectificationUnit || '未指定'))];
    
    // 按责任单位分组统计隐患类型
    const dataByUnit = hazards.reduce((acc, h) => {
      const unit = h.rectificationUnit || '未指定';
      if (!acc[unit]) {
        acc[unit] = {};
      }
      acc[unit][h.category] = (acc[unit][h.category] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<string, number>>);
    
    // 转换为图表数据格式
    return units.map(unit => ({
      unit,
      data: Object.entries(dataByUnit[unit] || {}).map(([name, value]) => ({ name, value })),
      total: Object.values(dataByUnit[unit] || {}).reduce((sum, v) => sum + v, 0),
    })).sort((a, b) => b.total - a.total); // 按总数降序排列
  })();

  // 隐患状态分布（按责任单位分组）
  const hazardStatusByUnit = (() => {
    // 获取所有责任单位
    const units = [...new Set(hazards.map(h => h.rectificationUnit || '未指定'))];
    
    // 按责任单位分组统计隐患状态
    const dataByUnit = hazards.reduce((acc, h) => {
      const unit = h.rectificationUnit || '未指定';
      if (!acc[unit]) {
        acc[unit] = {};
      }
      acc[unit][h.status] = (acc[unit][h.status] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<string, number>>);
    
    // 转换为图表数据格式
    return units.map(unit => ({
      unit,
      data: Object.entries(dataByUnit[unit] || {}).map(([name, value]) => ({ name, value })),
      total: Object.values(dataByUnit[unit] || {}).reduce((sum, v) => sum + v, 0),
    })).sort((a, b) => b.total - a.total);
  })();

  // 隐患等级分布（按责任单位分组）
  const hazardLevelByUnit = (() => {
    // 获取所有责任单位
    const units = [...new Set(hazards.map(h => h.rectificationUnit || '未指定'))];
    
    // 按责任单位分组统计隐患等级
    const dataByUnit = hazards.reduce((acc, h) => {
      const unit = h.rectificationUnit || '未指定';
      if (!acc[unit]) {
        acc[unit] = {};
      }
      acc[unit][h.level] = (acc[unit][h.level] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<string, number>>);
    
    // 转换为图表数据格式
    return units.map(unit => ({
      unit,
      data: Object.entries(dataByUnit[unit] || {}).map(([name, value]) => ({ name, value })),
      total: Object.values(dataByUnit[unit] || {}).reduce((sum, v) => sum + v, 0),
    })).sort((a, b) => b.total - a.total);
  })();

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

  // 安全检查问题数量趋势（按周统计，按被检查单位分组）
  const checkIssueTrendByUnit = (() => {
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

    // 获取所有被检查单位
    const units = [...new Set(checks.map(c => c.checkedUnit || '未指定'))];
    
    // 按周和单位聚合数据
    const weeklyDataByUnit = checks.reduce((acc, c) => {
      const weekKey = getWeekKey(c.checkDate);
      const unit = c.checkedUnit || '未指定';
      if (!acc[weekKey]) {
        acc[weekKey] = {};
      }
      if (!acc[weekKey][unit]) {
        acc[weekKey][unit] = { total: 0, issues: 0 };
      }
      acc[weekKey][unit].total++;
      if (c.result === '不合格') {
        acc[weekKey][unit].issues++;
      }
      return acc;
    }, {} as Record<string, Record<string, { total: number; issues: number }>>);

    // 按周标识排序
    const sorted = Object.entries(weeklyDataByUnit)
      .sort(([a], [b]) => a.localeCompare(b));
    
    if (sorted.length === 0) return { data: [], units: [] };
    
    // 取最近12周的数据范围
    const recentSorted = sorted.slice(-12);
    const startWeekKey = recentSorted[0][0];
    const endWeekKey = recentSorted[recentSorted.length - 1][0];
    
    // 解析起始和结束的年、周
    const [startYear, startWeek] = startWeekKey.split('-').map(Number);
    const [endYear, endWeek] = endWeekKey.split('-').map(Number);
    
    // 生成连续的周序列
    const continuousData: { week: string; sortKey: string; byUnit: Record<string, { total: number; issues: number }> }[] = [];
    let currentYear = startYear;
    let currentWeek = startWeek;
    
    while (currentYear < endYear || (currentYear === endYear && currentWeek <= endWeek)) {
      const weekKey = `${currentYear}-${currentWeek.toString().padStart(2, '0')}`;
      const unitData = weeklyDataByUnit[weekKey] || {};
      
      const weekLabel = `${currentYear}年第${currentWeek}周`;
      
      continuousData.push({
        week: weekLabel,
        sortKey: weekKey,
        byUnit: unitData,
      });
      
      currentWeek++;
      if (currentWeek > 53) {
        currentWeek = 1;
        currentYear++;
      }
    }
    
    // 转换为图表数据格式
    const data = continuousData
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map(({ week, byUnit }) => {
        const row: Record<string, string | number> = { week };
        units.forEach(unit => {
          row[`${unit}_total`] = byUnit[unit]?.total || 0;
          row[`${unit}_issues`] = byUnit[unit]?.issues || 0;
        });
        return row;
      });
    
    return { data, units };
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

  // 按考核对象分组的违章类型统计
  const assessmentByTargetGroup = Object.entries(
    hseAssessments.reduce((acc, a) => {
      const target = a.targetName;
      if (!acc[target]) {
        acc[target] = {};
      }
      const violationType = a.violationType || '其他';
      acc[target][violationType] = (acc[target][violationType] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<string, number>>)
  ).map(([targetName, violationTypes]) => ({
    targetName,
    data: Object.entries(violationTypes).map(([name, value]) => ({ name, value })),
    total: Object.values(violationTypes).reduce((sum, v) => sum + v, 0),
    amount: hseAssessments
      .filter(a => a.targetName === targetName)
      .reduce((sum, a) => sum + (a.amount || 0), 0),
  }));

  // 违章类型颜色映射
  const violationTypeColors: Record<string, string> = {
    '违章指挥': '#ef4444',
    '违章操作': '#f97316',
    '违反劳动纪律': '#eab308',
    '其他': '#6b7280',
  };

  // 隐患数量趋势（按周统计，按责任单位分组）
  const hazardTrendByUnit = (() => {
    // 辅助函数：获取ISO周数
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

    // 获取所有责任单位
    const units = [...new Set(hazards.map(h => h.rectificationUnit || '未指定'))];
    
    // 按周和责任单位聚合数据
    const weeklyDataByUnit = hazards.reduce((acc, h) => {
      const weekKey = getWeekKey(h.discoverDate);
      const unit = h.rectificationUnit || '未指定';
      if (!acc[weekKey]) {
        acc[weekKey] = {};
      }
      acc[weekKey][unit] = (acc[weekKey][unit] || 0) + 1;
      return acc;
    }, {} as Record<string, Record<string, number>>);

    // 按周标识排序
    const sorted = Object.entries(weeklyDataByUnit).sort(([a], [b]) => a.localeCompare(b));
    
    if (sorted.length === 0) return { data: [], units: [] };
    
    // 取最近12周
    const recentSorted = sorted.slice(-12);
    const startWeekKey = recentSorted[0][0];
    const endWeekKey = recentSorted[recentSorted.length - 1][0];
    
    const [startYear, startWeek] = startWeekKey.split('-').map(Number);
    const [endYear, endWeek] = endWeekKey.split('-').map(Number);
    
    // 生成连续的周序列
    const continuousData: { week: string; sortKey: string; byUnit: Record<string, number> }[] = [];
    let currentYear = startYear;
    let currentWeek = startWeek;
    
    while (currentYear < endYear || (currentYear === endYear && currentWeek <= endWeek)) {
      const weekKey = `${currentYear}-${currentWeek.toString().padStart(2, '0')}`;
      const unitData = weeklyDataByUnit[weekKey] || {};
      
      const weekLabel = `${currentYear}年第${currentWeek}周`;
      
      continuousData.push({
        week: weekLabel,
        sortKey: weekKey,
        byUnit: unitData,
      });
      
      currentWeek++;
      if (currentWeek > 53) {
        currentWeek = 1;
        currentYear++;
      }
    }
    
    // 转换为图表数据格式
    const data = continuousData
      .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
      .map(({ week, byUnit }) => {
        const row: Record<string, string | number> = { week };
        units.forEach(unit => {
          row[unit] = byUnit[unit] || 0;
        });
        return row;
      });
    
    return { data, units };
  })();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 安全检查问题数量趋势 */}
      <Card className="lg:col-span-2" ref={checkChartRef} style={{ backgroundColor: '#ffffff' }}>
        <CardHeader style={{ backgroundColor: '#ffffff' }}>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">安全检查问题统计</CardTitle>
            {checkIssueTrendByUnit.units.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={exportChartAsImage}
                className="gap-1"
              >
                <Download className="h-4 w-4" />
                导出图片
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {checkIssueTrendByUnit.units.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={checkIssueTrendByUnit.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                {checkIssueTrendByUnit.units.map((unit, index) => (
                  <Bar 
                    key={unit}
                    dataKey={`${unit}_issues`} 
                    fill={COLORS[index % COLORS.length]} 
                    name={unit} 
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[300px] text-gray-400">
              暂无数据
            </div>
          )}
        </CardContent>
      </Card>

      {/* 隐患类型分布（按责任单位） */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患类型分布</CardTitle>
        </CardHeader>
        <CardContent>
          {hazardCategoryByUnit.length > 0 ? (
            <div className="space-y-4">
              {/* 图例 */}
              <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(hazardCategoryColors).map(([category, color]) => (
                  <div key={category} className="flex items-center gap-1.5">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: color }} 
                    />
                    <span className="text-xs text-gray-600">{category}</span>
                  </div>
                ))}
              </div>
              {/* 饼图 */}
              <div className="flex flex-wrap justify-center gap-10">
                {hazardCategoryByUnit.map((group) => (
                  <div key={group.unit} className="flex flex-col items-center">
                    <ResponsiveContainer width={200} height={200}>
                      <PieChart>
                        <Pie
                          data={group.data}
                          cx="50%"
                          cy="50%"
                          innerRadius={35}
                          outerRadius={65}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          labelLine={true}
                        >
                          {group.data.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={hazardCategoryColors[entry.name] || COLORS[index % COLORS.length]} 
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number, name: string) => [`${value} 条`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <p className="text-sm font-medium text-gray-700 text-center mt-1">{group.unit}</p>
                    <p className="text-xs text-gray-500">{group.total} 条</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-gray-400">
              暂无数据
            </div>
          )}
        </CardContent>
      </Card>

      {/* 隐患状态分布 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患状态分布</CardTitle>
        </CardHeader>
        <CardContent>
          {hazardStatusByUnit.length > 0 ? (
            <div className="space-y-4">
              {/* 图例 */}
              <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(hazardStatusColors).map(([status, color]) => (
                  <div key={status} className="flex items-center gap-1.5">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: color }} 
                    />
                    <span className="text-xs text-gray-600">{status}</span>
                  </div>
                ))}
              </div>
              {/* 饼图 */}
              <div className="flex flex-wrap justify-center gap-10">
                {hazardStatusByUnit.map((group) => (
                  <div key={group.unit} className="flex flex-col items-center">
                    <ResponsiveContainer width={200} height={200}>
                      <PieChart>
                        <Pie
                          data={group.data}
                          cx="50%"
                          cy="50%"
                          innerRadius={35}
                          outerRadius={65}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          labelLine={true}
                        >
                          {group.data.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={hazardStatusColors[entry.name] || COLORS[index % COLORS.length]} 
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number, name: string) => [`${value} 条`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <p className="text-sm font-medium text-gray-700 text-center mt-1">{group.unit}</p>
                    <p className="text-xs text-gray-500">{group.total} 条</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-gray-400">
              暂无数据
            </div>
          )}
        </CardContent>
      </Card>

      {/* 隐患等级统计 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患等级统计</CardTitle>
        </CardHeader>
        <CardContent>
          {hazardLevelByUnit.length > 0 ? (
            <div className="space-y-4">
              {/* 图例 */}
              <div className="flex flex-wrap justify-center gap-4">
                {Object.entries(hazardLevelColors).map(([level, color]) => (
                  <div key={level} className="flex items-center gap-1.5">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: color }} 
                    />
                    <span className="text-xs text-gray-600">{level}</span>
                  </div>
                ))}
              </div>
              {/* 饼图 */}
              <div className="flex flex-wrap justify-center gap-10">
                {hazardLevelByUnit.map((group) => (
                  <div key={group.unit} className="flex flex-col items-center">
                    <ResponsiveContainer width={200} height={200}>
                      <PieChart>
                        <Pie
                          data={group.data}
                          cx="50%"
                          cy="50%"
                          innerRadius={35}
                          outerRadius={65}
                          paddingAngle={2}
                          dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          labelLine={true}
                        >
                          {group.data.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={hazardLevelColors[entry.name] || COLORS[index % COLORS.length]} 
                            />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: number, name: string) => [`${value} 条`, name]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <p className="text-sm font-medium text-gray-700 text-center mt-1">{group.unit}</p>
                    <p className="text-xs text-gray-500">{group.total} 条</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-[200px] text-gray-400">
              暂无数据
            </div>
          )}
        </CardContent>
      </Card>

      {/* 隐患数量趋势 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">隐患数量趋势</CardTitle>
        </CardHeader>
        <CardContent>
          {hazardTrendByUnit.units.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={hazardTrendByUnit.data}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                {hazardTrendByUnit.units.map((unit, index) => (
                  <Bar 
                    key={unit}
                    dataKey={unit} 
                    fill={COLORS[index % COLORS.length]} 
                    name={unit} 
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-gray-400">
              暂无数据
            </div>
          )}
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
              <div className="flex flex-col gap-6">
                {/* 饼图区域 - 每个考核对象一个饼图 */}
                <div className="flex flex-wrap justify-center gap-6">
                  {assessmentByTargetGroup.map((group) => (
                    <div key={group.targetName} className="flex flex-col items-center">
                      <ResponsiveContainer width={180} height={180}>
                        <PieChart>
                          <Pie
                            data={group.data}
                            cx="50%"
                            cy="50%"
                            innerRadius={35}
                            outerRadius={70}
                            paddingAngle={2}
                            dataKey="value"
                          >
                            {group.data.map((entry, index) => (
                              <Cell 
                                key={`cell-${index}`} 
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
                      {/* 考核对象名称 */}
                      <p className="text-sm font-medium text-gray-700 text-center">{group.targetName}</p>
                      <p className="text-xs text-gray-500">{group.total} 次 · {Math.round(group.amount).toLocaleString()} 元</p>
                    </div>
                  ))}
                </div>

                {/* 金额统计 */}
                <div className="flex items-start gap-8 pt-4 border-t">
                  <div className="flex-shrink-0">
                    <p className="text-sm text-gray-500">考核总金额</p>
                    <p className="text-2xl font-bold text-red-600">{totalAmount.toLocaleString()} 元</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-700 mb-3">违章类型金额明细</p>
                    <div className="space-y-2">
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
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
