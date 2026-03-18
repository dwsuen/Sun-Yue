'use client';

import { SafetyTraining } from '@/types/safety';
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
import { Pencil, Trash2 } from 'lucide-react';

interface TrainingTableProps {
  trainings: SafetyTraining[];
  onEdit: (training: SafetyTraining) => void;
  onDelete: (id: string) => void;
}

const trainingTypeColors = {
  '入场教育': 'bg-blue-100 text-blue-800',
  '专项培训': 'bg-purple-100 text-purple-800',
  '安全交底': 'bg-green-100 text-green-800',
  '应急演练': 'bg-orange-100 text-orange-800',
};

export function TrainingTable({ trainings, onEdit, onDelete }: TrainingTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-24">编号</TableHead>
          <TableHead className="w-32">项目名称</TableHead>
          <TableHead className="w-24">培训类型</TableHead>
          <TableHead className="w-24">培训日期</TableHead>
          <TableHead className="w-24">培训人</TableHead>
          <TableHead className="min-w-32">培训内容</TableHead>
          <TableHead className="w-20">人数</TableHead>
          <TableHead className="w-20">时长(h)</TableHead>
          <TableHead className="w-24">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainings.map((training) => (
          <TableRow key={training.id}>
            <TableCell className="font-mono text-sm">{training.id}</TableCell>
            <TableCell className="font-medium">{training.projectName}</TableCell>
            <TableCell>
              <Badge className={trainingTypeColors[training.trainingType]}>
                {training.trainingType}
              </Badge>
            </TableCell>
            <TableCell>{training.trainingDate}</TableCell>
            <TableCell>{training.trainer}</TableCell>
            <TableCell className="max-w-xs truncate" title={training.trainingContent}>
              {training.trainingContent}
            </TableCell>
            <TableCell>{training.participants}</TableCell>
            <TableCell>{training.duration}</TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(training)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(training.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-500" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
