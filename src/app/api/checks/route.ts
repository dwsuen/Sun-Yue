import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';
import { S3Storage } from 'coze-coding-dev-sdk';

const storage = new S3Storage({
  endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
  accessKey: '',
  secretKey: '',
  bucketName: process.env.COZE_BUCKET_NAME,
  region: 'cn-beijing',
});

// 生成附件URL
async function generateAttachmentUrl(key: string): Promise<string> {
  try {
    return await storage.generatePresignedUrl({
      key,
      expireTime: 86400 * 30, // 30天有效期
    });
  } catch (error) {
    console.error('Error generating attachment URL:', error);
    return '';
  }
}

// GET: 获取安全检查列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    
    let query = client
      .from('safety_checks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (projectId) {
      query = query.eq('project_id', projectId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const checks = await Promise.all((data || []).map(async item => {
      let attachmentUrl = '';
      if (item.attachment_key) {
        attachmentUrl = await generateAttachmentUrl(item.attachment_key);
      }
      return {
        id: item.id,
        projectName: item.project_name,
        checkType: item.check_type,
        checkDate: item.check_date,
        checker: item.checker,
        checkContent: item.check_content,
        result: item.result,
        issues: item.issues,
        rectificationRequire: item.rectification_require,
        checkedPerson: item.checked_person,
        checkedUnit: item.checked_unit,
        attachmentKey: item.attachment_key,
        attachmentUrl,
      };
    }));
    
    return NextResponse.json({ data: checks });
  } catch (error) {
    console.error('Error fetching checks:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增安全检查
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_checks')
      .insert({
        project_name: body.projectName,
        check_type: body.checkType,
        check_date: body.checkDate,
        checker: body.checker,
        check_content: body.checkContent,
        result: body.result || '合格',
        issues: body.issues,
        rectification_require: body.rectificationRequire,
        checked_person: body.checkedPerson,
        checked_unit: body.checkedUnit,
        attachment_key: body.attachmentKey,
      })
      .select()
      .single();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    // 生成附件URL
    let attachmentUrl = '';
    if (data.attachment_key) {
      attachmentUrl = await generateAttachmentUrl(data.attachment_key);
    }
    
    return NextResponse.json({ 
      data: {
        id: data.id,
        projectName: data.project_name,
        checkType: data.check_type,
        checkDate: data.check_date,
        checker: data.checker,
        checkContent: data.check_content,
        result: data.result,
        issues: data.issues,
        rectificationRequire: data.rectification_require,
        checkedPerson: data.checked_person,
        checkedUnit: data.checked_unit,
        attachmentKey: data.attachment_key,
        attachmentUrl,
      }
    });
  } catch (error) {
    console.error('Error creating check:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新安全检查
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_checks')
      .update({
        project_name: body.projectName,
        check_type: body.checkType,
        check_date: body.checkDate,
        checker: body.checker,
        check_content: body.checkContent,
        result: body.result,
        issues: body.issues,
        rectification_require: body.rectificationRequire,
        checked_person: body.checkedPerson,
        checked_unit: body.checkedUnit,
        attachment_key: body.attachmentKey,
        updated_at: new Date().toISOString(),
      })
      .eq('id', body.id)
      .select()
      .single();
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    // 生成附件URL
    let attachmentUrl = '';
    if (data.attachment_key) {
      attachmentUrl = await generateAttachmentUrl(data.attachment_key);
    }
    
    return NextResponse.json({ 
      data: {
        id: data.id,
        projectName: data.project_name,
        checkType: data.check_type,
        checkDate: data.check_date,
        checker: data.checker,
        checkContent: data.check_content,
        result: data.result,
        issues: data.issues,
        rectificationRequire: data.rectification_require,
        checkedPerson: data.checked_person,
        checkedUnit: data.checked_unit,
        attachmentKey: data.attachment_key,
        attachmentUrl,
      }
    });
  } catch (error) {
    console.error('Error updating check:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除安全检查
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('safety_checks')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting check:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
