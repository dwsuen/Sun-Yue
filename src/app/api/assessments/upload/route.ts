import { NextRequest, NextResponse } from 'next/server';
import { S3Storage } from 'coze-coding-dev-sdk';

const storage = new S3Storage({
  endpointUrl: process.env.COZE_BUCKET_ENDPOINT_URL,
  accessKey: '',
  secretKey: '',
  bucketName: process.env.COZE_BUCKET_NAME,
  region: 'cn-beijing',
});

// POST: 上传考核单附件
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: '未找到文件' }, { status: 400 });
    }

    // 将文件转换为 Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 上传文件
    const fileKey = await storage.uploadFile({
      fileContent: buffer,
      fileName: `assessments/${Date.now()}_${file.name}`,
      contentType: file.type,
    });

    // 生成访问URL
    const fileUrl = await storage.generatePresignedUrl({
      key: fileKey,
      expireTime: 86400 * 30, // 30天有效期
    });

    return NextResponse.json({ 
      fileKey,
      fileUrl 
    });
  } catch (error) {
    console.error('Error uploading assessment file:', error);
    return NextResponse.json({ error: '上传失败' }, { status: 500 });
  }
}
