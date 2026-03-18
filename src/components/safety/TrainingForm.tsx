'use client';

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
  projects: string[];
}

const trainingTypes: TrainingType[] = ['入场教育', '专项培训', '安全交底', '应急演练'];

export function TrainingForm({ open, onClose, onSubmit, initialData, projects }: TrainingFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<SafetyTraining>({
    defaultValues: initialData || {
      id: `PX${Date.now()}`,
      projectName: '',
      trainingType: '入场教育',
      trainingDate: new Date().toISOString().split('T')[0],
      trainer: '',
      trainingContent: '',
      participants: 0,
      duration: 0,
      location: '',
    },
  });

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
              <Label htmlFor="trainingType">培训类型</Label>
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

            <div className="space-y-2">
              <Label htmlFor="trainingDate">培训日期</Label>
              <Input type="date" {...register('trainingDate')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trainer">培训人</Label>
              <Input {...register('trainer')} placeholder="培训讲师" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location">培训地点</Label>
              <Input {...register('location')} placeholder="培训地点" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trainingContent">培训内容</Label>
            <Textarea {...register('trainingContent')} placeholder="培训的具体内容" rows={3} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="participants">参训人数</Label>
              <Input type="number" {...register('participants', { valueAsNumber: true })} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">培训时长（小时）</Label>
              <Input type="number" step="0.5" {...register('duration', { valueAsNumber: true })} />
            </div>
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
