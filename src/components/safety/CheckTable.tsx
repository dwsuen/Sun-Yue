'use client';

import { SafetyCheck } from '@/types/safety';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface CheckTableProps {
  checks: SafetyCheck[];
}

export function CheckTable({ checks }: CheckTableProps) {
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
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
