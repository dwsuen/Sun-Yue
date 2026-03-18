'use client';

import { useState } from 'react';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { FileText, ExternalLink, Eye } from 'lucide-react';

interface HSEAssessmentTableProps {
  assessments: HSEAssessment[];
}

export function HSEAssessmentTable({ assessments }: HSEAssessmentTableProps) {
  const [selectedFile, setSelectedFile] = useState<{ url: string; name: string } | null>(null);

  const handleViewFile = (assessment: HSEAssessment) => {
    if (assessment.assessmentFileUrl) {
      setSelectedFile({ 
        url: assessment.assessmentFileUrl, 
        name: `考核单-${assessment.assessmentNo}` 
      });
    }
  };

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16">序号</TableHead>
            <TableHead className="w-32">考核编号</TableHead>
            <TableHead className="w-32">考核对象</TableHead>
            <TableHead className="min-w-48">考核事由</TableHead>
            <TableHead className="w-24">考核日期</TableHead>
            <TableHead className="w-24">考核金额</TableHead>
            <TableHead className="w-20">考核单</TableHead>
            <TableHead className="w-24">整改状态</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {assessments.map((assessment, index) => (
            <TableRow key={assessment.id}>
              <TableCell className="text-center">{index + 1}</TableCell>
              <TableCell className="font-mono text-sm">{assessment.assessmentNo}</TableCell>
              <TableCell>{assessment.targetName}</TableCell>
              <TableCell className="max-w-xs truncate" title={assessment.assessmentReason || ''}>
                {assessment.assessmentReason || '-'}
              </TableCell>
              <TableCell>{assessment.assessmentDate}</TableCell>
              <TableCell className="font-semibold text-red-600">{assessment.amount?.toLocaleString() || 0} 元</TableCell>
              <TableCell>
                {assessment.assessmentFileUrl ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleViewFile(assessment)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    查看
                  </Button>
                ) : (
                  <span className="text-xs text-gray-400">无附件</span>
                )}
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
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* 文件查看弹窗 */}
      <Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedFile?.name}</span>
              {selectedFile && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(selectedFile.url, '_blank')}
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  新窗口打开
                </Button>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedFile && (
            <div className="flex justify-center">
              {selectedFile.url.endsWith('.pdf') ? (
                <iframe 
                  src={selectedFile.url} 
                  className="w-full h-[70vh] rounded-lg"
                  title="PDF预览"
                />
              ) : (
                <img 
                  src={selectedFile.url} 
                  alt="考核单附件" 
                  className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-lg"
                />
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
