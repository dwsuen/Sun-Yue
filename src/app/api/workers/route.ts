import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取特种作业人员列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    
    let query = client
      .from('special_workers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (projectId) {
      query = query.eq('project_id', projectId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const workers = data?.map(item => ({
      id: item.id,
      projectName: item.project_name,
      name: item.name,
      gender: item.gender,
      idCard: item.id_card,
      phone: item.phone,
      workType: item.work_type,
      certificateNo: item.certificate_no,
      certificateIssueDate: item.certificate_issue_date,
      certificateExpiryDate: item.certificate_expiry_date,
      certificateStatus: item.certificate_status,
      workUnit: item.work_unit,
      workYears: item.work_years,
      photo: item.photo,
      certificateImage: item.certificate_image,
      remark: item.remark,
    })) || [];
    
    return NextResponse.json({ data: workers });
  } catch (error) {
    console.error('Error fetching workers:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增特种作业人员
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('special_workers')
      .insert({
        project_name: body.projectName,
        name: body.name,
        gender: body.gender,
        id_card: body.idCard,
        phone: body.phone,
        work_type: body.workType,
        certificate_no: body.certificateNo,
        certificate_issue_date: body.certificateIssueDate,
        certificate_expiry_date: body.certificateExpiryDate,
        certificate_status: body.certificateStatus || '有效',
        work_unit: body.workUnit,
        work_years: body.workYears || 0,
        photo: body.photo,
        certificate_image: body.certificateImage,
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
        projectName: data.project_name,
        name: data.name,
        gender: data.gender,
        idCard: data.id_card,
        phone: data.phone,
        workType: data.work_type,
        certificateNo: data.certificate_no,
        certificateIssueDate: data.certificate_issue_date,
        certificateExpiryDate: data.certificate_expiry_date,
        certificateStatus: data.certificate_status,
        workUnit: data.work_unit,
        workYears: data.work_years,
        photo: data.photo,
        certificateImage: data.certificate_image,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error creating worker:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新特种作业人员
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('special_workers')
      .update({
        project_name: body.projectName,
        name: body.name,
        gender: body.gender,
        id_card: body.idCard,
        phone: body.phone,
        work_type: body.workType,
        certificate_no: body.certificateNo,
        certificate_issue_date: body.certificateIssueDate,
        certificate_expiry_date: body.certificateExpiryDate,
        certificate_status: body.certificateStatus,
        work_unit: body.workUnit,
        work_years: body.workYears,
        photo: body.photo,
        certificate_image: body.certificateImage,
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
        projectName: data.project_name,
        name: data.name,
        gender: data.gender,
        idCard: data.id_card,
        phone: data.phone,
        workType: data.work_type,
        certificateNo: data.certificate_no,
        certificateIssueDate: data.certificate_issue_date,
        certificateExpiryDate: data.certificate_expiry_date,
        certificateStatus: data.certificate_status,
        workUnit: data.work_unit,
        workYears: data.work_years,
        photo: data.photo,
        certificateImage: data.certificate_image,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error updating worker:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除特种作业人员
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('special_workers')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting worker:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
