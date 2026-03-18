'use client';

import { HSEAssessment } from '@/types/safety';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface HSEAssessmentTableProps {
  assessments: HSEAssessment[];
}

const typeColors: Record<string, string> = {
  '日常考核': 'bg-blue-100 text-blue-800',
  '月度考核': 'bg-green-100 text-green-800',
  '季度考核': 'bg-purple-100 text-purple-800',
  '年度考核': 'bg-orange-100 text-orange-800',
  '专项考核': 'bg-red-100 text-red-800',
};

export function HSEAssessmentTable({ assessments }: HSEAssessmentTableProps) {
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
          <TableHead className="w-24">整改状态</TableHead>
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
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
