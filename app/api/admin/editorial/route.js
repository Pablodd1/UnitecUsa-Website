import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import blogsInitial from '../../../../static_data/blogs_es.json';
import seoInitial from '../../../../static_data/seo_overrides.json';

const GITHUB_REPO = process.env.EDITORIAL_GITHUB_REPO || 'Pablodd1/UnitecUsa-Website';
const GITHUB_BRANCH = process.env.EDITORIAL_GITHUB_BRANCH || 'master';

function verifyPin(req) {
  const configuredPin = process.env.EDITORIAL_ADMIN_PIN || 'unitec-editorial-2026';
  const provided = req.headers.get('x-editorial-pin') || '';
  return provided === configuredPin;
}

async function commitToGitHub(filePath, contentObj, commitMessage) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return { committed: false, reason: 'GITHUB_TOKEN not configured' };

  const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${filePath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  let sha;
  const getRes = await fetch(`${apiUrl}?ref=${GITHUB_BRANCH}`, { headers });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  }

  const encoded = Buffer.from(JSON.stringify(contentObj, null, 2) + '\n', 'utf8').toString('base64');
  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: encoded,
      branch: GITHUB_BRANCH,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    return { committed: false, reason: errText };
  }
  return { committed: true };
}

export async function GET(req) {
  if (!verifyPin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json({
    brand: 'UNITEC USA Design',
    repo: GITHUB_REPO,
    githubConnected: Boolean(process.env.GITHUB_TOKEN),
    blogs: blogsInitial,
    seoOverrides: seoInitial,
  });
}

export async function POST(req) {
  if (!verifyPin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { type, data } = await req.json();
    const isBlogs = type === 'blogs';
    const relPath = isBlogs ? 'static_data/blogs_es.json' : 'static_data/seo_overrides.json';

    if (isBlogs && !Array.isArray(data)) {
      return NextResponse.json({ error: 'Invalid blogs payload' }, { status: 400 });
    }
    if (!isBlogs && (!data || typeof data !== 'object')) {
      return NextResponse.json({ error: 'Invalid seoOverrides payload' }, { status: 400 });
    }

    if (process.env.GITHUB_TOKEN) {
      const gh = await commitToGitHub(
        relPath,
        data,
        `chore(editorial): update ${relPath} via UNITEC Editorial Panel`
      );
      if (gh.committed) {
        return NextResponse.json({
          success: true,
          mode: 'github',
          message: 'Publicado en GitHub. Vercel desplegará los cambios en ~60 segundos.',
        });
      }
      return NextResponse.json({ error: `GitHub error: ${gh.reason}` }, { status: 500 });
    }

    // Local development fallback (filesystem is read-only on Vercel serverless)
    if (!process.env.VERCEL) {
      const fullPath = path.join(process.cwd(), relPath);
      fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
      return NextResponse.json({
        success: true,
        mode: 'local',
        message: 'Guardado localmente en el proyecto.',
      });
    }

    return NextResponse.json({
      success: true,
      mode: 'export-only',
      message:
        'Panel en modo vista previa: agrega GITHUB_TOKEN en Vercel para publicar con un clic, o descarga el archivo JSON generado.',
    });
  } catch (err) {
    return NextResponse.json({ error: 'Error saving editorial data' }, { status: 500 });
  }
}
