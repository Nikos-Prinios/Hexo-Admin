import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const hexoRoot = formData.get('hexoRoot') as string; // Get hexoRoot from form data

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded.' }, { status: 400 });
    }

    if (!hexoRoot) {
      return NextResponse.json({ error: 'Hexo root not provided.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const targetDir = path.join(hexoRoot, 'source', 'images');
    const filePath = path.join(targetDir, file.name);

    // Create directory if it doesn't exist
    await fs.mkdir(targetDir, { recursive: true });

    let processedBuffer = buffer;
    if (file.type.startsWith('image/')) {
      const image = sharp(buffer);
      const metadata = await image.metadata();

      if (metadata.width && metadata.width > 900) {
        processedBuffer = await image.resize({ width: 900, withoutEnlargement: true }).toBuffer();
      } else {
        processedBuffer = buffer; // No resizing needed, use original buffer
      }
    }

    // Write the file
    await fs.writeFile(filePath, processedBuffer);

    // Generate the Markdown command. Assuming /source/_posts/_img maps to /img/ in Hexo
    const markdownCommand = `![](/images/${file.name})`;

    return NextResponse.json({
      message: 'File uploaded successfully',
      fileName: file.name,
      filePath: filePath,
      markdownCommand: markdownCommand,
    });
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Failed to upload file.' }, { status: 500 });
  }
}
