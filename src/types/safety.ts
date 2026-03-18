// 安全隐患类型
export type HazardLevel = '一般' | '较大' | '重大' | '特别重大';
export type HazardStatus = '待整改' | '整改中' | '已整改' | '已验收';
export type HazardCategory = '高处坠落' | '坍塌' | '物体打击' | '机械伤害' | '触电' | '火灾' | '其他';

// 安全隐患记录
export interface SafetyHazard {
  id: string;
  projectName: string;
  category: HazardCategory;
  level: HazardLevel;
  description: string;
  location: string;
  discoverDate: string;
  discoverer: string;
  status: HazardStatus;
  rectificationMeasure: string;
  rectificationDeadline: string;
  rectificationPerson: string;
  completeDate?: string;
  images?: string[];
}

// 安全检查类型
export type CheckType = '日常检查' | '专项检查' | '定期检查' | '验收检查';
export type CheckResult = '合格' | '不合格' | '整改后合格';

// 安全检查记录
export interface SafetyCheck {
  id: string;
  projectName: string;
  checkType: CheckType;
  checkDate: string;
  checker: string;
  checkContent: string;
  result: CheckResult;
  issues?: string[];
  rectificationRequire?: string;
}

// 安全培训类型
export type TrainingType = '入场教育' | '专项培训' | '安全交底' | '应急演练';

// 安全培训记录
export interface SafetyTraining {
  id: string;
  projectName: string;
  trainingType: TrainingType;
  trainingDate: string;
  trainer: string;
  trainingContent: string;
  participants: number;
  duration: number; // 小时
  location: string;
}

// 事故等级
export type AccidentLevel = '轻微' | '一般' | '较大' | '重大' | '特别重大';
export type AccidentType = '高处坠落' | '坍塌' | '物体打击' | '机械伤害' | '触电' | '火灾' | '中毒' | '其他';

// 事故记录
export interface AccidentRecord {
  id: string;
  projectName: string;
  accidentType: AccidentType;
  accidentLevel: AccidentLevel;
  accidentDate: string;
  location: string;
  description: string;
  casualties: number;
  injured: number;
  economicLoss: number; // 万元
  cause: string;
  treatment: string;
}

// 项目信息
export interface Project {
  id: string;
  name: string;
  location: string;
  startDate: string;
  endDate: string;
  manager: string;
  workers: number;
  status: '在建' | '竣工' | '停工';
}

// 统计数据类型
export interface SafetyStatistics {
  totalHazards: number;
  pendingHazards: number;
  completedHazards: number;
  totalChecks: number;
  passRate: number;
  totalTrainings: number;
  totalParticipants: number;
  totalAccidents: number;
  totalCasualties: number;
}
