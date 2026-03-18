'use client';

import { SafetyCheck } from '@/types/safety';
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

interface CheckTableProps {
  checks: SafetyCheck[];
  onEdit: (check: SafetyCheck) => void;
  onDelete: (id: string) => void;
}

const resultColors = {
  '合格': 'bg-green-100 text-green-800',
  '不合格': 'bg-red-100 text-red-800',
  '整改后合格': 'bg-yellow-100 text-yellow-800',
};

export function CheckTable({ checks, onEdit, onDelete }: CheckTableProps) {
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
          <TableHead className="w-24">结果</TableHead>
          <TableHead className="min-w-32">整改情况</TableHead>
          <TableHead className="w-24">操作</TableHead>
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
            <TableCell>
              <Badge className={resultColors[check.result]}>
                {check.result}
              </Badge>
            </TableCell>
            <TableCell className="max-w-xs truncate" title={check.rectificationRequire || ''}>
              {check.rectificationRequire || '-'}
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(check)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(check.id)}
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
