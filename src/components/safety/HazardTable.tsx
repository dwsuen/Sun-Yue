'use client';

import { SafetyHazard } from '@/types/safety';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface HazardTableProps {
  hazards: SafetyHazard[];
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

export function HazardTable({ hazards }: HazardTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-24">隐患类型</TableHead>
          <TableHead className="w-20">等级</TableHead>
          <TableHead className="min-w-48">描述</TableHead>
          <TableHead className="w-24">发现日期</TableHead>
          <TableHead className="w-20">状态</TableHead>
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
            <TableCell>
              <Badge className={statusColors[hazard.status]}>
                {hazard.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
