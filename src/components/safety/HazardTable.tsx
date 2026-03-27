'use client';

import { SafetyHazard } from '@/types/safety';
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
import { Pencil, Trash2 } from 'lucide-react';

interface HazardTableProps {
  hazards: SafetyHazard[];
  onEdit?: (hazard: SafetyHazard) => void;
  onDelete?: (id: string) => void;
}

const levelColors = {
  '一般': 'bg-blue-100 text-blue-800',
  '较大': 'bg-yellow-100 text-yellow-800',
  '重大': 'bg-orange-100 text-orange-800',
  '特别重大': 'bg-red-100 text-red-800',
};

const statusColors = {
  '待整改': 'bg-red-100 text-red-800',
  '整改中': 'bg-yellow-100 text-yellow-800',
  '已整改': 'bg-green-100 text-green-800',
  '已验收': 'bg-blue-100 text-blue-800',
};

export function HazardTable({ hazards, onEdit, onDelete }: HazardTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-24">隐患类型</TableHead>
          <TableHead className="w-20">等级</TableHead>
          <TableHead className="min-w-48">描述</TableHead>
          <TableHead className="w-24">发现日期</TableHead>
          <TableHead className="w-20">发现人</TableHead>
          <TableHead className="w-28">责任单位</TableHead>
          <TableHead className="w-20">状态</TableHead>
          {(onEdit || onDelete) && <TableHead className="w-24">操作</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {hazards.map((hazard, index) => (
          <TableRow key={hazard.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
            <TableCell>{hazard.category}</TableCell>
            <TableCell>
              <Badge className={levelColors[hazard.level]}>
                {hazard.level}
              </Badge>
            </TableCell>
            <TableCell className="max-w-xs truncate" title={hazard.description}>
              {hazard.description}
            </TableCell>
            <TableCell>{hazard.discoverDate}</TableCell>
            <TableCell>{hazard.discoverer}</TableCell>
            <TableCell className="max-w-[120px] truncate" title={hazard.rectificationUnit}>
              {hazard.rectificationUnit || '-'}
            </TableCell>
            <TableCell>
              <Badge className={statusColors[hazard.status]}>
                {hazard.status}
              </Badge>
            </TableCell>
            {(onEdit || onDelete) && (
              <TableCell>
                <div className="flex items-center gap-1">
                  {onEdit && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(hazard)}
                      title="编辑"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(hazard.id)}
                      title="删除"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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
