'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Sparkles, AlertCircle } from 'lucide-react';

export interface ClassificationResult {
  category: string;
  level: string;
  location: string;
  description: string;
  rectificationMeasure: string;
  urgency: string;
}

interface DailyCheckFormProps {
  onClassified?: (problem: string, result: ClassificationResult) => void;
}

const levelColors: Record<string, string> = {
  '一般': 'bg-blue-100 text-blue-800',
  '较大': 'bg-yellow-100 text-yellow-800',
  '重大': 'bg-orange-100 text-orange-800',
  '特别重大': 'bg-red-100 text-red-800',
};

const urgencyColors: Record<string, string> = {
  '紧急': 'bg-red-100 text-red-800',
  '较急': 'bg-orange-100 text-orange-800',
  '一般': 'bg-green-100 text-green-800',
};

const categoryColors: Record<string, string> = {
  '高处坠落': 'bg-purple-100 text-purple-800',
  '坍塌': 'bg-red-100 text-red-800',
  '物体打击': 'bg-yellow-100 text-yellow-800',
  '机械伤害': 'bg-orange-100 text-orange-800',
  '触电': 'bg-blue-100 text-blue-800',
  '火灾': 'bg-red-100 text-red-800',
  '其他': 'bg-gray-100 text-gray-800',
};

export function DailyCheckForm({ onClassified }: DailyCheckFormProps) {
  const [problem, setProblem] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ClassificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleClassify = useCallback(async () => {
    if (!problem.trim()) {
      setError('请输入问题描述');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/classify-hazard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ problem: problem.trim() }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || '分类失败');
      }

      setResult(data.result);
      
      // 通知父组件
      if (onClassified && data.result) {
        onClassified(problem.trim(), data.result);
      }
      
      // 清空输入
      setProblem('');
    } catch (err) {
      setError(err instanceof Error ? err.message : '分类失败，请稍后重试');
    } finally {
      setIsLoading(false);
    }
  }, [problem, onClassified]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-purple-600" />
          AI 智能分类
        </CardTitle>
        <p className="text-sm text-gray-500">
          输入安全检查发现的问题，AI 将自动进行分类并提供整改建议
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 输入区域 */}
        <div className="space-y-2">
          <Textarea
            placeholder="请描述发现的安全问题，例如：&#10;- 3号楼外脚手架连墙件缺失&#10;- 施工现场东南角临时用电电缆破损&#10;- 材料堆放区堆放高度超过限制"
            value={problem}
            onChange={(e) => setProblem(e.target.value)}
            rows={4}
            className="resize-none"
            disabled={isLoading}
          />
          
          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <Button
            onClick={handleClassify}
            disabled={isLoading || !problem.trim()}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                AI 分析中...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                开始分析
              </>
            )}
          </Button>
        </div>

        {/* 分类结果 */}
        {result && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-3">
            <h3 className="font-semibold text-gray-900">分类结果</h3>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="text-sm text-gray-600">隐患类型</span>
                <div className="mt-1">
                  <Badge className={categoryColors[result.category] || categoryColors['其他']}>
                    {result.category}
                  </Badge>
                </div>
              </div>
              
              <div>
                <span className="text-sm text-gray-600">隐患等级</span>
                <div className="mt-1">
                  <Badge className={levelColors[result.level] || levelColors['一般']}>
                    {result.level}
                  </Badge>
                </div>
              </div>
              
              <div>
                <span className="text-sm text-gray-600">紧急程度</span>
                <div className="mt-1">
                  <Badge className={urgencyColors[result.urgency] || urgencyColors['一般']}>
                    {result.urgency}
                  </Badge>
                </div>
              </div>
              
              <div>
                <span className="text-sm text-gray-600">建议位置</span>
                <p className="mt-1 text-sm font-medium">{result.location}</p>
              </div>
            </div>
            
            <div>
              <span className="text-sm text-gray-600">详细描述</span>
              <p className="mt-1 text-sm">{result.description}</p>
            </div>
            
            <div>
              <span className="text-sm text-gray-600">整改建议</span>
              <p className="mt-1 text-sm font-medium text-blue-700">
                {result.rectificationMeasure}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
