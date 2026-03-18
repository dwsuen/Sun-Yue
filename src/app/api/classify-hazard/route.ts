import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// 分类结果接口
interface ClassificationResult {
  category: string;
  level: string;
  location: string;
  description: string;
  rectificationMeasure: string;
  urgency: string;
}

export async function POST(request: NextRequest) {
  try {
    const { problem } = await request.json();

    if (!problem || typeof problem !== 'string') {
      return NextResponse.json(
        { error: '请提供问题描述' },
        { status: 400 }
      );
    }

    // 提取请求头
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);

    // 初始化 LLM 客户端
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 系统提示词
    const systemPrompt = `你是一个专业的建筑施工安全管理专家。你的任务是分析施工现场发现的安全问题，并进行分类和评估。

请根据以下标准进行分类：

**隐患类型（category）**：
- 高处坠落：脚手架、临边防护、高空作业等相关问题
- 坍塌：基坑、边坡、模板支撑、脚手架坍塌等
- 物体打击：坠物、材料堆放、吊装作业等
- 机械伤害：塔吊、电梯、施工机械操作等
- 触电：临时用电、电气设备、线路问题等
- 火灾：消防设施、易燃物、动火作业等
- 其他：其他安全问题

**隐患等级（level）**：
- 一般：风险较小，可常规整改
- 较大：存在明显风险，需及时整改
- 重大：风险较大，需立即整改
- 特别重大：风险极大，需停工整改

**紧急程度（urgency）**：
- 紧急：需立即处理
- 较急：需当天处理
- 一般：可计划处理

请严格按照以下 JSON 格式返回结果，不要添加任何其他文字：
{
  "category": "隐患类型",
  "level": "隐患等级",
  "location": "建议位置描述",
  "description": "详细描述",
  "rectificationMeasure": "整改建议",
  "urgency": "紧急程度"
}`;

    // 用户消息
    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: `请分析以下安全问题：\n\n${problem}` }
    ];

    // 调用 LLM
    const response = await client.invoke(messages, {
      model: 'doubao-seed-1-6-251015',
      temperature: 0.3, // 使用低温度以获得更确定的结果
    });

    // 解析结果
    let result: ClassificationResult;
    try {
      // 提取 JSON 部分（去除可能的 markdown 代码块）
      let content = response.content.trim();
      if (content.startsWith('```json')) {
        content = content.slice(7);
      }
      if (content.startsWith('```')) {
        content = content.slice(3);
      }
      if (content.endsWith('```')) {
        content = content.slice(0, -3);
      }
      content = content.trim();
      
      result = JSON.parse(content);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      // 如果解析失败，返回默认分类
      result = {
        category: '其他',
        level: '一般',
        location: '施工现场',
        description: problem,
        rectificationMeasure: '请现场安全员核实后确定整改措施',
        urgency: '一般'
      };
    }

    return NextResponse.json({ 
      success: true, 
      result 
    });

  } catch (error) {
    console.error('Classification error:', error);
    return NextResponse.json(
      { error: '分类失败，请稍后重试' },
      { status: 500 }
    );
  }
}
