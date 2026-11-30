import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    
    // Check for single 'file' or multiple 'files' / repeated 'file' entries
    const singleFile = formData.get('file') as File | null;
    const allFiles = formData.getAll('files') as File[];
    const repeatedFiles = formData.getAll('file') as File[];

    let fileList: File[] = [];
    if (allFiles.length > 0 && allFiles[0] instanceof File) {
      fileList = allFiles;
    } else if (repeatedFiles.length > 0 && repeatedFiles[0] instanceof File) {
      fileList = repeatedFiles;
    } else if (singleFile instanceof File) {
      fileList = [singleFile];
    }

    if (fileList.length === 0) {
      return NextResponse.json({ error: 'Aucun fichier fourni' }, { status: 400 });
    }

    const processedUrls: string[] = [];
    let isFileSystemWritable = false;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    // Test filesystem writeability
    try {
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      const testFile = path.join(uploadDir, `.test_${Date.now()}`);
      fs.writeFileSync(testFile, 'ok');
      fs.unlinkSync(testFile);
      isFileSystemWritable = true;
    } catch {
      // Serverless (Vercel / Lambda) read-only filesystem
      isFileSystemWritable = false;
    }

    for (const file of fileList) {
      const buffer = Buffer.from(await file.arrayBuffer());

      if (isFileSystemWritable) {
        try {
          const ext = path.extname(file.name) || '.png';
          const cleanBase = path.basename(file.name, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
          const filename = `${cleanBase}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}${ext}`;
          const filePath = path.join(uploadDir, filename);

          fs.writeFileSync(filePath, buffer);
          processedUrls.push(`/uploads/${filename}`);
        } catch {
          // Fall back to base64 data URL
          const mime = file.type || 'image/png';
          const base64Url = `data:${mime};base64,${buffer.toString('base64')}`;
          processedUrls.push(base64Url);
        }
      } else {
        // Direct Base64 data URL on Vercel: 100% resilient, no disk write needed
        const mime = file.type || 'image/png';
        const base64Url = `data:${mime};base64,${buffer.toString('base64')}`;
        processedUrls.push(base64Url);
      }
    }

    return NextResponse.json({
      success: true,
      url: processedUrls[0],
      urls: processedUrls,
      count: processedUrls.length
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    return NextResponse.json({ error: error.message || 'Échec de l’importation' }, { status: 500 });
  }
}
