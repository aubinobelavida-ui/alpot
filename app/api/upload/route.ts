import { NextResponse } from 'next/server';
import path from 'node:path';
import fs from 'node:fs';
import {
  getCloudinaryConfig,
  getMediaStorageStatus,
  uploadBufferToCloudinary,
} from '@/lib/cloudinary';

export const dynamic = 'force-dynamic';

const MAX_INLINE_BASE64_BYTES = 400 * 1024;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();

    // Check for single 'file' or multiple 'files' / repeated 'file' entries
    const singleFile = formData.get('file') as File | null;
    const allFiles = formData.getAll('files') as File[];
    const repeatedFiles = formData.getAll('file') as File[];
    const requestedFolder = (formData.get('folder') as string | null) || undefined;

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

    const cloudinaryCfg = getCloudinaryConfig();
    const isVercel = Boolean(process.env.VERCEL);
    const processedUrls: string[] = [];
    let isFileSystemWritable = false;
    let provider: 'cloudinary' | 'local-fs' | 'inline-base64' = 'local-fs';
    let warning: string | null = null;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');

    if (!cloudinaryCfg && !isVercel) {
      try {
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }
        const testFile = path.join(uploadDir, `.test_${Date.now()}`);
        fs.writeFileSync(testFile, 'ok');
        fs.unlinkSync(testFile);
        isFileSystemWritable = true;
      } catch {
        isFileSystemWritable = false;
      }
    }

    for (const file of fileList) {
      const buffer = Buffer.from(await file.arrayBuffer());

      // 1. Prefer Cloudinary whenever configured (persistent across Vercel, VPS, and local)
      if (cloudinaryCfg) {
        const uploaded = await uploadBufferToCloudinary(
          buffer,
          file.name || 'image.png',
          file.type || 'image/png',
          requestedFolder
        );
        processedUrls.push(uploaded.url);
        provider = 'cloudinary';
        continue;
      }

      // 2. Local development filesystem (when not on Vercel and writable)
      if (!isVercel && isFileSystemWritable) {
        const ext = path.extname(file.name) || '.png';
        const cleanBase = path.basename(file.name, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
        const filename = `${cleanBase}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}${ext}`;
        const filePath = path.join(uploadDir, filename);

        fs.writeFileSync(filePath, buffer);
        processedUrls.push(`/uploads/${filename}`);
        provider = 'local-fs';
        continue;
      }

      // 3. Read-only serverless without Cloudinary: guard against bloated Base64 JSON payloads
      if (buffer.length > MAX_INLINE_BASE64_BYTES) {
        return NextResponse.json(
          {
            error:
              'Image trop volumineuse sans Cloudinary configuré. Ajoutez CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY et CLOUDINARY_API_SECRET sur Vercel (ou compressez l’image sous 400 Ko).',
            requiresCloudinary: true,
          },
          { status: 413 }
        );
      }

      const mime = file.type || 'image/png';
      const base64Url = `data:${mime};base64,${buffer.toString('base64')}`;
      processedUrls.push(base64Url);
      provider = 'inline-base64';
      warning =
        'Stockage temporaire sans Cloudinary : configurez Cloudinary pour la persistance des médias.';
    }

    return NextResponse.json({
      success: true,
      url: processedUrls[0],
      urls: processedUrls,
      count: processedUrls.length,
      provider,
      warning,
      storage: getMediaStorageStatus(),
    });
  } catch (error: any) {
    console.error('Upload handler error:', error);
    return NextResponse.json({ error: error.message || 'Échec de l’importation' }, { status: 500 });
  }
}
