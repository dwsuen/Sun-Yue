import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取作业许可列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    
    let query = client
      .from('work_permits')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (status) {
      query = query.eq('status', status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const permits = data?.map(item => ({
      id: item.id,
      permitNo: item.permit_no,
      permitType: item.permit_type,
      workLocation: item.work_location,
      workContent: item.work_content,
      workUnit: item.work_unit,
      workLeader: item.work_leader,
      workers: item.workers,
      startDate: item.start_date,
      endDate: item.end_date,
      safetyMeasures: item.safety_measures,
      hazards: item.hazards,
      emergencyPlan: item.emergency_plan,
      status: item.status,
      applicant: item.applicant,
      applyDate: item.apply_date,
      approver: item.approver,
      approveDate: item.approve_date,
      remark: item.remark,
    })) || [];
    
    return NextResponse.json({ data: permits });
  } catch (error) {
    console.error('Error fetching permits:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增作业许可
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    // 生成许可证编号
    const permitNo = `WP-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${String(Date.now()).slice(-6)}`;
    
    const { data, error } = await client
      .from('work_permits')
      .insert({
        permit_no: permitNo,
        permit_type: body.permitType,
        work_location: body.workLocation,
        work_content: body.workContent,
        work_unit: body.workUnit,
        work_leader: body.workLeader,
        workers: body.workers,
        start_date: body.startDate,
        end_date: body.endDate,
        safety_measures: body.safetyMeasures,
        hazards: body.hazards,
        emergency_plan: body.emergencyPlan,
        status: body.status || '待审批',
        applicant: body.applicant,
        apply_date: body.applyDate,
        approver: body.approver,
        approve_date: body.approveDate,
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
        permitNo: data.permit_no,
        permitType: data.permit_type,
        workLocation: data.work_location,
        workContent: data.work_content,
        workUnit: data.work_unit,
        workLeader: data.work_leader,
        workers: data.workers,
        startDate: data.start_date,
        endDate: data.end_date,
        safetyMeasures: data.safety_measures,
        hazards: data.hazards,
        emergencyPlan: data.emergency_plan,
        status: data.status,
        applicant: data.applicant,
        applyDate: data.apply_date,
        approver: data.approver,
        approveDate: data.approve_date,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error creating permit:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新作业许可
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('work_permits')
      .update({
        permit_type: body.permitType,
        work_location: body.workLocation,
        work_content: body.workContent,
        work_unit: body.workUnit,
        work_leader: body.workLeader,
        workers: body.workers,
        start_date: body.startDate,
        end_date: body.endDate,
        safety_measures: body.safetyMeasures,
        hazards: body.hazards,
        emergency_plan: body.emergencyPlan,
        status: body.status,
        applicant: body.applicant,
        apply_date: body.applyDate,
        approver: body.approver,
        approve_date: body.approveDate,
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
        permitNo: data.permit_no,
        permitType: data.permit_type,
        workLocation: data.work_location,
        workContent: data.work_content,
        workUnit: data.work_unit,
        workLeader: data.work_leader,
        workers: data.workers,
        startDate: data.start_date,
        endDate: data.end_date,
        safetyMeasures: data.safety_measures,
        hazards: data.hazards,
        emergencyPlan: data.emergency_plan,
        status: data.status,
        applicant: data.applicant,
        applyDate: data.apply_date,
        approver: data.approver,
        approveDate: data.approve_date,
        remark: data.remark,
      }
    });
  } catch (error) {
    console.error('Error updating permit:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除作业许可
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('work_permits')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting permit:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
