'use client';

import { useState, useCallback } from 'react';
import { SafetyProvider, useSafety } from '@/contexts/SafetyContext';
import { StatsCards } from '@/components/safety/StatsCards';
import { SafetyCharts } from '@/components/safety/SafetyCharts';
import { HazardTable } from '@/components/safety/HazardTable';
import { CheckTable } from '@/components/safety/CheckTable';
import { TrainingTable } from '@/components/safety/TrainingTable';
import { SpecialWorkerTable } from '@/components/safety/SpecialWorkerTable';
import { HazardForm } from '@/components/safety/HazardForm';
import { CheckForm } from '@/components/safety/CheckForm';
import { TrainingForm } from '@/components/safety/TrainingForm';
import { SpecialWorkerForm } from '@/components/safety/SpecialWorkerForm';
import { DailyCheckForm } from '@/components/safety/DailyCheckForm';
import { DailyCheckStats } from '@/components/safety/DailyCheckStats';
import { WorkPermitTable } from '@/components/safety/WorkPermitTable';
import { WorkPermitForm } from '@/components/safety/WorkPermitForm';
import { HSEAssessmentTable } from '@/components/safety/HSEAssessmentTable';
import { HSEAssessmentForm } from '@/components/safety/HSEAssessmentForm';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus } from 'lucide-react';
import { SafetyHazard, SafetyCheck, SafetyTraining, SpecialWorker, WorkPermit, HSEAssessment } from '@/types/safety';
import { ClassificationResult } from '@/components/safety/DailyCheckForm';

interface DailyCheckItem {
  id: string;
  problem: string;
  result: ClassificationResult;
  timestamp: Date;
}

