import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取HSE考核列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const result = searchParams.get('result');
    
    let query = client
      .from('hse_assessments')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (result) {
      query = query.eq('result', result);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const assessments = data?.map(item => ({
      id: item.id,
      assessmentNo: item.assessment_no,
      assessmentType: item.assessment_type,
      targetType: item.target_type,
      targetName: item.target_name,
      assessmentDate: item.assessment_date,
      assessmentContent: item.assessment_content,
      score: item.score,
      result: item.result,
      assessor: item.assessor,
      issues: item.issues,
      rectificationRequire: item.rectification_require,
      rectificationDeadline: item.rectification_deadline,
      rectificationStatus: item.rectification_status,
      remark: item.remark,
    })) || [];
    
    return NextResponse.json({ data: assessments });
  } catch (error) {
    console.error('Error fetching assessments:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增HSE考核
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    // 生成考核编号
    const assessmentNo = `HSE-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Date.now()).slice(-6)}`;
    
    const { data, error } = await client
      .from('hse_assessments')
      .insert({
        assessment_no: assessmentNo,
        assessment_type: body.assessmentType,
        target_type: body.targetType,
        target_name: body.targetName,
        assessment_date: body.assessmentDate,
        assessment_content: body.assessmentContent,
        score: body.score || 0,
        result: body.result || '合格',
        assessor: body.assessor,
        issues: body.issues,
        rectification_require: body.rectificationRequire,
        rectification_deadline: body.rectificationDeadline,
        rectification_status: body.rectificationStatus,
        remark: body.remark,
      })
      .select()
      .single();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ 
      data: {
        id: data.id,
        assessmentNo: data.assessment_no,
        assessmentType: data.assessment_type,
        targetType: data.target_type,
        targetName: data.target_name,
        assessmentDate: data.assessment_date,
        assessmentContent: data.assessment_content,
        score: data.score,
        result: data.result,
        assessor: data.assessor,
        issues: data.issues,
        rectificationRequire: data.rectification_require,
        rectificationDeadline: data.rectification_deadline,
        rectificationStatus: data.rectification_status,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error creating assessment:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新HSE考核
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('hse_assessments')
      .update({
        assessment_type: body.assessmentType,
        target_type: body.targetType,
        target_name: body.targetName,
        assessment_date: body.assessmentDate,
        assessment_content: body.assessmentContent,
        score: body.score,
        result: body.result,
        assessor: body.assessor,
        issues: body.issues,
        rectification_require: body.rectificationRequire,
        rectification_deadline: body.rectificationDeadline,
        rectification_status: body.rectificationStatus,
        remark: body.remark,
        updated_at: new Date().toISOString(),
      })
      .eq('id', body.id)
      .select()
      .single();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ 
      data: {
        id: data.id,
        assessmentNo: data.assessment_no,
        assessmentType: data.assessment_type,
        targetType: data.target_type,
        targetName: data.target_name,
        assessmentDate: data.assessment_date,
        assessmentContent: data.assessment_content,
        score: data.score,
        result: data.result,
        assessor: data.assessor,
        issues: data.issues,
        rectificationRequire: data.rectification_require,
        rectificationDeadline: data.rectification_deadline,
        rectificationStatus: data.rectification_status,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error updating assessment:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除HSE考核
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('hse_assessments')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting assessment:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
