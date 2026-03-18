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
import { WorkPermit, PermitType, PermitStatus } from '@/types/safety';

interface WorkPermitFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (permit: WorkPermit) => void;
  initialData?: WorkPermit;
}

const permitTypes: PermitType[] = [
  '动火作业',
  '受限空间作业',
  '高处作业',
  '吊装作业',
  '临时用电',
  '动土作业',
  '断路作业',
  '盲板抽堵作业',
  '设备检维修作业',
];

const permitStatuses: PermitStatus[] = ['待审批', '已批准', '作业中', '已完成', '已取消'];

export function WorkPermitForm({ open, onClose, onSubmit, initialData }: WorkPermitFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<WorkPermit>({
    defaultValues: initialData || {
      id: '',
      permitNo: '',
      permitType: '动火作业',
      workLocation: '',
      workContent: '',
      workUnit: '',
      workLeader: '',
      workers: '',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
      safetyMeasures: '',
      hazards: '',
      emergencyPlan: '',
      status: '待审批',
      applicant: '',
      applyDate: new Date().toISOString().split('T')[0],
      approver: '',
      approveDate: '',
      remark: '',
    },
  });

  const handleFormSubmit = (data: WorkPermit) => {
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
          <DialogTitle>{initialData ? '编辑作业许可' : '申请作业许可'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="permitType">作业类型 *</Label>
              <Select
                value={watch('permitType')}
                onValueChange={(value: PermitType) => setValue('permitType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {permitTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workLocation">作业地点 *</Label>
              <Input {...register('workLocation')} placeholder="作业地点" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workUnit">作业单位</Label>
              <Input {...register('workUnit')} placeholder="作业单位名称" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="workContent">作业内容 *</Label>
            <Textarea {...register('workContent')} placeholder="详细描述作业内容" rows={2} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workLeader">作业负责人 *</Label>
              <Input {...register('workLeader')} placeholder="负责人姓名" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workers">作业人员</Label>
              <Input {...register('workers')} placeholder="作业人员名单" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">状态</Label>
              <Select
                value={watch('status')}
                onValueChange={(value: PermitStatus) => setValue('status', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  {permitStatuses.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">开始日期</Label>
              <Input type="date" {...register('startDate')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">结束日期</Label>
              <Input type="date" {...register('endDate')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="safetyMeasures">安全措施</Label>
            <Textarea {...register('safetyMeasures')} placeholder="作业安全措施" rows={2} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hazards">危险有害因素</Label>
            <Textarea {...register('hazards')} placeholder="作业过程中可能存在的危险有害因素" rows={2} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emergencyPlan">应急预案</Label>
            <Textarea {...register('emergencyPlan')} placeholder="应急处置措施" rows={2} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="applicant">申请人</Label>
              <Input {...register('applicant')} placeholder="申请人姓名" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="applyDate">申请日期</Label>
              <Input type="date" {...register('applyDate')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="approver">审批人</Label>
              <Input {...register('approver')} placeholder="审批人姓名" />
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
            <Button type="submit">{initialData ? '保存修改' : '提交申请'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
