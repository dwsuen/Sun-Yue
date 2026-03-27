'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { SafetyHazard, HazardLevel, HazardStatus, HazardCategory } from '@/types/safety';

interface HazardFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (hazard: SafetyHazard) => void;
  initialData?: SafetyHazard;
  projects: string[];
}

const hazardLevels: HazardLevel[] = ['一般', '较大', '重大', '特别重大'];
const hazardStatuses: HazardStatus[] = ['待整改', '整改中', '已整改', '已验收'];
const hazardCategories: HazardCategory[] = ['高处坠落', '坍塌', '物体打击', '机械伤害', '触电', '火灾', '其他'];

export function HazardForm({ open, onClose, onSubmit, initialData, projects }: HazardFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<SafetyHazard>({
    defaultValues: initialData || {
      id: `HZ${Date.now()}`,
      projectName: '',
      category: '其他',
      level: '一般',
      description: '',
      location: '',
      discoverDate: new Date().toISOString().split('T')[0],
      discoverer: '',
      status: '待整改',
      rectificationMeasure: '',
      rectificationDeadline: '',
      rectificationPerson: '',
      rectificationUnit: '',
    },
  });

  // 当 initialData 或 open 改变时重置表单
  useEffect(() => {
    if (open) {
      if (initialData) {
        reset(initialData);
      } else {
        reset({
          id: `HZ${Date.now()}`,
          projectName: '',
          category: '其他',
          level: '一般',
          description: '',
          location: '',
          discoverDate: new Date().toISOString().split('T')[0],
          discoverer: '',
          status: '待整改',
          rectificationMeasure: '',
          rectificationDeadline: '',
          rectificationPerson: '',
          rectificationUnit: '',
        });
      }
    }
  }, [open, initialData, reset]);

  const handleFormSubmit = (data: SafetyHazard) => {
    onSubmit(data);
    reset();
    onClose();
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? '编辑隐患记录' : '添加隐患记录'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="projectName">项目名称</Label>
              <Select
                value={watch('projectName')}
                onValueChange={(value) => setValue('projectName', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择项目" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((project) => (
                    <SelectItem key={project} value={project}>
                      {project}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="id">编号</Label>
              <Input {...register('id')} readOnly className="bg-gray-50" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">隐患类型</Label>
              <Select
                value={watch('category')}
                onValueChange={(value: HazardCategory) => setValue('category', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {hazardCategories.map((category) => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="level">隐患等级</Label>
              <Select
                value={watch('level')}
                onValueChange={(value: HazardLevel) => setValue('level', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择等级" />
                </SelectTrigger>
                <SelectContent>
                  {hazardLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">隐患描述</Label>
            <Textarea {...register('description')} placeholder="详细描述隐患情况" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location">发现位置</Label>
              <Input {...register('location')} placeholder="隐患具体位置" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="discoverDate">发现日期</Label>
              <Input type="date" {...register('discoverDate')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discoverer">发现人</Label>
              <Input {...register('discoverer')} placeholder="发现隐患的人员" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">整改状态</Label>
              <Select
                value={watch('status')}
                onValueChange={(value: HazardStatus) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  {hazardStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rectificationMeasure">整改措施</Label>
            <Textarea {...register('rectificationMeasure')} placeholder="整改措施和要求" rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rectificationDeadline">整改期限</Label>
              <Input type="date" {...register('rectificationDeadline')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rectificationPerson">整改责任人</Label>
              <Input {...register('rectificationPerson')} placeholder="负责整改的人员" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="rectificationUnit">隐患处理责任单位</Label>
            <Input {...register('rectificationUnit')} placeholder="负责处理隐患的单位" />
          </div>

          {watch('status') === '已整改' || watch('status') === '已验收' ? (
            <div className="space-y-2">
              <Label htmlFor="completeDate">完成日期</Label>
              <Input type="date" {...register('completeDate')} />
            </div>
          ) : null}

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              取消
            </Button>
            <Button type="submit">{initialData ? '保存修改' : '添加记录'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
