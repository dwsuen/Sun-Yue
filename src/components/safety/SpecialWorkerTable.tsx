'use client';

import { useState } from 'react';
import { SpecialWorker } from '@/types/safety';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { FileImage, ExternalLink, Pencil, Trash2 } from 'lucide-react';

interface SpecialWorkerTableProps {
  workers: SpecialWorker[];
  onEdit?: (worker: SpecialWorker) => void;
  onDelete?: (id: string) => void;
}

const statusColors: Record<string, string> = {
  '有效': 'bg-green-100 text-green-800',
  '即将到期': 'bg-yellow-100 text-yellow-800',
  '已过期': 'bg-red-100 text-red-800',
  '待复审': 'bg-blue-100 text-blue-800',
};

const workTypeColors: Record<string, string> = {
  '电工作业': 'bg-blue-100 text-blue-800',
  '焊接与热切割作业': 'bg-orange-100 text-orange-800',
  '高处作业': 'bg-purple-100 text-purple-800',
  '起重机械作业': 'bg-cyan-100 text-cyan-800',
  '叉车作业': 'bg-green-100 text-green-800',
  '压力容器作业': 'bg-red-100 text-red-800',
  '制冷与空调作业': 'bg-indigo-100 text-indigo-800',
  '其他': 'bg-gray-100 text-gray-800',
};

export function SpecialWorkerTable({ workers, onEdit, onDelete }: SpecialWorkerTableProps) {
  const [selectedCertificate, setSelectedCertificate] = useState<string | null>(null);
  const [selectedWorkerName, setSelectedWorkerName] = useState<string>('');

  const handleViewCertificate = (worker: SpecialWorker) => {
    if (worker.certificateImageUrl) {
      setSelectedCertificate(worker.certificateImageUrl);
      setSelectedWorkerName(worker.name);
    }
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">序号</TableHead>
            <TableHead className="w-20">姓名</TableHead>
            <TableHead className="w-16">性别</TableHead>
            <TableHead className="w-28">联系电话</TableHead>
            <TableHead className="w-28">特种作业类型</TableHead>
            <TableHead className="w-28">证书编号</TableHead>
            <TableHead className="w-24">有效期至</TableHead>
            <TableHead className="w-20">证书状态</TableHead>
            <TableHead className="w-20">证书</TableHead>
            {(onEdit || onDelete) && <TableHead className="w-24">操作</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {workers.map((worker, index) => (
            <TableRow key={worker.id}>
              <TableCell className="text-center">{index + 1}</TableCell>
              <TableCell className="font-medium">{worker.name}</TableCell>
              <TableCell>{worker.gender}</TableCell>
              <TableCell>{worker.phone}</TableCell>
              <TableCell>
                <Badge className={workTypeColors[worker.workType] || workTypeColors['其他']}>
                  {worker.workType}
                </Badge>
              </TableCell>
              <TableCell className="font-mono text-xs">{worker.certificateNo}</TableCell>
              <TableCell>{worker.certificateExpiryDate}</TableCell>
              <TableCell>
                <Badge className={statusColors[worker.certificateStatus]}>
                  {worker.certificateStatus}
                </Badge>
              </TableCell>
              <TableCell>
                {worker.certificateImageUrl ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleViewCertificate(worker)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <FileImage className="h-4 w-4 mr-1" />
                    查看
                  </Button>
                ) : (
                  <span className="text-xs text-gray-400">未上传</span>
                )}
              </TableCell>
              {(onEdit || onDelete) && (
                <TableCell>
                  <div className="flex items-center gap-1">
                    {onEdit && (
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-8 w-8"
                        onClick={() => onEdit(worker)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {onDelete && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>确认删除</AlertDialogTitle>
                            <AlertDialogDescription>
                              确定要删除「{worker.name}」的特种作业人员记录吗？此操作无法撤销。
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>取消</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => onDelete(worker.id)}
                            >
                              删除
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* 证书查看弹窗 */}
      <Dialog open={!!selectedCertificate} onOpenChange={() => setSelectedCertificate(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedWorkerName} - 特种作业证书</span>
              {selectedCertificate && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(selectedCertificate, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  新窗口打开
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedCertificate && (
            <div className="flex justify-center">
              <img 
                src={selectedCertificate} 
                alt="特种作业证书" 
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
