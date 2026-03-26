'use client';

import { useEffect } from 'react';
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
import { SafetyTraining, TrainingType } from '@/types/safety';

interface TrainingFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (training: SafetyTraining) => void;
  initialData?: SafetyTraining;
}

const trainingTypes: TrainingType[] = ['入场教育', '专项培训', '安全交底', '应急演练', '三级安全教育'];

export function TrainingForm({ open, onClose, onSubmit, initialData }: TrainingFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<SafetyTraining>({
    defaultValues: {
      id: '',
      name: '',
      gender: '男',
      unit: '',
      position: '',
      phone: '',
      trainingType: '入场教育',
      trainingDate: new Date().toISOString().split('T')[0],
      trainingContent: '',
      duration: 0,
      trainer: '',
      location: '',
      remark: '',
    },
  });

  // 当 initialData 变化时重置表单
  useEffect(() => {
    if (initialData) {
      reset(initialData);
    } else {
      reset({
        id: '',
        name: '',
        gender: '男',
        unit: '',
        position: '',
        phone: '',
        trainingType: '入场教育',
        trainingDate: new Date().toISOString().split('T')[0],
        trainingContent: '',
        duration: 0,
        trainer: '',
        location: '',
        remark: '',
      });
    }
  }, [initialData, reset]);

  const handleFormSubmit = (data: SafetyTraining) => {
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
          <DialogTitle>{initialData ? '编辑培训记录' : '添加培训记录'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* 个人信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">姓名 *</Label>
              <Input {...register('name')} placeholder="参训人员姓名" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="gender">性别</Label>
              <Select
                value={watch('gender') || '男'}
                onValueChange={(value) => setValue('gender', value as '男' | '女')}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择性别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="男">男</SelectItem>
                  <SelectItem value="女">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unit">所属单位</Label>
              <Input {...register('unit')} placeholder="所属单位或部门" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="position">岗位</Label>
              <Input {...register('position')} placeholder="工作岗位" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">联系电话</Label>
              <Input {...register('phone')} placeholder="联系电话" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="trainingType">培训类型 *</Label>
              <Select
                value={watch('trainingType')}
                onValueChange={(value: TrainingType) => setValue('trainingType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {trainingTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* 培训信息 */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trainingDate">培训日期 *</Label>
              <Input type="date" {...register('trainingDate')} />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="duration">培训时长（小时）</Label>
              <Input type="number" step="0.5" {...register('duration', { valueAsNumber: true })} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trainingContent">培训内容 *</Label>
            <Textarea {...register('trainingContent')} placeholder="培训的具体内容" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trainer">培训讲师</Label>
              <Input {...register('trainer')} placeholder="培训讲师" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">培训地点</Label>
              <Input {...register('location')} placeholder="培训地点" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">备注</Label>
            <Textarea {...register('remark')} placeholder="其他说明" rows={2} />
          </div>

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