function SafetyManagementApp() {
  const {
    projects,
    hazards,
    checks,
    trainings,
    accidents,
    specialWorkers,
    workPermits,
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
    addSpecialWorker,
    updateSpecialWorker,
    deleteSpecialWorker,
    addWorkPermit,
    updateWorkPermit,
    deleteWorkPermit,
    hseAssessments,
    addHSEAssessment,
    updateHSEAssessment,
    deleteHSEAssessment,
  } = useSafety();

  const [hazardFormOpen, setHazardFormOpen] = useState(false);
  const [checkFormOpen, setCheckFormOpen] = useState(false);
  const [trainingFormOpen, setTrainingFormOpen] = useState(false);
  const [specialWorkerFormOpen, setSpecialWorkerFormOpen] = useState(false);
  const [workPermitFormOpen, setWorkPermitFormOpen] = useState(false);
  const [hseAssessmentFormOpen, setHSEAssessmentFormOpen] = useState(false);
  const [editingHazard, setEditingHazard] = useState<SafetyHazard | undefined>();
  const [editingCheck, setEditingCheck] = useState<SafetyCheck | undefined>();
  const [editingTraining, setEditingTraining] = useState<SafetyTraining | undefined>();
  const [editingSpecialWorker, setEditingSpecialWorker] = useState<SpecialWorker | undefined>();
  const [editingWorkPermit, setEditingWorkPermit] = useState<WorkPermit | undefined>();
  const [editingHSEAssessment, setEditingHSEAssessment] = useState<HSEAssessment | undefined>();
  
  // 每日检查数据
  const [dailyCheckItems, setDailyCheckItems] = useState<DailyCheckItem[]>([]);

  const projectNames = projects.map(p => p.name);
  const currentProject = projects[0]?.name || '';

  const handleEditHazard = (hazard: SafetyHazard) => {
    setEditingHazard(hazard);
    setHazardFormOpen(true);
  };

  const handleDeleteHazard = (id: string) => {
    if (confirm('确定要删除这条隐患记录吗？')) {
      deleteHazard(id);
    }
  };

  const handleSaveHazard = (hazard: SafetyHazard) => {
    if (editingHazard) {
      updateHazard(hazard.id, hazard);
    } else {
      addHazard(hazard);
    }
    setEditingHazard(undefined);
  };

  const handleEditCheck = (check: SafetyCheck) => {
    setEditingCheck(check);
    setCheckFormOpen(true);
  };

  const handleDeleteCheck = (id: string) => {
    if (confirm('确定要删除这条检查记录吗？')) {
      deleteCheck(id);
    }
  };

  const handleSaveCheck = (check: SafetyCheck) => {
    if (editingCheck) {
      updateCheck(check.id, check);
    } else {
      addCheck(check);
    }
    setEditingCheck(undefined);
  };

  const handleEditTraining = (training: SafetyTraining) => {
    setEditingTraining(training);
    setTrainingFormOpen(true);
  };

  const handleDeleteTraining = (id: string) => {
    if (confirm('确定要删除这条培训记录吗？')) {
      deleteTraining(id);
    }
  };

  const handleSaveTraining = (training: SafetyTraining) => {
    if (editingTraining) {
      updateTraining(training.id, training);
    } else {
      addTraining(training);
    }
    setEditingTraining(undefined);
  };

  const handleEditSpecialWorker = (worker: SpecialWorker) => {
    setEditingSpecialWorker(worker);
    setSpecialWorkerFormOpen(true);
  };

  const handleDeleteSpecialWorker = (id: string) => {
    if (confirm('确定要删除这条人员记录吗？')) {
      deleteSpecialWorker(id);
    }
  };

  const handleSaveSpecialWorker = (worker: SpecialWorker) => {
    if (editingSpecialWorker) {
      updateSpecialWorker(worker.id, worker);
    } else {
      addSpecialWorker(worker);
    }
    setEditingSpecialWorker(undefined);
  };

  const handleEditWorkPermit = (permit: WorkPermit) => {
    setEditingWorkPermit(permit);
    setWorkPermitFormOpen(true);
  };

  const handleDeleteWorkPermit = (id: string) => {
    if (confirm('确定要删除这条作业许可记录吗？')) {
      deleteWorkPermit(id);
    }
  };

  const handleSaveWorkPermit = (permit: WorkPermit) => {
    if (editingWorkPermit) {
      updateWorkPermit(permit.id, permit);
    } else {
      addWorkPermit(permit);
    }
    setEditingWorkPermit(undefined);
  };

  const handleEditHSEAssessment = (assessment: HSEAssessment) => {
    setEditingHSEAssessment(assessment);
    setHSEAssessmentFormOpen(true);
  };

  const handleDeleteHSEAssessment = (id: string) => {
    if (confirm('确定要删除这条考核记录吗？')) {
      deleteHSEAssessment(id);
    }
  };

  const handleSaveHSEAssessment = (assessment: HSEAssessment) => {
    if (editingHSEAssessment) {
      updateHSEAssessment(assessment.id, assessment);
    } else {
      addHSEAssessment(assessment);
    }
    setEditingHSEAssessment(undefined);
  };

  // 处理每日检查分类结果
  const handleDailyCheckClassified = useCallback((problem: string, result: ClassificationResult) => {
    const newItem: DailyCheckItem = {
      id: `DC${Date.now()}`,
      problem,
      result,
      timestamp: new Date(),
    };
    setDailyCheckItems(prev => [newItem, ...prev]);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 头部 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img 
                src="/zhongshiyou.png" 
                alt="中石油" 
                className="h-24 w-auto object-contain"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  吉林油田乾安10万千瓦光伏发电及升压站EPC总承包项目HSE管理数据平台
                </h1>
                <p className="text-sm text-gray-500 mt-1">
                  CPECC北京设计分公司
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* 统计卡片 */}
        <div className="mb-6">
          <StatsCards statistics={statistics} />
        </div>

        {/* 图表展示 */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">数据可视化</h2>
          <SafetyCharts
            hazards={hazards}
            checks={checks}
            trainings={trainings}
            accidents={accidents}
          />
        </div>

        {/* 数据管理标签页 */}
        <Tabs defaultValue="daily-check" className="space-y-4">
          <TabsList className="grid w-full grid-cols-7 max-w-4xl">
            <TabsTrigger value="daily-check">每日检查</TabsTrigger>
            <TabsTrigger value="hazards">安全隐患</TabsTrigger>
            <TabsTrigger value="checks">安全检查</TabsTrigger>
            <TabsTrigger value="trainings">安全培训</TabsTrigger>
            <TabsTrigger value="special-workers">特种作业人员</TabsTrigger>
            <TabsTrigger value="work-permits">作业许可</TabsTrigger>
            <TabsTrigger value="hse-assessments">HSE考核</TabsTrigger>
          </TabsList>

          {/* 每日检查 */}
          <TabsContent value="daily-check">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* 左侧：AI 分类输入 */}
              <div className="lg:col-span-1">
                <DailyCheckForm onClassified={handleDailyCheckClassified} />
              </div>
              
              {/* 右侧：统计和列表 */}
              <div className="lg:col-span-2">
                <DailyCheckStats items={dailyCheckItems} />
              </div>
            </div>
          </TabsContent>

          {/* 隐患管理 */}
          <TabsContent value="hazards">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>安全隐患记录</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingHazard(undefined);
                      setHazardFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加隐患
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <HazardTable
                  hazards={hazards}
                  onEdit={handleEditHazard}
                  onDelete={handleDeleteHazard}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* 检查管理 */}
          <TabsContent value="checks">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>安全检查记录</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingCheck(undefined);
                      setCheckFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加检查
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <CheckTable
                  checks={checks}
                  onEdit={handleEditCheck}
                  onDelete={handleDeleteCheck}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* 培训管理 */}
          <TabsContent value="trainings">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>安全培训记录</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingTraining(undefined);
                      setTrainingFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加培训
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <TrainingTable
                  trainings={trainings}
                  onEdit={handleEditTraining}
                  onDelete={handleDeleteTraining}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* 特种作业人员管理 */}
          <TabsContent value="special-workers">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>特种作业人员管理</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingSpecialWorker(undefined);
                      setSpecialWorkerFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加人员
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <SpecialWorkerTable
                  workers={specialWorkers}
                  onEdit={handleEditSpecialWorker}
                  onDelete={handleDeleteSpecialWorker}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* 作业许可管理 */}
          <TabsContent value="work-permits">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>作业许可管理</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingWorkPermit(undefined);
                      setWorkPermitFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    申请许可
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <WorkPermitTable
                  permits={workPermits}
                  onEdit={handleEditWorkPermit}
                  onDelete={handleDeleteWorkPermit}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {/* HSE考核管理 */}
          <TabsContent value="hse-assessments">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>HSE考核管理</CardTitle>
                  <Button
                    onClick={() => {
                      setEditingHSEAssessment(undefined);
                      setHSEAssessmentFormOpen(true);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    添加考核
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <HSEAssessmentTable
                  assessments={hseAssessments}
                  onEdit={handleEditHSEAssessment}
                  onDelete={handleDeleteHSEAssessment}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* 表单对话框 */}
      <HazardForm
        open={hazardFormOpen}
        onClose={() => {
          setHazardFormOpen(false);
          setEditingHazard(undefined);
        }}
        onSubmit={handleSaveHazard}
        initialData={editingHazard}
        projects={projectNames}
      />

      <CheckForm
        open={checkFormOpen}
        onClose={() => {
          setCheckFormOpen(false);
          setEditingCheck(undefined);
        }}
        onSubmit={handleSaveCheck}
        initialData={editingCheck}
        projects={projectNames}
      />

      <TrainingForm
        open={trainingFormOpen}
        onClose={() => {
          setTrainingFormOpen(false);
          setEditingTraining(undefined);
        }}
        onSubmit={handleSaveTraining}
        initialData={editingTraining}
        projects={projectNames}
      />

      <SpecialWorkerForm
        open={specialWorkerFormOpen}
        onClose={() => {
          setSpecialWorkerFormOpen(false);
          setEditingSpecialWorker(undefined);
        }}
        onSubmit={handleSaveSpecialWorker}
        initialData={editingSpecialWorker}
        projectName={currentProject}
      />

      <WorkPermitForm
        open={workPermitFormOpen}
        onClose={() => {
          setWorkPermitFormOpen(false);
          setEditingWorkPermit(undefined);
        }}
        onSubmit={handleSaveWorkPermit}
        initialData={editingWorkPermit}
      />

      <HSEAssessmentForm
        open={hseAssessmentFormOpen}
        onClose={() => {
          setHSEAssessmentFormOpen(false);
          setEditingHSEAssessment(undefined);
        }}
        onSubmit={handleSaveHSEAssessment}
        initialData={editingHSEAssessment}
      />
    </div>
  );
}

export default function Home() {
  return (
    <SafetyProvider>
      <SafetyManagementApp />
    </SafetyProvider>
  );
}
