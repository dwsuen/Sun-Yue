'use client';

import { SafetyTraining } from '@/types/safety';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface TrainingTableProps {
  trainings: SafetyTraining[];
}

const trainingTypeColors = {
  '入场教育': 'bg-blue-100 text-blue-800',
  '专项培训': 'bg-purple-100 text-purple-800',
  '安全交底': 'bg-green-100 text-green-800',
  '应急演练': 'bg-orange-100 text-orange-800',
};

export function TrainingTable({ trainings }: TrainingTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-24">培训类型</TableHead>
          <TableHead className="w-24">培训日期</TableHead>
          <TableHead className="w-24">培训人</TableHead>
          <TableHead className="min-w-32">培训内容</TableHead>
          <TableHead className="w-20">人数</TableHead>
          <TableHead className="w-20">时长(h)</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trainings.map((training, index) => (
          <TableRow key={training.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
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
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
