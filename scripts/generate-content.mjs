import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const dataPath = path.join(rootDir, 'data', 'docs.json');
const contentDocsDir = path.join(rootDir, 'content', 'docs');
const searchIndexPath = path.join(rootDir, 'public', 'search-index.json');
const pairSlugsPath = path.join(rootDir, 'lib', 'pair-slugs.json');

function sanitizeDashes(text) {
  return String(text ?? '')
    .replace(/\u2014/g, ' - ')
    .replace(/\u2013/g, ' - ');
}

function escapeMdxProse(text) {
  return sanitizeDashes(text)
    .replace(/\\/g, '\\\\')
    .replace(/\{/g, '\\{')
    .replace(/\}/g, '\\}')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function inlineCodeFence(code) {
  let maxTicks = 0;
  for (const m of code.matchAll(/`+/g)) {
    if (m[0].length > maxTicks) maxTicks = m[0].length;
  }
  const fence = '`'.repeat(maxTicks + 1);
  const pad = code.startsWith('`') || code.endsWith('`') ? ' ' : '';
  return `${fence}${pad}${code}${pad}${fence}`;
}

function blockCodeFence(code, language) {
  let maxTicks = 2;
  for (const m of String(code ?? '').matchAll(/`{3,}/g)) {
    if (m[0].length > maxTicks) maxTicks = m[0].length;
  }
  const fence = '`'.repeat(maxTicks + 1);
  const rawLang = String(language ?? '').trim().toLowerCase();
  const lang = rawLang === 'plain text' || !rawLang ? 'text' : rawLang;
  return `${fence}${lang}\n${sanitizeDashes(code ?? '')}\n${fence}`;
}

function renderRichText(segments, { plain = false, inTable = false } = {}) {
  if (!Array.isArray(segments) || segments.length === 0) return '';
  let out = '';

  for (const seg of segments) {
    const raw = sanitizeDashes(seg?.text ?? '');
    if (!raw) continue;

    if (plain) {
      out += raw;
      continue;
    }

    const markList = Array.isArray(seg?.marks) ? seg.marks : [];
    const seen = new Set();
    let isBold = false;
    let isItalic = false;
    let isCode = false;
    let href = null;

    for (const m of markList) {
      const kind = Array.isArray(m) ? m[0] : m;
      if (!kind) continue;
      if (kind === 'b' && !seen.has('b')) {
        isBold = true;
        seen.add('b');
      } else if (kind === 'i' && !seen.has('i')) {
        isItalic = true;
        seen.add('i');
      } else if (kind === 'c' && !seen.has('c')) {
        isCode = true;
        seen.add('c');
      } else if (kind === 'a' && Array.isArray(m) && m[1] && !href) {
        href = String(m[1]).trim();
      }
    }

    const leadMatch = raw.match(/^\s*/);
    const trailMatch = raw.match(/\s*$/);
    const lead = leadMatch ? leadMatch[0] : '';
    const trail = raw.length > lead.length && trailMatch ? trailMatch[0] : '';
    const core = raw.slice(lead.length, raw.length - trail.length);

    if (!core) {
      out += raw;
      continue;
    }

    let formatted = isCode ? inlineCodeFence(core) : escapeMdxProse(core);
    if (inTable && !isCode) {
      formatted = formatted.replace(/\|/g, '\\|');
    } else if (inTable && isCode) {
      formatted = inlineCodeFence(core.replace(/\|/g, '\\|'));
    }

    if (isBold && !isCode) formatted = `**${formatted}**`;
    if (isItalic && !isCode) formatted = `*${formatted}*`;
    if (isBold && isCode) formatted = `**${formatted}**`;
    if (href) {
      const safeHref = href.replace(/ /g, '%20');
      formatted = `[${formatted}](${safeHref})`;
    }

    out += `${lead}${formatted}${trail}`;
  }

  return out;
}

function renderBlocks(blocks, depth = 0) {
  if (!Array.isArray(blocks) || blocks.length === 0) return [];
  const chunks = [];
  let i = 0;

  while (i < blocks.length) {
    const b = blocks[i];
    if (!b || !b.type) {
      i += 1;
      continue;
    }

    if (b.type === 'bulleted_list' || b.type === 'numbered_list') {
      const listKind = b.type;
      const lines = [];
      let itemIndex = 1;
      const indent = '  '.repeat(depth);

      while (i < blocks.length && blocks[i]?.type === listKind) {
        const cur = blocks[i];
        const marker = listKind === 'numbered_list' ? `${itemIndex}.` : '-';
        const text = renderRichText(cur.richText).trim() || ' ';
        lines.push(`${indent}${marker} ${text}`);
        if (Array.isArray(cur.children) && cur.children.length > 0) {
          const nested = renderBlocks(cur.children, depth + 1).join('\n\n');
          if (nested) {
            lines.push(
              nested
                .split('\n')
                .map((ln) => (ln.trim() ? `${indent}  ${ln.trimStart()}` : ln))
                .join('\n'),
            );
          }
        }
        itemIndex += 1;
        i += 1;
      }

      chunks.push(lines.join('\n'));
      continue;
    }

    switch (b.type) {
      case 'header': {
        const txt = renderRichText(b.richText).trim();
        if (txt) chunks.push(`## ${txt}`);
        break;
      }
      case 'sub_header': {
        const txt = renderRichText(b.richText).trim();
        if (txt) chunks.push(`### ${txt}`);
        break;
      }
      case 'sub_sub_header': {
        const txt = renderRichText(b.richText).trim();
        if (txt) chunks.push(`#### ${txt}`);
        break;
      }
      case 'text': {
        const txt = renderRichText(b.richText).trim();
        if (txt) chunks.push(txt);
        break;
      }
      case 'callout': {
        const innerParts = [];
        const headTxt = renderRichText(b.richText).trim();
        if (headTxt) innerParts.push(headTxt);
        if (Array.isArray(b.children) && b.children.length > 0) {
          innerParts.push(...renderBlocks(b.children, 0));
        }
        const body = innerParts.join('\n\n') || ' ';
        chunks.push(`<DocNote type="info">\n\n${body}\n\n</DocNote>`);
        break;
      }
      case 'code': {
        chunks.push(blockCodeFence(b.code ?? '', b.language));
        break;
      }
      case 'code_tabs': {
        const tabs = Array.isArray(b.tabs) ? b.tabs : [];
        if (tabs.length > 0) {
          const itemsJson = JSON.stringify(tabs.map((t, idx) => String(t.label || `Tab ${idx + 1}`)));
          const innerTabs = tabs
            .map((t, idx) => {
              const label = String(t.label || `Tab ${idx + 1}`).replace(/"/g, '&quot;');
              return `<Tab value="${label}">\n\n${blockCodeFence(t.code ?? '', t.language)}\n\n</Tab>`;
            })
            .join('\n');
          chunks.push(`<Tabs items={${itemsJson}}>\n${innerTabs}\n</Tabs>`);
        }
        break;
      }
      case 'image': {
        const src = String(b.src ?? '').trim();
        const alt = sanitizeDashes(b.caption ?? '')
          .replace(/[\[\]\r\n]/g, ' ')
          .trim();
        if (src) {
          chunks.push(`![${alt || 'Illustration'}](${src})`);
        }
        break;
      }
      case 'table': {
        const rows = Array.isArray(b.rows) ? b.rows : [];
        if (rows.length > 0) {
          const colCount = Math.max(...rows.map((r) => (Array.isArray(r) ? r.length : 0)), 1);
          const normRow = (row) => {
            const cells = [];
            for (let c = 0; c < colCount; c += 1) {
              const cellSegs = Array.isArray(row?.[c]) ? row[c] : [];
              const rendered = renderRichText(cellSegs, { inTable: true })
                .replace(/\r?\n/g, '<br />')
                .trim();
              cells.push(rendered || ' ');
            }
            return `| ${cells.join(' | ')} |`;
          };

          const hasHeader = b.hasColumnHeader !== false;
          const headerLine = hasHeader
            ? normRow(rows[0])
            : `| ${Array.from({ length: colCount }, () => ' ').join(' | ')} |`;
          const sepLine = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
          const dataRows = (hasHeader ? rows.slice(1) : rows).map(normRow);
          chunks.push([headerLine, sepLine, ...dataRows].join('\n'));
        }
        break;
      }
      default: {
        const txt = renderRichText(b.richText).trim();
        if (txt) chunks.push(txt);
        break;
      }
    }

    i += 1;
  }

  return chunks;
}

function extractPlainDescription(page) {
  for (const b of page.blocks ?? []) {
    if (b.type === 'text' || b.type === 'callout') {
      const raw = renderRichText(b.richText, { plain: true }).replace(/\s+/g, ' ').trim();
      if (raw) {
        return raw.length > 180 ? `${raw.slice(0, 177)}...` : raw;
      }
    }
  }
  return '';
}

function collectNodePlainText(page) {
  const parts = [page.title];
  function walk(bs) {
    for (const b of bs ?? []) {
      const txt = renderRichText(b.richText, { plain: true }).replace(/\s+/g, ' ').trim();
      if (txt) parts.push(txt);
      if (Array.isArray(b.rows)) {
        for (const r of b.rows) {
          for (const cell of r) {
            const ct = renderRichText(cell, { plain: true }).replace(/\s+/g, ' ').trim();
            if (ct) parts.push(ct);
          }
        }
      }
      if (Array.isArray(b.children)) walk(b.children);
    }
  }
  walk(page.blocks);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

function extractHeadings(page) {
  const out = [];
  for (const b of page.blocks ?? []) {
    if (b.type === 'header' || b.type === 'sub_header' || b.type === 'sub_sub_header') {
      const txt = renderRichText(b.richText, { plain: true }).replace(/\s+/g, ' ').trim();
      if (txt) out.push(txt);
    }
  }
  return out;
}

function detectMethod(title) {
  const m = String(title ?? '').match(/^(GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS)\s+/i);
  return m ? m[1].toUpperCase() : null;
}

async function writeMeta(dirPath, title, pages) {
  await mkdir(dirPath, { recursive: true });
  const payload = title ? { title, pages } : { pages };
  await writeFile(path.join(dirPath, 'meta.json'), `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

async function main() {
  const dataset = JSON.parse(await readFile(dataPath, 'utf8'));
  const pagesBySlug = new Map(dataset.pages.map((p) => [p.slug, p]));
  const pairSlugs = {};
  const searchEntries = [];

  for (const p of dataset.pages) {
    if (p.slug && p.pairSlug) {
      pairSlugs[p.slug] = p.pairSlug;
    }
  }

  await rm(contentDocsDir, { recursive: true, force: true });
  await mkdir(contentDocsDir, { recursive: true });

  const treeBySlug = new Map();
  function indexTree(node) {
    if (!node) return;
    treeBySlug.set(node.slug, node);
    for (const ch of node.children ?? []) indexTree(ch);
  }
  for (const tree of Object.values(dataset.navTrees)) indexTree(tree);

  // Build ordered folder children from navTrees
  async function writeTreeNode(node) {
    const slugRel = node.slug.replace(/^\/+/, '');
    const page = pagesBySlug.get(node.slug);
    const hasChildren = Array.isArray(node.children) && node.children.length > 0;
    const isSectionRoot = slugRel.split('/').length === 1 || (slugRel.startsWith('ru/') && slugRel.split('/').length === 2);

    if (page) {
      const title = sanitizeDashes(page.title);
      const description = extractPlainDescription(page);
      const fmLines = ['---', `title: ${JSON.stringify(title)}`];
      if (description) fmLines.push(`description: ${JSON.stringify(description)}`);
      fmLines.push('---');

      let bodyChunks = renderBlocks(page.blocks);
      if (bodyChunks.length === 0 && hasChildren) {
        const cards = node.children
          .map((ch) => {
            const childPage = pagesBySlug.get(ch.slug);
            const childTitle = sanitizeDashes(childPage?.title || ch.title).replace(/"/g, '&quot;');
            const childDesc = extractPlainDescription(childPage ?? {})
              .replace(/"/g, '&quot;')
              .replace(/\r?\n/g, ' ');
            const descAttr = childDesc ? ` description="${childDesc}"` : '';
            return `<DocFeatureCard title="${childTitle}" href="${ch.slug}"${descAttr} />`;
          })
          .join('\n');
        bodyChunks = [`<DocFeatureGrid>\n${cards}\n</DocFeatureGrid>`];
      }

      const filePath =
        hasChildren || isSectionRoot
          ? path.join(contentDocsDir, slugRel, 'index.mdx')
          : path.join(contentDocsDir, `${slugRel}.mdx`);
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, `${fmLines.join('\n')}\n\n${bodyChunks.join('\n\n')}\n`, 'utf8');

      const fullPlain = collectNodePlainText(page);
      searchEntries.push({
        id: page.slug,
        url: page.slug,
        type: 'page',
        content: title,
        lang: page.lang,
        title,
        searchText: fullPlain.toLowerCase(),
      });
      for (const h of extractHeadings(page)) {
        searchEntries.push({
          id: `${page.slug}#${h}`,
          url: page.slug,
          type: 'heading',
          content: `${title} - ${h}`,
          lang: page.lang,
          title: h,
          searchText: `${title} ${h}`.toLowerCase(),
        });
      }
    }

    if (hasChildren) {
      const childOrder = [];
      for (const child of node.children) {
        const seg = child.slug.split('/').pop();
        if (seg) childOrder.push(seg);
        await writeTreeNode(child);
      }
      const dirTitle = sanitizeDashes(node.title);
      await writeMeta(path.join(contentDocsDir, slugRel), dirTitle, childOrder);
    }
  }

  for (const key of ['api:en', 'analyzer:en', 'markup:en', 'api:ru', 'analyzer:ru', 'markup:ru']) {
    const tree = dataset.navTrees[key];
    if (tree) await writeTreeNode(tree);
  }

  await writeMeta(contentDocsDir, null, ['api', 'analyzer', 'markup', 'ru']);
  await writeMeta(path.join(contentDocsDir, 'ru'), 'Русский', ['api', 'analyzer', 'markup']);

  await mkdir(path.dirname(searchIndexPath), { recursive: true });
  await writeFile(searchIndexPath, `${JSON.stringify(searchEntries)}\n`, 'utf8');
  await mkdir(path.dirname(pairSlugsPath), { recursive: true });
  await writeFile(pairSlugsPath, `${JSON.stringify(pairSlugs, null, 2)}\n`, 'utf8');

  console.log(`Generated ${dataset.pages.length} MDX pages and ${searchEntries.length} search entries.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
