'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import {
  SafetyHazard,
  SafetyCheck,
  SafetyTraining,
  AccidentRecord,
  Project,
  SafetyStatistics,
  SpecialWorker,
  WorkPermit,
  HSEAssessment,
} from '@/types/safety';

interface SafetyContextType {
  projects: Project[];
  hazards: SafetyHazard[];
  checks: SafetyCheck[];
  trainings: SafetyTraining[];
  accidents: AccidentRecord[];
  specialWorkers: SpecialWorker[];
  workPermits: WorkPermit[];
  hseAssessments: HSEAssessment[];
  statistics: SafetyStatistics;
  loading: boolean;
  
  // 数据刷新
  refreshData: () => Promise<void>;
  
  // 隐患管理
  addHazard: (hazard: Omit<SafetyHazard, 'id'>) => Promise<void>;
  updateHazard: (id: string, hazard: Partial<SafetyHazard>) => Promise<void>;
  deleteHazard: (id: string) => Promise<void>;
  
  // 检查管理
  addCheck: (check: Omit<SafetyCheck, 'id'>) => Promise<void>;
  updateCheck: (id: string, check: Partial<SafetyCheck>) => Promise<void>;
  deleteCheck: (id: string) => Promise<void>;
  
  // 培训管理
  addTraining: (training: Omit<SafetyTraining, 'id'>) => Promise<void>;
  updateTraining: (id: string, training: Partial<SafetyTraining>) => Promise<void>;
  deleteTraining: (id: string) => Promise<void>;
  
  // 事故管理
  addAccident: (accident: AccidentRecord) => void;
  updateAccident: (id: string, accident: Partial<AccidentRecord>) => void;
  deleteAccident: (id: string) => void;
  
  // 特种作业人员管理
  addSpecialWorker: (worker: Omit<SpecialWorker, 'id'>) => Promise<void>;
  updateSpecialWorker: (id: string, worker: Partial<SpecialWorker>) => Promise<void>;
  deleteSpecialWorker: (id: string) => Promise<void>;
  
  // 作业许可管理
  addWorkPermit: (permit: Omit<WorkPermit, 'id' | 'permitNo'>) => Promise<void>;
  updateWorkPermit: (id: string, permit: Partial<WorkPermit>) => Promise<void>;
  deleteWorkPermit: (id: string) => Promise<void>;
  
  // HSE考核管理
  addHSEAssessment: (assessment: Omit<HSEAssessment, 'id' | 'assessmentNo'>) => Promise<void>;
  updateHSEAssessment: (id: string, assessment: Partial<HSEAssessment>) => Promise<void>;
  deleteHSEAssessment: (id: string) => Promise<void>;
}

const SafetyContext = createContext<SafetyContextType | undefined>(undefined);

// 默认项目
const defaultProject: Project = {
  id: '1',
  name: '吉林油田乾安10万千瓦光伏发电及升压站EPC总承包项目',
  location: '吉林省松原市乾安县',
  startDate: '2024-01-01',
  endDate: '2024-12-31',
  manager: '张经理',
  workers: 150,
  status: '在建',
};

