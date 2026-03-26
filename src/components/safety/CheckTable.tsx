'use client';

import { SafetyCheck } from '@/types/safety';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import { Trash2, Pencil, Paperclip } from 'lucide-react';

interface CheckTableProps {
  checks: SafetyCheck[];
  onEdit?: (check: SafetyCheck) => void;
  onDelete?: (id: string) => void;
}

export function CheckTable({ checks, onEdit, onDelete }: CheckTableProps) {
  const handleDelete = (id: string) => {
    if (onDelete) {
      onDelete(id);
    }
  };

  const handleEdit = (check: SafetyCheck) => {
    if (onEdit) {
      onEdit(check);
    }
  };

  // 下载附件
  const downloadAttachment = async (url: string, filename: string) => {
    try {
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.click();
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download error:', error);
      alert('下载失败，请重试');
    }
  };

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-24">检查类型</TableHead>
          <TableHead className="w-24">检查日期</TableHead>
          <TableHead className="w-24">检查人</TableHead>
          <TableHead className="w-24">被检查人</TableHead>
          <TableHead className="w-32">被检查人单位</TableHead>
          <TableHead className="min-w-32">检查内容</TableHead>
          <TableHead className="min-w-32">整改情况</TableHead>
          <TableHead className="w-16">附件</TableHead>
          {(onEdit || onDelete) && <TableHead className="w-24">操作</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {checks.map((check, index) => (
          <TableRow key={check.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
            <TableCell>{check.checkType}</TableCell>
            <TableCell>{check.checkDate}</TableCell>
            <TableCell>{check.checker}</TableCell>
            <TableCell>{check.checkedPerson || '-'}</TableCell>
            <TableCell>{check.checkedUnit || '-'}</TableCell>
            <TableCell className="max-w-xs truncate" title={check.checkContent}>
              {check.checkContent}
            </TableCell>
            <TableCell className="max-w-xs truncate" title={check.rectificationRequire || ''}>
              {check.rectificationRequire || '-'}
            </TableCell>
            <TableCell>
              {check.attachmentUrl ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  title="查看附件"
                  onClick={() => {
                    const parts = check.attachmentKey?.split('_') || [];
                    const filename = parts.length > 1 ? parts.slice(1).join('_') : '附件';
                    downloadAttachment(check.attachmentUrl!, filename);
                  }}
                >
                  <Paperclip className="h-4 w-4 text-primary" />
                </Button>
              ) : (
                '-'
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
                      onClick={() => handleEdit(check)}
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
                            确定要删除这条安全检查记录吗？此操作无法撤销。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => handleDelete(check.id)}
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
  );
}
