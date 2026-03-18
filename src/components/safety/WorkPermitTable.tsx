'use client';

import { WorkPermit } from '@/types/safety';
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

interface WorkPermitTableProps {
  permits: WorkPermit[];
  onEdit: (permit: WorkPermit) => void;
  onDelete: (id: string) => void;
}

const typeColors: Record<string, string> = {
  '动火作业': 'bg-red-100 text-red-800',
  '受限空间作业': 'bg-purple-100 text-purple-800',
  '高处作业': 'bg-orange-100 text-orange-800',
  '吊装作业': 'bg-blue-100 text-blue-800',
  '临时用电': 'bg-yellow-100 text-yellow-800',
  '动土作业': 'bg-amber-100 text-amber-800',
  '断路作业': 'bg-gray-100 text-gray-800',
  '盲板抽堵作业': 'bg-cyan-100 text-cyan-800',
  '设备检维修作业': 'bg-green-100 text-green-800',
};

const statusColors: Record<string, string> = {
  '待审批': 'bg-yellow-100 text-yellow-800',
  '已批准': 'bg-green-100 text-green-800',
  '作业中': 'bg-blue-100 text-blue-800',
  '已完成': 'bg-gray-100 text-gray-800',
  '已取消': 'bg-red-100 text-red-800',
};

export function WorkPermitTable({ permits, onEdit, onDelete }: WorkPermitTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-16">序号</TableHead>
          <TableHead className="w-32">许可证编号</TableHead>
          <TableHead className="w-28">作业类型</TableHead>
          <TableHead className="w-32">作业地点</TableHead>
          <TableHead className="min-w-40">作业内容</TableHead>
          <TableHead className="w-24">作业负责人</TableHead>
          <TableHead className="w-28">作业时间</TableHead>
          <TableHead className="w-20">状态</TableHead>
          <TableHead className="w-24">操作</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {permits.map((permit, index) => (
          <TableRow key={permit.id}>
            <TableCell className="text-center">{index + 1}</TableCell>
            <TableCell className="font-mono text-sm">{permit.permitNo}</TableCell>
            <TableCell>
              <Badge className={typeColors[permit.permitType] || 'bg-gray-100 text-gray-800'}>
                {permit.permitType}
              </Badge>
            </TableCell>
            <TableCell>{permit.workLocation}</TableCell>
            <TableCell className="max-w-xs truncate" title={permit.workContent}>
              {permit.workContent}
            </TableCell>
            <TableCell>{permit.workLeader}</TableCell>
            <TableCell className="text-sm whitespace-nowrap">
              {permit.startDate} ~ {permit.endDate}
            </TableCell>
            <TableCell>
              <Badge className={statusColors[permit.status]}>
                {permit.status}
              </Badge>
            </TableCell>
            <TableCell>
              <div className="flex gap-1">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onEdit(permit)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(permit.id)}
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
