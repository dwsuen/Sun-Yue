'use client';

import { useEffect, useState, useRef } from 'react';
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
import { SafetyCheck, CheckType, CheckResult } from '@/types/safety';
import { Upload, X, FileText, Loader2 } from 'lucide-react';

interface CheckFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (check: SafetyCheck) => void;
  initialData?: SafetyCheck;
  projects: string[];
}

const checkTypes: CheckType[] = ['日常检查', '专项检查', '定期检查', '验收检查'];
const checkResults: CheckResult[] = ['合格', '不合格', '整改后合格'];

export function CheckForm({ open, onClose, onSubmit, initialData, projects }: CheckFormProps) {
  const [uploading, setUploading] = useState(false);
  const [attachmentName, setAttachmentName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { register, handleSubmit, setValue, watch, reset } = useForm<SafetyCheck>({
    defaultValues: {
      id: '',
      projectName: '',
      checkType: '日常检查',
      checkDate: new Date().toISOString().split('T')[0],
      checker: '',
      checkContent: '',
      result: '合格',
      issues: [],
      rectificationRequire: '',
      checkedPerson: '',
      checkedUnit: '',
    },
  });

  // 当 initialData 变化时重置表单
  useEffect(() => {
    if (initialData) {
      reset(initialData);
      // 从URL中提取文件名
      if (initialData.attachmentKey) {
        const parts = initialData.attachmentKey.split('_');
        setAttachmentName(parts.length > 1 ? parts.slice(1).join('_') : initialData.attachmentKey);
      } else {
        setAttachmentName('');
      }
    } else {
      reset({
        id: '',
        projectName: '',
        checkType: '日常检查',
        checkDate: new Date().toISOString().split('T')[0],
        checker: '',
        checkContent: '',
        result: '合格',
        issues: [],
        rectificationRequire: '',
        checkedPerson: '',
        checkedUnit: '',
      });
      setAttachmentName('');
    }
  }, [initialData, reset]);

  // 处理文件上传
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/checks/upload', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      if (result.fileKey) {
        setValue('attachmentKey', result.fileKey);
        setAttachmentName(file.name);
      } else {
        alert('上传失败：' + (result.error || '未知错误'));
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('上传失败，请重试');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 清除附件
  const handleClearAttachment = () => {
    setValue('attachmentKey', '');
    setAttachmentName('');
  };

  const handleFormSubmit = (data: SafetyCheck) => {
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
          <DialogTitle>{initialData ? '编辑检查记录' : '添加检查记录'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="checkType">检查类型</Label>
              <Select
                value={watch('checkType')}
                onValueChange={(value: CheckType) => setValue('checkType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {checkTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkDate">检查日期</Label>
              <Input type="date" {...register('checkDate')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="checker">检查人</Label>
              <Input {...register('checker')} placeholder="检查人员姓名" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="result">检查结果</Label>
              <Select
                value={watch('result')}
                onValueChange={(value: CheckResult) => setValue('result', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择结果" />
                </SelectTrigger>
                <SelectContent>
                  {checkResults.map((result) => (
                    <SelectItem key={result} value={result}>
                      {result}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="checkedPerson">被检查人</Label>
              <Input {...register('checkedPerson')} placeholder="被检查人姓名" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkedUnit">被检查人单位</Label>
              <Input {...register('checkedUnit')} placeholder="被检查人所属单位" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="checkContent">检查内容</Label>
            <Textarea {...register('checkContent')} placeholder="检查的具体内容" rows={2} />
          </div>

          {(watch('result') === '不合格' || watch('result') === '整改后合格') && (
            <>
              <div className="space-y-2">
                <Label htmlFor="issues">发现问题</Label>
                <Textarea 
                  {...register('issues.0')} 
                  placeholder="列出发现的问题（每行一个问题）" 
                  rows={3} 
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rectificationRequire">整改要求</Label>
                <Textarea {...register('rectificationRequire')} placeholder="整改要求和期限" rows={2} />
              </div>
            </>
          )}

          {/* 附件上传 */}
          <div className="space-y-2">
            <Label>附件（检查表、照片等）</Label>
            <div className="flex items-center gap-2">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                className="hidden"
                accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    上传中...
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    选择文件
                  </>
                )}
              </Button>
              {attachmentName && (
                <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-md">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm truncate max-w-[200px]">{attachmentName}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={handleClearAttachment}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              支持 PDF、Word、Excel、图片等格式
            </p>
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
