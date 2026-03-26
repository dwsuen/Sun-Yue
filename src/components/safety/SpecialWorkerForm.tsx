'use client';

import { useForm } from 'react-hook-form';
import { useState, useRef, useEffect } from 'react';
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
import { SpecialWorker, SpecialWorkType, CertificateStatus } from '@/types/safety';
import { Upload, X, Loader2, FileImage } from 'lucide-react';

interface SpecialWorkerFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (worker: SpecialWorker) => void;
  initialData?: SpecialWorker;
  projectName: string;
}

const workTypes: SpecialWorkType[] = [
  '电工作业',
  '焊接与热切割作业',
  '高处作业',
  '起重机械作业',
  '叉车作业',
  '压力容器作业',
  '制冷与空调作业',
  '其他',
];

const certificateStatuses: CertificateStatus[] = ['有效', '即将到期', '已过期', '待复审'];

export function SpecialWorkerForm({ open, onClose, onSubmit, initialData, projectName }: SpecialWorkerFormProps) {
  const { register, handleSubmit, setValue, watch, reset } = useForm<SpecialWorker>({
    defaultValues: {
      id: `TZ${Date.now()}`,
      projectName: projectName,
      name: '',
      gender: '男',
      idCard: '',
      phone: '',
      workType: '电工作业',
      certificateNo: '',
      certificateIssueDate: '',
      certificateExpiryDate: '',
      certificateStatus: '有效',
      workUnit: '',
      workYears: 0,
      certificateImage: '',
      certificateImageUrl: '',
      remark: '',
    },
  });

  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 当 initialData 变化时重置表单
  useEffect(() => {
    if (initialData) {
      reset(initialData);
      setPreviewUrl(initialData.certificateImageUrl || null);
    } else {
      reset({
        id: `TZ${Date.now()}`,
        projectName: projectName,
        name: '',
        gender: '男',
        idCard: '',
        phone: '',
        workType: '电工作业',
        certificateNo: '',
        certificateIssueDate: '',
        certificateExpiryDate: '',
        certificateStatus: '有效',
        workUnit: '',
        workYears: 0,
        certificateImage: '',
        certificateImageUrl: '',
        remark: '',
      });
      setPreviewUrl(null);
    }
  }, [initialData, reset, projectName]);

  const handleFormSubmit = (data: SpecialWorker) => {
    onSubmit(data);
    reset();
    setPreviewUrl(null);
    onClose();
  };

  const handleClose = () => {
    reset();
    setPreviewUrl(null);
    onClose();
  };

  // 处理证书上传
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // 验证文件类型
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      alert('只支持上传 JPG、PNG、GIF、WebP 格式的图片');
      return;
    }

    // 验证文件大小（最大 5MB）
    if (file.size > 5 * 1024 * 1024) {
      alert('文件大小不能超过 5MB');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload-certificate', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (result.success) {
        setValue('certificateImage', result.data.key);
        setValue('certificateImageUrl', result.data.url);
        setPreviewUrl(result.data.url);
      } else {
        alert(result.error || '上传失败');
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('上传失败，请稍后重试');
    } finally {
      setUploading(false);
    }
  };

  // 删除证书图片
  const handleRemoveImage = () => {
    setValue('certificateImage', '');
    setValue('certificateImageUrl', '');
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{initialData ? '编辑人员信息' : '添加特种作业人员'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input {...register('name')} placeholder="请输入姓名" />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="gender">性别</Label>
              <Select
                value={watch('gender')}
                onValueChange={(value: '男' | '女') => setValue('gender', value)}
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

            <div className="space-y-2">
              <Label htmlFor="phone">联系电话</Label>
              <Input {...register('phone')} placeholder="请输入手机号" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="idCard">身份证号</Label>
              <Input {...register('idCard')} placeholder="请输入身份证号" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workUnit">所属单位</Label>
              <Input {...register('workUnit')} placeholder="请输入所属单位" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workType">特种作业类型</Label>
              <Select
                value={watch('workType')}
                onValueChange={(value: SpecialWorkType) => setValue('workType', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  {workTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workYears">从业年限</Label>
              <Input 
                type="number" 
                {...register('workYears', { valueAsNumber: true })} 
                placeholder="从业年限" 
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="certificateNo">证书编号</Label>
              <Input {...register('certificateNo')} placeholder="请输入证书编号" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificateStatus">证书状态</Label>
              <Select
                value={watch('certificateStatus')}
                onValueChange={(value: CertificateStatus) => setValue('certificateStatus', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  {certificateStatuses.map((status) => (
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
              <Label htmlFor="certificateIssueDate">发证日期</Label>
              <Input type="date" {...register('certificateIssueDate')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="certificateExpiryDate">有效期至</Label>
              <Input type="date" {...register('certificateExpiryDate')} />
            </div>
          </div>

          {/* 证书上传区域 */}
          <div className="space-y-2">
            <Label>特种作业证书</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
              {previewUrl ? (
                <div className="relative">
                  <img 
                    src={previewUrl} 
                    alt="证书预览" 
                    className="max-h-48 mx-auto rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="text-center py-8">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="certificate-upload"
                    disabled={uploading}
                  />
                  <label
                    htmlFor="certificate-upload"
                    className={`cursor-pointer ${uploading ? 'opacity-50' : ''}`}
                  >
                    {uploading ? (
                      <div className="flex flex-col items-center">
                        <Loader2 className="h-12 w-12 text-gray-400 animate-spin" />
                        <p className="mt-2 text-sm text-gray-500">上传中...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload className="h-12 w-12 text-gray-400" />
                        <p className="mt-2 text-sm text-gray-500">点击上传证书图片</p>
                        <p className="text-xs text-gray-400 mt-1">支持 JPG、PNG、GIF、WebP，最大 5MB</p>
                      </div>
                    )}
                  </label>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="remark">备注</Label>
            <Textarea {...register('remark')} placeholder="备注信息（选填）" rows={2} />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              取消
            </Button>
            <Button type="submit">{initialData ? '保存修改' : '添加人员'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
