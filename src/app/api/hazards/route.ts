import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET: 获取安全隐患列表
export async function GET(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    
    let query = client
      .from('safety_hazards')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (projectId) {
      query = query.eq('project_id', projectId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    // 转换字段名（snake_case -> camelCase）
    const hazards = data?.map(item => ({
      id: item.id,
      projectName: item.project_name,
      category: item.category,
      level: item.level,
      description: item.description,
      location: item.location,
      discoverDate: item.discover_date,
      discoverer: item.discoverer,
      status: item.status,
      rectificationMeasure: item.rectification_measure,
      rectificationDeadline: item.rectification_deadline,
      rectificationPerson: item.rectification_person,
      rectificationUnit: item.rectification_unit,
      completeDate: item.complete_date,
      images: item.images,
    })) || [];
    
    return NextResponse.json({ data: hazards });
  } catch (error) {
    console.error('Error fetching hazards:', error);
    return NextResponse.json({ error: '获取数据失败' }, { status: 500 });
  }
}

// POST: 新增安全隐患
export async function POST(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_hazards')
      .insert({
        project_name: body.projectName,
        category: body.category,
        level: body.level,
        description: body.description,
        location: body.location,
        discover_date: body.discoverDate,
        discoverer: body.discoverer,
        status: body.status || '待整改',
        rectification_measure: body.rectificationMeasure,
        rectification_deadline: body.rectificationDeadline,
        rectification_person: body.rectificationPerson,
        rectification_unit: body.rectificationUnit,
        complete_date: body.completeDate,
        images: body.images,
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
        category: data.category,
        level: data.level,
        description: data.description,
        location: data.location,
        discoverDate: data.discover_date,
        discoverer: data.discoverer,
        status: data.status,
        rectificationMeasure: data.rectification_measure,
        rectificationDeadline: data.rectification_deadline,
        rectificationPerson: data.rectification_person,
        rectificationUnit: data.rectification_unit,
        completeDate: data.complete_date,
        images: data.images,
      }
    });
  } catch (error) {
    console.error('Error creating hazard:', error);
    return NextResponse.json({ error: '创建失败' }, { status: 500 });
  }
}

// PUT: 更新安全隐患
export async function PUT(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const body = await request.json();
    
    const { data, error } = await client
      .from('safety_hazards')
      .update({
        project_name: body.projectName,
        category: body.category,
        level: body.level,
        description: body.description,
        location: body.location,
        discover_date: body.discoverDate,
        discoverer: body.discoverer,
        status: body.status,
        rectification_measure: body.rectificationMeasure,
        rectification_deadline: body.rectificationDeadline,
        rectification_person: body.rectificationPerson,
        rectification_unit: body.rectificationUnit,
        complete_date: body.completeDate,
        images: body.images,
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
        category: data.category,
        level: data.level,
        description: data.description,
        location: data.location,
        discoverDate: data.discover_date,
        discoverer: data.discoverer,
        status: data.status,
        rectificationMeasure: data.rectification_measure,
        rectificationDeadline: data.rectification_deadline,
        rectificationPerson: data.rectification_person,
        rectificationUnit: data.rectification_unit,
        completeDate: data.complete_date,
        images: data.images,
      }
    });
  } catch (error) {
    console.error('Error updating hazard:', error);
    return NextResponse.json({ error: '更新失败' }, { status: 500 });
  }
}

// DELETE: 删除安全隐患
export async function DELETE(request: NextRequest) {
  try {
    const client = getSupabaseClient();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json({ error: '缺少ID参数' }, { status: 400 });
    }
    
    const { error } = await client
      .from('safety_hazards')
      .delete()
      .eq('id', id);
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting hazard:', error);
    return NextResponse.json({ error: '删除失败' }, { status: 500 });
  }
}
