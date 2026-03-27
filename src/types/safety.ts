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
  rectificationUnit?: string; // 隐患处理责任单位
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
  checkedPerson?: string; // 被检查人
  checkedUnit?: string; // 被检查人单位
  attachmentKey?: string; // 附件存储key
  attachmentUrl?: string; // 附件访问URL
}

// 安全培训类型
export type TrainingType = '入场教育' | '专项培训' | '安全交底' | '应急演练' | '三级安全教育';

// 安全培训记录（以个人为单位）
export interface SafetyTraining {
  id: string;
  name: string; // 姓名
  gender?: '男' | '女'; // 性别
  unit?: string; // 所属单位
  position?: string; // 岗位
  phone?: string; // 联系电话
  trainingType: TrainingType; // 培训类型
  trainingDate: string; // 培训日期
  trainingContent: string; // 培训内容
  duration: number; // 培训时长（小时）
  trainer: string; // 培训讲师
  location?: string; // 培训地点
  remark?: string; // 备注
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

// 特种作业类型
export type SpecialWorkType = 
  | '电工作业' 
  | '焊接与热切割作业' 
  | '高处作业' 
  | '起重机械作业' 
  | '叉车作业' 
  | '压力容器作业' 
  | '制冷与空调作业' 
  | '其他';

// 证书状态
export type CertificateStatus = '有效' | '即将到期' | '已过期' | '待复审';

// 作业许可类型
export type PermitType = 
  | '动火作业' 
  | '受限空间作业' 
  | '高处作业' 
  | '吊装作业' 
  | '临时用电' 
  | '动土作业' 
  | '断路作业' 
  | '盲板抽堵作业'
  | '设备检维修作业';

// 作业许可状态
export type PermitStatus = '待审批' | '已批准' | '作业中' | '已完成' | '已取消';

// 作业许可
export interface WorkPermit {
  id: string;
  permitNo: string; // 许可证编号
  permitType: PermitType; // 作业类型
  workLocation: string; // 作业地点
  workContent: string; // 作业内容
  workUnit: string; // 作业单位
  workLeader: string; // 作业负责人
  workers: string; // 作业人员
  startDate: string; // 开始时间
  endDate: string; // 结束时间
  safetyMeasures: string; // 安全措施
  hazards: string; // 危险有害因素
  emergencyPlan: string; // 应急预案
  status: PermitStatus; // 状态
  applicant: string; // 申请人
  applyDate: string; // 申请日期
  approver?: string; // 审批人
  approveDate?: string; // 审批日期
  remark?: string; // 备注
}

// 特种作业人员
export interface SpecialWorker {
  id: string;
  projectName: string;
  name: string;
  gender: '男' | '女';
  idCard: string; // 身份证号
  phone: string;
  workType: SpecialWorkType; // 特种作业类型
  certificateNo: string; // 证书编号
  certificateIssueDate: string; // 发证日期
  certificateExpiryDate: string; // 有效期至
  certificateStatus: CertificateStatus; // 证书状态
  workUnit: string; // 所属单位
  workYears: number; // 从业年限
  photo?: string; // 照片
  certificateImage?: string; // 证书图片存储key
  certificateImageUrl?: string; // 证书图片访问URL
  remark?: string; // 备注
}

// HSE考核类型
export type HSEAssessmentType = '日常考核' | '月度考核' | '季度考核' | '年度考核' | '专项考核';

// HSE考核结果
export type HSEAssessmentResult = '优秀' | '合格' | '基本合格' | '不合格';

// 违章类型
export type ViolationType = '违章指挥' | '违章操作' | '违反劳动纪律';

// HSE考核记录
export interface HSEAssessment {
  id: string;
  assessmentNo: string; // 考核编号
  assessmentType: HSEAssessmentType; // 考核类型
  targetName: string; // 考核对象名称（单位或个人）
  assessmentReason: string; // 考核事由
  violationType?: ViolationType; // 违章类型
  assessmentDate: string; // 考核日期
  assessmentContent: string; // 考核内容
  amount: number; // 考核金额（元）
  result: HSEAssessmentResult; // 考核结果
  assessor: string; // 考核人
  issues?: string; // 存在问题
  rectificationRequire?: string; // 整改要求
  rectificationDeadline?: string; // 整改期限
  rectificationStatus?: '待整改' | '整改中' | '已整改'; // 整改状态
  assessmentFileKey?: string; // 考核单附件存储key
  assessmentFileUrl?: string; // 考核单附件访问URL
  remark?: string; // 备注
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
  totalSpecialWorkers: number;
  validCertificates: number;
  expiringCertificates: number;
  expiredCertificates: number;
}
