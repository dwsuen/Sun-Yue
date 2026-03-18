import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取安全培训列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    
    let query = client
      .from('safety_trainings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (projectId) {
      query = query.eq('project_id', projectId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const trainings = data?.map(item => ({
      id: item.id,
      projectName: item.project_name,
      trainingType: item.training_type,
      trainingDate: item.training_date,
      trainer: item.trainer,
      trainingContent: item.training_content,
      participants: item.participants,
      duration: item.duration,
      location: item.location,
    })) || [];
    
    return NextResponse.json({ data: trainings });
  } catch (error) {
    console.error('Error fetching trainings:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增安全培训
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_trainings')
      .insert({
        project_name: body.projectName,
        training_type: body.trainingType,
        training_date: body.trainingDate,
        trainer: body.trainer,
        training_content: body.trainingContent,
        participants: body.participants || 0,
        duration: body.duration || 0,
        location: body.location,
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
        trainingType: data.training_type,
        trainingDate: data.training_date,
        trainer: data.trainer,
        trainingContent: data.training_content,
        participants: data.participants,
        duration: data.duration,
        location: data.location,
      }
    });
  } catch (error) {
    console.error('Error creating training:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新安全培训
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_trainings')
      .update({
        project_name: body.projectName,
        training_type: body.trainingType,
        training_date: body.trainingDate,
        trainer: body.trainer,
        training_content: body.trainingContent,
        participants: body.participants,
        duration: body.duration,
        location: body.location,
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
        trainingType: data.training_type,
        trainingDate: data.training_date,
        trainer: data.trainer,
        trainingContent: data.training_content,
        participants: data.participants,
        duration: data.duration,
        location: data.location,
      }
    });
  } catch (error) {
    console.error('Error updating training:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除安全培训
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('safety_trainings')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting training:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
