'use client';

import { useState, useRef, useEffect } from 'react';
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
import { HSEAssessment, HSEAssessmentResult, ViolationType } from '@/types/safety';
import { Upload, X, FileText, Loader2 } from 'lucide-react';

interface HSEAssessmentFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (assessment: HSEAssessment) => void;
  initialData?: HSEAssessment;
}

const assessmentResults: HSEAssessmentResult[] = ['优秀', '合格', '基本合格', '不合格'];
const rectificationStatuses = ['待整改', '整改中', '已整改'];
const violationTypes: ViolationType[] = ['违章指挥', '违章操作', '违反劳动纪律'];

export function HSEAssessmentForm({ open, onClose, onSubmit, initialData }: HSEAssessmentFormProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadedFileKey, setUploadedFileKey] = useState<string | undefined>();
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | undefined>();
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { register, handleSubmit, setValue, watch, reset } = useForm<HSEAssessment>({
    defaultValues: {
      id: '',
      assessmentNo: '',
      assessmentType: '日常考核',
      targetName: '',
      assessmentReason: '',
      assessmentDate: new Date().toISOString().split('T')[0],
      assessmentContent: '',
      amount: 0,
      result: '合格',
      assessor: '',
      issues: '',
      rectificationRequire: '',
      rectificationDeadline: '',
      rectificationStatus: undefined,
      assessmentFileKey: undefined,
      remark: '',
    },
  });

  // 当 initialData 变化时重置表单
  useEffect(() => {
    if (initialData) {
      reset(initialData);
      setUploadedFileKey(initialData.assessmentFileKey);
      setUploadedFileUrl(initialData.assessmentFileUrl);
      // 从文件key中提取文件名
      if (initialData.assessmentFileKey) {
        const parts = initialData.assessmentFileKey.split('_');
        setUploadedFileName(parts.length > 1 ? parts.slice(1).join('_') : '考核单附件');
      } else {
        setUploadedFileName('');
      }
    } else {
      reset({
        id: '',
        assessmentNo: '',
        assessmentType: '日常考核',
        targetName: '',
        assessmentReason: '',
        assessmentDate: new Date().toISOString().split('T')[0],
        assessmentContent: '',
        amount: 0,
        result: '合格',
        assessor: '',
        issues: '',
        rectificationRequire: '',
        rectificationDeadline: '',
        rectificationStatus: undefined,
        assessmentFileKey: undefined,
        remark: '',
      });
      setUploadedFileKey(undefined);
      setUploadedFileUrl(undefined);
      setUploadedFileName('');
    }
  }, [initialData, reset]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadedFileName(file.name);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/assessments/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (result.fileKey) {
        setUploadedFileKey(result.fileKey);
        setUploadedFileUrl(result.fileUrl);
        setValue('assessmentFileKey', result.fileKey);
      }
    } catch (error) {
      console.error('Upload failed:', error);
      alert('文件上传失败，请重试');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFileKey(undefined);
    setUploadedFileUrl(undefined);
    setUploadedFileName('');
    setValue('assessmentFileKey', undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFormSubmit = (data: HSEAssessment) => {
    onSubmit({
      ...data,
      assessmentFileKey: uploadedFileKey,
    });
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
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="targetName">考核对象 *</Label>
              <Input {...register('targetName')} placeholder="单位或个人名称" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="assessmentDate">考核日期</Label>
              <Input type="date" {...register('assessmentDate')} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessmentReason">考核事由 *</Label>
            <Textarea {...register('assessmentReason')} placeholder="考核的事由说明" rows={2} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="violationType">违章类型</Label>
              <Select
                value={watch('violationType') || ''}
                onValueChange={(value: ViolationType) => setValue('violationType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择违章类型" />
                </SelectTrigger>
                <SelectContent>
                  {violationTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="amount">考核金额（元）</Label>
              <Input type="number" {...register('amount', { valueAsNumber: true })} placeholder="0" min={0} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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

            <div className="space-y-2">
              <Label htmlFor="assessor">考核人</Label>
              <Input {...register('assessor')} placeholder="考核人员姓名" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assessmentContent">考核内容 *</Label>
            <Textarea {...register('assessmentContent')} placeholder="考核的具体内容" rows={2} />
          </div>

          {/* 考核单附件上传 */}
          <div className="space-y-2">
            <Label>考核单附件</Label>
            <div className="border-2 border-dashed border-gray-200 rounded-lg p-4">
              {uploadedFileKey ? (
                <div className="flex items-center justify-between bg-gray-50 rounded p-3">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">{uploadedFileName || '考核单附件'}</p>
                      <p className="text-xs text-gray-500">已上传</p>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveFile}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="assessment-file"
                  />
                  <label
                    htmlFor="assessment-file"
                    className="cursor-pointer flex flex-col items-center gap-2"
                  >
                    {uploading ? (
                      <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
                    ) : (
                      <Upload className="h-8 w-8 text-gray-400" />
                    )}
                    <span className="text-sm text-gray-500">
                      {uploading ? '上传中...' : '点击上传考核单附件'}
                    </span>
                    <span className="text-xs text-gray-400">
                      支持 PDF、Word、图片格式
                    </span>
                  </label>
                </div>
              )}
            </div>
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
