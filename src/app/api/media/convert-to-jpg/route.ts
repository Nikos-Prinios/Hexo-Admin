import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import sharp from 'sharp';

export async function POST(request: Request) {
  try {
    const { fileName, hexoRoot } = await request.json();

    if (!fileName || !hexoRoot) {
      return NextResponse.json({ error: 'File name and Hexo root are required.' }, { status: 400 });
    }

    const sourceDir = path.join(hexoRoot, 'source', 'images');
    const sourceFilePath = path.join(sourceDir, fileName);

    // Check if file exists
    try {
      await fs.access(sourceFilePath);
    } catch (error) {
      return NextResponse.json({ error: 'Source file not found.' }, { status: 404 });
    }

    const parsedPath = path.parse(fileName);
    const newFileName = `${parsedPath.name}.jpg`;
    const newFilePath = path.join(sourceDir, newFileName);

    const imageBuffer = await fs.readFile(sourceFilePath);

    // Convert to JPG
    const convertedBuffer = await sharp(imageBuffer)
      .jpeg({ quality: 80 }) // Adjust quality as needed
      .toBuffer();

    await fs.writeFile(newFilePath, convertedBuffer);

    // Generate the new Markdown command
    const markdownCommand = `![](/images/${newFileName})`;

    // Optionally, delete the original file after conversion
    // await fs.unlink(sourceFilePath); 

    return NextResponse.json({
      message: 'File converted to JPG successfully',
      newFileName: newFileName,
      newFilePath: newFilePath,
      markdownCommand: markdownCommand,
    });
  } catch (error) {
    console.error('Error converting file to JPG:', error);
    return NextResponse.json({ error: 'Failed to convert file to JPG.' }, { status: 500 });
  }
}
