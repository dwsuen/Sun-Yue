'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  SafetyHazard,
  SafetyCheck,
  SafetyTraining,
  AccidentRecord,
  Project,
  SafetyStatistics,
  SpecialWorker,
} from '@/types/safety';
import {
  safetyHazards as initialHazards,
  safetyChecks as initialChecks,
  safetyTrainings as initialTrainings,
  accidentRecords as initialAccidents,
  projects as initialProjects,
  specialWorkers as initialSpecialWorkers,
} from '@/data/mockData';

interface SafetyContextType {
  projects: Project[];
  hazards: SafetyHazard[];
  checks: SafetyCheck[];
  trainings: SafetyTraining[];
  accidents: AccidentRecord[];
  specialWorkers: SpecialWorker[];
  statistics: SafetyStatistics;
  
  // 隐患管理
  addHazard: (hazard: SafetyHazard) => void;
  updateHazard: (id: string, hazard: Partial<SafetyHazard>) => void;
  deleteHazard: (id: string) => void;
  
  // 检查管理
  addCheck: (check: SafetyCheck) => void;
  updateCheck: (id: string, check: Partial<SafetyCheck>) => void;
  deleteCheck: (id: string) => void;
  
  // 培训管理
  addTraining: (training: SafetyTraining) => void;
  updateTraining: (id: string, training: Partial<SafetyTraining>) => void;
  deleteTraining: (id: string) => void;
  
  // 事故管理
  addAccident: (accident: AccidentRecord) => void;
  updateAccident: (id: string, accident: Partial<AccidentRecord>) => void;
  deleteAccident: (id: string) => void;
  
  // 特种作业人员管理
  addSpecialWorker: (worker: SpecialWorker) => void;
  updateSpecialWorker: (id: string, worker: Partial<SpecialWorker>) => void;
  deleteSpecialWorker: (id: string) => void;
}

const SafetyContext = createContext<SafetyContextType | undefined>(undefined);

export function SafetyProvider({ children }: { children: ReactNode }) {
  const [hazards, setHazards] = useState<SafetyHazard[]>(initialHazards);
  const [checks, setChecks] = useState<SafetyCheck[]>(initialChecks);
  const [trainings, setTrainings] = useState<SafetyTraining[]>(initialTrainings);
  const [accidents, setAccidents] = useState<AccidentRecord[]>(initialAccidents);
  const [projects] = useState<Project[]>(initialProjects);
  const [specialWorkers, setSpecialWorkers] = useState<SpecialWorker[]>(initialSpecialWorkers);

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
  const addHazard = (hazard: SafetyHazard) => {
    setHazards(prev => [hazard, ...prev]);
  };

  const updateHazard = (id: string, hazard: Partial<SafetyHazard>) => {
    setHazards(prev => prev.map(h => h.id === id ? { ...h, ...hazard } : h));
  };

  const deleteHazard = (id: string) => {
    setHazards(prev => prev.filter(h => h.id !== id));
  };

  // 检查管理
  const addCheck = (check: SafetyCheck) => {
    setChecks(prev => [check, ...prev]);
  };

  const updateCheck = (id: string, check: Partial<SafetyCheck>) => {
    setChecks(prev => prev.map(c => c.id === id ? { ...c, ...check } : c));
  };

  const deleteCheck = (id: string) => {
    setChecks(prev => prev.filter(c => c.id !== id));
  };

  // 培训管理
  const addTraining = (training: SafetyTraining) => {
    setTrainings(prev => [training, ...prev]);
  };

  const updateTraining = (id: string, training: Partial<SafetyTraining>) => {
    setTrainings(prev => prev.map(t => t.id === id ? { ...t, ...training } : t));
  };

  const deleteTraining = (id: string) => {
    setTrainings(prev => prev.filter(t => t.id !== id));
  };

  // 事故管理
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
  const addSpecialWorker = (worker: SpecialWorker) => {
    setSpecialWorkers(prev => [worker, ...prev]);
  };

  const updateSpecialWorker = (id: string, worker: Partial<SpecialWorker>) => {
    setSpecialWorkers(prev => prev.map(w => w.id === id ? { ...w, ...worker } : w));
  };

  const deleteSpecialWorker = (id: string) => {
    setSpecialWorkers(prev => prev.filter(w => w.id !== id));
  };

  return (
    <SafetyContext.Provider
      value={{
        projects,
        hazards,
        checks,
        trainings,
        accidents,
        specialWorkers,
        statistics,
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
      }}
    >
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