export function SafetyProvider({ children }: { children: ReactNode }) {
  const [hazards, setHazards] = useState<SafetyHazard[]>([]);
  const [checks, setChecks] = useState<SafetyCheck[]>([]);
  const [trainings, setTrainings] = useState<SafetyTraining[]>([]);
  const [accidents, setAccidents] = useState<AccidentRecord[]>([]);
  const [projects] = useState<Project[]>([defaultProject]);
  const [specialWorkers, setSpecialWorkers] = useState<SpecialWorker[]>([]);
  const [workPermits, setWorkPermits] = useState<WorkPermit[]>([]);
  const [hseAssessments, setHSEAssessments] = useState<HSEAssessment[]>([]);
  const [loading, setLoading] = useState(true);

  // 从数据库加载数据
  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      // 并行获取所有数据
      const [hazardsRes, checksRes, trainingsRes, workersRes, permitsRes, assessmentsRes] = await Promise.all([
        fetch('/api/hazards'),
        fetch('/api/checks'),
        fetch('/api/trainings'),
        fetch('/api/workers'),
        fetch('/api/permits'),
        fetch('/api/assessments'),
      ]);

      const [hazardsData, checksData, trainingsData, workersData, permitsData, assessmentsData] = await Promise.all([
        hazardsRes.json(),
        checksRes.json(),
        trainingsRes.json(),
        workersRes.json(),
        permitsRes.json(),
        assessmentsRes.json(),
      ]);

      if (hazardsData.data) setHazards(hazardsData.data);
      if (checksData.data) setChecks(checksData.data);
      if (trainingsData.data) setTrainings(trainingsData.data);
      if (workersData.data) setSpecialWorkers(workersData.data);
      if (permitsData.data) setWorkPermits(permitsData.data);
      if (assessmentsData.data) setHSEAssessments(assessmentsData.data);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // 初始化加载数据
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // 计算统计数据
  const statistics: SafetyStatistics = {
    totalHazards: hazards.length,
    pendingHazards: hazards.filter(h => h.status === '待整改' || h.status === '整改中').length,
    completedHazards: hazards.filter(h => h.status === '已整改' || h.status === '已验收').length,
    totalChecks: checks.length,
    passRate: checks.length > 0 
      ? Math.round((checks.filter(c => c.result === '合格' || c.result === '整改后合格').length / checks.length) * 100)
      : 0,
    totalTrainings: trainings.length,
    totalParticipants: trainings.reduce((sum, t) => sum + t.participants, 0),
    totalAccidents: accidents.length,
    totalCasualties: accidents.reduce((sum, a) => sum + a.casualties + a.injured, 0),
    totalSpecialWorkers: specialWorkers.length,
    validCertificates: specialWorkers.filter(w => w.certificateStatus === '有效').length,
    expiringCertificates: specialWorkers.filter(w => w.certificateStatus === '即将到期').length,
    expiredCertificates: specialWorkers.filter(w => w.certificateStatus === '已过期').length,
  };

  // 隐患管理
  const addHazard = async (hazard: Omit<SafetyHazard, 'id'>) => {
    const res = await fetch('/api/hazards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(hazard),
    });
    const data = await res.json();
    if (data.data) {
      setHazards(prev => [data.data, ...prev]);
    }
  };

  const updateHazard = async (id: string, hazard: Partial<SafetyHazard>) => {
    const res = await fetch('/api/hazards', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...hazard }),
    });
    const data = await res.json();
    if (data.data) {
      setHazards(prev => prev.map(h => h.id === id ? data.data : h));
    }
  };

  const deleteHazard = async (id: string) => {
    await fetch(`/api/hazards?id=${id}`, { method: 'DELETE' });
    setHazards(prev => prev.filter(h => h.id !== id));
  };

  // 检查管理
  const addCheck = async (check: Omit<SafetyCheck, 'id'>) => {
    const res = await fetch('/api/checks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(check),
    });
    const data = await res.json();
    if (data.data) {
      setChecks(prev => [data.data, ...prev]);
    }
  };

  const updateCheck = async (id: string, check: Partial<SafetyCheck>) => {
    const res = await fetch('/api/checks', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...check }),
    });
    const data = await res.json();
    if (data.data) {
      setChecks(prev => prev.map(c => c.id === id ? data.data : c));
    }
  };

  const deleteCheck = async (id: string) => {
    await fetch(`/api/checks?id=${id}`, { method: 'DELETE' });
    setChecks(prev => prev.filter(c => c.id !== id));
  };

  // 培训管理
  const addTraining = async (training: Omit<SafetyTraining, 'id'>) => {
    const res = await fetch('/api/trainings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(training),
    });
    const data = await res.json();
    if (data.data) {
      setTrainings(prev => [data.data, ...prev]);
    }
  };

  const updateTraining = async (id: string, training: Partial<SafetyTraining>) => {
    const res = await fetch('/api/trainings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...training }),
    });
    const data = await res.json();
    if (data.data) {
      setTrainings(prev => prev.map(t => t.id === id ? data.data : t));
    }
  };

  const deleteTraining = async (id: string) => {
    await fetch(`/api/trainings?id=${id}`, { method: 'DELETE' });
    setTrainings(prev => prev.filter(t => t.id !== id));
  };

  // 事故管理（暂时保留本地状态）
  const addAccident = (accident: AccidentRecord) => {
    setAccidents(prev => [accident, ...prev]);
  };

  const updateAccident = (id: string, accident: Partial<AccidentRecord>) => {
    setAccidents(prev => prev.map(a => a.id === id ? { ...a, ...accident } : a));
  };

  const deleteAccident = (id: string) => {
    setAccidents(prev => prev.filter(a => a.id !== id));
  };

  // 特种作业人员管理
  const addSpecialWorker = async (worker: Omit<SpecialWorker, 'id'>) => {
    const res = await fetch('/api/workers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(worker),
    });
    const data = await res.json();
    if (data.data) {
      setSpecialWorkers(prev => [data.data, ...prev]);
    }
  };

  const updateSpecialWorker = async (id: string, worker: Partial<SpecialWorker>) => {
    const res = await fetch('/api/workers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...worker }),
    });
    const data = await res.json();
    if (data.data) {
      setSpecialWorkers(prev => prev.map(w => w.id === id ? data.data : w));
    }
  };

  const deleteSpecialWorker = async (id: string) => {
    await fetch(`/api/workers?id=${id}`, { method: 'DELETE' });
    setSpecialWorkers(prev => prev.filter(w => w.id !== id));
  };

  // 作业许可管理
  const addWorkPermit = async (permit: Omit<WorkPermit, 'id' | 'permitNo'>) => {
    const res = await fetch('/api/permits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(permit),
    });
    const data = await res.json();
    if (data.data) {
      setWorkPermits(prev => [data.data, ...prev]);
    }
  };

  const updateWorkPermit = async (id: string, permit: Partial<WorkPermit>) => {
    const res = await fetch('/api/permits', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...permit }),
    });
    const data = await res.json();
    if (data.data) {
      setWorkPermits(prev => prev.map(p => p.id === id ? data.data : p));
    }
  };

  const deleteWorkPermit = async (id: string) => {
    await fetch(`/api/permits?id=${id}`, { method: 'DELETE' });
    setWorkPermits(prev => prev.filter(p => p.id !== id));
  };

  // HSE考核管理
  const addHSEAssessment = async (assessment: Omit<HSEAssessment, 'id' | 'assessmentNo'>) => {
    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(assessment),
    });
    const data = await res.json();
    if (data.data) {
      setHSEAssessments(prev => [data.data, ...prev]);
    }
  };

  const updateHSEAssessment = async (id: string, assessment: Partial<HSEAssessment>) => {
    const res = await fetch('/api/assessments', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...assessment }),
    });
    const data = await res.json();
    if (data.data) {
      setHSEAssessments(prev => prev.map(a => a.id === id ? data.data : a));
    }
  };

  const deleteHSEAssessment = async (id: string) => {
    await fetch(`/api/assessments?id=${id}`, { method: 'DELETE' });
    setHSEAssessments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <SafetyContext.Provider value={{
      projects,
      hazards,
      checks,
      trainings,
      accidents,
      specialWorkers,
      workPermits,
      hseAssessments,
      statistics,
      loading,
      refreshData,
      addHazard,
      updateHazard,
      deleteHazard,
      addCheck,
      updateCheck,
      deleteCheck,
      addTraining,
      updateTraining,
      deleteTraining,
      addAccident,
      updateAccident,
      deleteAccident,
      addSpecialWorker,
      updateSpecialWorker,
      deleteSpecialWorker,
      addWorkPermit,
      updateWorkPermit,
      deleteWorkPermit,
      addHSEAssessment,
      updateHSEAssessment,
      deleteHSEAssessment,
    }}>
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const context = useContext(SafetyContext);
  if (context === undefined) {
    throw new Error('useSafety must be used within a SafetyProvider');
  }
  return context;
}
