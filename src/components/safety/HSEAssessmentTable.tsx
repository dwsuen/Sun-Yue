'use client';

import { HSEAssessment } from '@/types/safety';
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

interface HSEAssessmentTableProps {
  assessments: HSEAssessment[];
  onEdit: (assessment: HSEAssessment) => void;
  onDelete: (id: string) => void;
}

const typeColors: Record<string, string> = {
  '日常考核': 'bg-blue-100 text-blue-800',
  '月度考核': 'bg-green-100 text-green-800',
  '季度考核': 'bg-purple-100 text-purple-800',
  '年度考核': 'bg-orange-100 text-orange-800',
  '专项考核': 'bg-red-100 text-red-800',
};

const resultColors: Record<string, string> = {
  '优秀': 'bg-green-100 text-green-800',
  '合格': 'bg-blue-100 text-blue-800',
  '基本合格': 'bg-yellow-100 text-yellow-800',
  '不合格': 'bg-red-100 text-red-800',
};

export function HSEAssessmentTable({ assessments, onEdit, onDelete }: HSEAssessmentTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-32">考核编号</TableHead>
          <TableHead className="w-24">考核类型</TableHead>
          <TableHead className="w-32">考核对象</TableHead>
          <TableHead className="w-24">考核日期</TableHead>
          <TableHead className="w-24">考核金额</TableHead>
          <TableHead className="w-20">结果</TableHead>
          <TableHead className="w-24">整改状态</TableHead>
          <TableHead className="w-24">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assessments.map((assessment, index) => (
          <TableRow key={assessment.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
            <TableCell className="font-mono text-sm">{assessment.assessmentNo}</TableCell>
            <TableCell>
              <Badge className={typeColors[assessment.assessmentType] || 'bg-gray-100 text-gray-800'}>
                {assessment.assessmentType}
              </Badge>
            </TableCell>
            <TableCell>{assessment.targetName}</TableCell>
            <TableCell>{assessment.assessmentDate}</TableCell>
            <TableCell className="font-semibold text-red-600">{assessment.amount?.toLocaleString() || 0} 元</TableCell>
            <TableCell>
              <Badge className={resultColors[assessment.result]}>
                {assessment.result}
              </Badge>
            </TableCell>
            <TableCell>
              {assessment.rectificationStatus ? (
                <Badge className={
                  assessment.rectificationStatus === '已整改' 
                    ? 'bg-green-100 text-green-800' 
                    : assessment.rectificationStatus === '整改中'
                    ? 'bg-yellow-100 text-yellow-800'
                    : 'bg-red-100 text-red-800'
                }>
                  {assessment.rectificationStatus}
                </Badge>
              ) : (
                <span className="text-gray-400">-</span>
              )}
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(assessment)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(assessment.id)}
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
