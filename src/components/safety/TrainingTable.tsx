'use client';

import { SafetyTraining } from '@/types/safety';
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
import { Trash2, Pencil } from 'lucide-react';

interface TrainingTableProps {
  trainings: SafetyTraining[];
  onEdit?: (training: SafetyTraining) => void;
  onDelete?: (id: string) => void;
}

const trainingTypeColors = {
  '入场教育': 'bg-blue-100 text-blue-800',
  '专项培训': 'bg-purple-100 text-purple-800',
  '安全交底': 'bg-green-100 text-green-800',
  '应急演练': 'bg-orange-100 text-orange-800',
  '三级安全教育': 'bg-red-100 text-red-800',
};

export function TrainingTable({ trainings, onEdit, onDelete }: TrainingTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-20">姓名</TableHead>
          <TableHead className="w-16">性别</TableHead>
          <TableHead className="w-32">所属单位</TableHead>
          <TableHead className="w-24">岗位</TableHead>
          <TableHead className="w-24">培训类型</TableHead>
          <TableHead className="w-24">培训日期</TableHead>
          <TableHead className="min-w-48">培训内容</TableHead>
          <TableHead className="w-20">时长(h)</TableHead>
          <TableHead className="w-20">培训人</TableHead>
          {(onEdit || onDelete) && <TableHead className="w-24">操作</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainings.map((training, index) => (
          <TableRow key={training.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
            <TableCell className="font-medium">{training.name}</TableCell>
            <TableCell>{training.gender || '-'}</TableCell>
            <TableCell>{training.unit || '-'}</TableCell>
            <TableCell>{training.position || '-'}</TableCell>
            <TableCell>
              <Badge className={trainingTypeColors[training.trainingType]}>
                {training.trainingType}
              </Badge>
            </TableCell>
            <TableCell>{training.trainingDate}</TableCell>
            <TableCell className="max-w-xs truncate" title={training.trainingContent}>
              {training.trainingContent}
            </TableCell>
            <TableCell>{training.duration}</TableCell>
            <TableCell>{training.trainer}</TableCell>
            {(onEdit || onDelete) && (
              <TableCell>
                <div className="flex items-center gap-1">
                  {onEdit && (
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => onEdit(training)}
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
                            确定要删除「{training.name}」的培训记录吗？此操作无法撤销。
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>取消</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            onClick={() => onDelete(training.id)}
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
