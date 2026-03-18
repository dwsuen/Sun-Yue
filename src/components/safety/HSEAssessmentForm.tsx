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
import { HSEAssessment, HSEAssessmentType, HSEAssessmentTarget, HSEAssessmentResult } from '@/types/safety';

interface HSEAssessmentFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (assessment: HSEAssessment) => void;
  initialData?: HSEAssessment;
}

const assessmentTypes: HSEAssessmentType[] = ['日常考核', '月度考核', '季度考核', '年度考核', '专项考核'];
const targetTypes: HSEAssessmentTarget[] = ['施工单位', '监理单位', '分包单位', '个人'];
const assessmentResults: HSEAssessmentResult[] = ['优秀', '合格', '基本合格', '不合格'];
const rectificationStatuses = ['待整改', '整改中', '已整改'];

export function HSEAssessmentForm({ open, onClose, onSubmit, initialData }: HSEAssessmentFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<HSEAssessment>({
    defaultValues: initialData || {
      id: '',
      assessmentNo: '',
      assessmentType: '日常考核',
      targetType: '施工单位',
      targetName: '',
      assessmentDate: new Date().toISOString().split('T')[0],
      assessmentContent: '',
      score: 0,
      result: '合格',
      assessor: '',
      issues: '',
      rectificationRequire: '',
      rectificationDeadline: '',
      rectificationStatus: undefined,
      remark: '',
    },
  });

  const handleFormSubmit = (data: HSEAssessment) => {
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
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? '编辑考核记录' : '添加考核记录'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assessmentType">考核类型 *</Label>
              <Select
                value={watch('assessmentType')}
                onValueChange={(value: HSEAssessmentType) => setValue('assessmentType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {assessmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetType">考核对象类型 *</Label>
              <Select
                value={watch('targetType')}
                onValueChange={(value: HSEAssessmentTarget) => setValue('targetType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择对象类型" />
                </SelectTrigger>
                <SelectContent>
                  {targetTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="targetName">考核对象名称 *</Label>
              <Input {...register('targetName')} placeholder="单位或个人名称" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assessmentDate">考核日期</Label>
              <Input type="date" {...register('assessmentDate')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="score">得分</Label>
              <Input type="number" {...register('score', { valueAsNumber: true })} placeholder="0-100" min={0} max={100} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="result">考核结果</Label>
              <Select
                value={watch('result')}
                onValueChange={(value: HSEAssessmentResult) => setValue('result', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择结果" />
                </SelectTrigger>
                <SelectContent>
                  {assessmentResults.map((result) => (
                    <SelectItem key={result} value={result}>
                      {result}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessmentContent">考核内容 *</Label>
            <Textarea {...register('assessmentContent')} placeholder="考核的具体内容" rows={2} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessor">考核人</Label>
            <Input {...register('assessor')} placeholder="考核人员姓名" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="issues">存在问题</Label>
            <Textarea {...register('issues')} placeholder="考核中发现的问题" rows={2} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="rectificationRequire">整改要求</Label>
            <Textarea {...register('rectificationRequire')} placeholder="整改要求说明" rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="rectificationDeadline">整改期限</Label>
              <Input type="date" {...register('rectificationDeadline')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="rectificationStatus">整改状态</Label>
              <Select
                value={watch('rectificationStatus') || ''}
                onValueChange={(value) => setValue('rectificationStatus', value as '待整改' | '整改中' | '已整改' | undefined)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  {rectificationStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
