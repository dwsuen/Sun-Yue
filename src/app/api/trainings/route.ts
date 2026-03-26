import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取安全培训列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name');
    const trainingType = searchParams.get('trainingType');
    
    let query = client
      .from('safety_trainings')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (name) {
      query = query.ilike('name', `%${name}%`);
    }
    if (trainingType) {
      query = query.eq('training_type', trainingType);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    const trainings = data?.map(item => ({
      id: item.id,
      name: item.name,
      gender: item.gender,
      unit: item.unit,
      position: item.position,
      phone: item.phone,
      trainingType: item.training_type,
      trainingDate: item.training_date,
      trainingContent: item.training_content,
      duration: item.duration,
      trainer: item.trainer,
      location: item.location,
      remark: item.remark,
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
        name: body.name,
        gender: body.gender,
        unit: body.unit,
        position: body.position,
        phone: body.phone,
        training_type: body.trainingType,
        training_date: body.trainingDate,
        training_content: body.trainingContent,
        duration: body.duration || 0,
        trainer: body.trainer,
        location: body.location,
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
        name: data.name,
        gender: data.gender,
        unit: data.unit,
        position: data.position,
        phone: data.phone,
        trainingType: data.training_type,
        trainingDate: data.training_date,
        trainingContent: data.training_content,
        duration: data.duration,
        trainer: data.trainer,
        location: data.location,
        remark: data.remark,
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
        name: body.name,
        gender: body.gender,
        unit: body.unit,
        position: body.position,
        phone: body.phone,
        training_type: body.trainingType,
        training_date: body.trainingDate,
        training_content: body.trainingContent,
        duration: body.duration,
        trainer: body.trainer,
        location: body.location,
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
        name: data.name,
        gender: data.gender,
        unit: data.unit,
        position: data.position,
        phone: data.phone,
        trainingType: data.training_type,
        trainingDate: data.training_date,
        trainingContent: data.training_content,
        duration: data.duration,
        trainer: data.trainer,
        location: data.location,
        remark: data.remark,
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
