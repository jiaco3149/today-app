import { NextRequest, NextResponse } from 'next/server';

const OWNER = 'jiaco3149';
const REPO = 'obsidian-vault';
const PATH = 'Daily/Today.md';
const TOKEN = process.env.GITHUB_TOKEN!;

function parseMd(text: string) {
  const sections: Record<string, string> = {};
  const headers = ['Priority', 'Follow-up', 'BizDev', 'Professional (Running)', 'Personal (Running)', 'Notes'];
  for (const h of headers) {
    const pattern = new RegExp(`## ${h.replace(/[()]/g, '\\$&')}\n(.*?)(?=\n## |\\Z)`, 's');
    const m = text.match(pattern);
    sections[h] = m ? m[1].trim() : '';
  }
  return sections;
}

function buildMd(data: Record<string, string>) {
  const lines = ['# Today\n'];
  for (const h of ['Priority', 'Follow-up', 'BizDev', 'Professional (Running)', 'Personal (Running)', 'Notes']) {
    lines.push(`## ${h}\n${(data[h] || '').trim()}\n`);
  }
  return lines.join('\n');
}

export async function GET() {
  try {
    const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github.v3+json' },
    });
    if (!res.ok) {
      if (res.status === 404) return NextResponse.json(parseMd(''));
      return NextResponse.json({ error: 'GitHub error' }, { status: 500 });
    }
    const json = await res.json();
    const content = Buffer.from(json.content, 'base64').toString('utf-8');
    return NextResponse.json(parseMd(content));
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const md = buildMd(data);

    // Get current file sha
    const getRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github.v3+json' },
    });

    let sha: string | undefined;
    if (getRes.ok) {
      const json = await getRes.json();
      sha = json.sha;
    }

    const commitRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      method: 'PUT',
      headers: { Authorization: `token ${TOKEN}`, Accept: 'application/vnd.github.v3+json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Update Today.md - ${new Date().toISOString()}`,
        content: Buffer.from(md).toString('base64'),
        sha,
      }),
    });

    if (!commitRes.ok) {
      const err = await commitRes.text();
      return NextResponse.json({ error: err }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
