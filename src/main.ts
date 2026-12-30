import './styles/main.css';
import docsDataRaw from './data/docs.json';

type RichMark = [string, ...string[]];

interface RichSegment {
  text: string;
  marks: RichMark[];
}

interface CodeTab {
  label: string;
  language: string;
  code: string;
}

interface DocBlock {
  type: string;
  richText?: RichSegment[];
  children?: DocBlock[];
  language?: string;
  code?: string;
  tabs?: CodeTab[];
  icon?: string;
  src?: string;
  caption?: string;
  hasColumnHeader?: boolean;
  hasRowHeader?: boolean;
  rows?: RichSegment[][][];
}

interface DocPage {
  id: string;
  slug: string;
  pairSlug: string;
  product: 'api' | 'analyzer' | 'markup';
  lang: 'en' | 'ru';
  title: string;
  blocks: DocBlock[];
}

interface NavNode {
  slug: string;
  title: string;
  children: NavNode[];
}

interface DocsDataset {
  navTrees: Record<string, NavNode>;
  pages: DocPage[];
}

const data = docsDataRaw as unknown as DocsDataset;
const pageBySlug = new Map<string, DocPage>(data.pages.map((p) => [p.slug, p]));

const PRODUCT_LABELS: Record<'en' | 'ru', Record<'api' | 'analyzer' | 'markup', string>> = {
  en: {
    api: 'AML API',
    analyzer: 'Analyzer',
    markup: 'Markup',
  },
  ru: {
    api: 'AML API',
    analyzer: 'Анализатор',
    markup: 'Разметка',
  },
};

const UI_STRINGS = {
  en: {
    searchPlaceholder: 'Search docs...',
    searchTitle: 'Search documentation',
    searchEmpty: 'Type to search endpoints, categories, error codes, or guides...',
    searchNoResults: 'No matching documentation pages found.',
    onThisPage: 'On this page',
    previous: 'Previous',
    next: 'Next',
    copy: 'Copy',
    copied: 'Copied',
    swagger: 'Swagger v4',
    openApp: 'Open App',
    sections: 'In this section',
    close: 'Esc',
    themeTitle: 'Toggle color theme',
  },
  ru: {
    searchPlaceholder: 'Поиск по доке...',
    searchTitle: 'Поиск по документации',
    searchEmpty: 'Введите название метода, категории, код ошибки или раздел...',
    searchNoResults: 'Ничего не найдено по вашему запросу.',
    onThisPage: 'На этой странице',
    previous: 'Назад',
    next: 'Далее',
    copy: 'Копировать',
    copied: 'Скопировано',
    swagger: 'Swagger v4',
    openApp: 'Личный кабинет',
    sections: 'Разделы',
    close: 'Esc',
    themeTitle: 'Переключить тему',
  },
};

const MARK_SVG = `<svg width="26" height="26" viewBox="19 0 40 40" fill="none" aria-hidden="true">
<path d="M44.9222 29.6603C44.9626 29.7084 45.0054 29.7551 45.0506 29.8004L49.6077 34.3575C50.4444 35.1941 51.8009 35.1941 52.6375 34.3575C53.4742 33.5208 53.4742 32.1643 52.6375 31.3277L50.9701 29.6603H44.9222Z" fill="#0045A5"/>
<path d="M33.5303 27.8877L25.3611 36.0568C24.5245 36.8935 24.5245 38.25 25.3611 39.0866C26.1978 39.9233 27.5543 39.9233 28.3909 39.0866L37.9058 29.5717C36.2788 29.4071 34.7807 28.8062 33.5303 27.8877Z" fill="#00B5F8"/>
<path d="M52.5032 17.052L51.9228 18.9485C50.8654 18.596 49.7946 18.4198 48.7103 18.4198C47.9901 18.4198 47.6299 18.5807 47.6299 18.9025C47.6299 19.0903 47.7315 19.2224 47.9345 19.2991C48.1376 19.3719 48.5533 19.4676 49.1816 19.5864C49.4498 19.6324 49.6624 19.6669 49.8195 19.6898C50.1183 19.7511 50.3673 19.8048 50.5666 19.8508C50.7658 19.8929 50.9861 19.9523 51.2274 20.0289C51.4726 20.1017 51.6757 20.1802 51.8366 20.2645C51.9975 20.345 52.1603 20.4484 52.3251 20.5749C52.4898 20.6975 52.6182 20.8354 52.7101 20.9886C52.8059 21.1419 52.8806 21.3239 52.9343 21.5346C52.9917 21.7415 53.0205 21.9733 53.0205 22.2299C53.0205 23.1073 52.6948 23.795 52.0435 24.2931C51.3922 24.7873 50.4382 25.0344 49.1816 25.0344C48.3425 25.0344 47.5073 24.9214 46.6759 24.6953C45.8446 24.4655 45.1492 24.1226 44.5898 23.6667L45.5668 21.9483C46.0917 22.2855 46.674 22.5479 47.3138 22.7357C47.9537 22.9196 48.5686 23.0115 49.1586 23.0115C50.0513 23.0115 50.4976 22.8219 50.4976 22.4426C50.4976 22.366 50.4823 22.2989 50.4516 22.2414C50.421 22.1801 50.3654 22.1265 50.285 22.0805C50.2083 22.0346 50.1317 21.9982 50.0551 21.9713C49.9823 21.9407 49.8731 21.912 49.7275 21.8851C49.5819 21.8583 49.4536 21.8353 49.3425 21.8162C49.2352 21.797 49.082 21.774 48.8827 21.7472C48.6835 21.7166 48.5207 21.6897 48.3943 21.6668C47.8464 21.571 47.3847 21.4656 47.0093 21.3507C46.6376 21.2319 46.2986 21.0748 45.9921 20.8794C45.6856 20.684 45.4595 20.4312 45.3139 20.1209C45.1684 19.8105 45.0956 19.4389 45.0956 19.006C45.0956 17.2474 46.3445 16.3701 48.8425 16.3739C49.5973 16.3739 50.3022 16.4429 50.9573 16.5808C51.6125 16.7149 52.1278 16.872 52.5032 17.052Z" fill="currentColor"/>
<path d="M42.5223 16.5837V24.8246H40.1202V20.6812L40.2121 19.7847H40.1431L40.0742 19.8824L38.0226 22.9914H36.4249L34.3503 19.8824L34.2929 19.7847H34.2239L34.3044 20.6812V24.8246H31.9022V16.5837H34.6434L37.1088 20.3651L37.1778 20.5547H37.2467L37.3157 20.3651L39.7639 16.5837H42.5223Z" fill="currentColor"/>
<path d="M25.3644 8.71275C24.5278 7.87609 24.5278 6.5196 25.3645 5.68294C26.2011 4.84629 27.5576 4.84629 28.3943 5.68294L32.7888 10.0775C33.6255 10.9142 33.6255 12.2707 32.7888 13.1073C31.9522 13.944 30.5957 13.944 29.759 13.1073L25.3644 8.71275Z" fill="#6FCAFB"/>
<path d="M24.7285 7.18934C24.7285 6.00613 25.6877 5.04695 26.8709 5.04695C28.0541 5.04695 29.0133 6.00613 29.0133 7.18935V37.5769C29.0133 38.7601 28.0541 39.7193 26.8709 39.7193C25.6877 39.7193 24.7285 38.7601 24.7285 37.5769V7.18934Z" fill="#0097F6"/>
<path d="M52.6361 0.916303C51.7995 0.0796458 50.443 0.0796471 49.6063 0.916304L38.7534 11.7693H44.813L52.6361 3.94611C53.4728 3.10945 53.4728 1.75296 52.6361 0.916303Z" fill="#0089E9"/>
<path d="M48.9802 29.6542V32.8426C48.9802 34.0258 49.9394 34.985 51.1226 34.985C52.3058 34.985 53.265 34.0258 53.265 32.8426V29.6542H48.9802Z" fill="#0065C3"/>
<path d="M51.1288 0.28125C49.9456 0.28125 48.9864 1.24043 48.9864 2.42364V11.7693H53.2712V2.42365C53.2712 1.24043 52.312 0.28125 51.1288 0.28125Z" fill="#0064C4"/>
</svg>`;

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function slugifyId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-|-$/g, '') || 'section';
}

function plainText(rt?: RichSegment[]): string {
  return (rt || []).map((s) => s.text).join('');
}

function renderRichText(rt?: RichSegment[]): string {
  if (!rt || rt.length === 0) return '';
  return rt
    .map((seg) => {
      let html = escapeHtml(seg.text).replace(/\n/g, '<br>');
      let href: string | null = null;
      let isCode = false;
      for (const mk of seg.marks || []) {
        const type = mk[0];
        if (type === 'a' && mk[1]) {
          href = mk[1];
        } else if (type === 'c') {
          isCode = true;
        } else if (type === 'b') {
          html = `<strong>${html}</strong>`;
        } else if (type === 'i') {
          html = `<em>${html}</em>`;
        } else if (type === 's') {
          html = `<s>${html}</s>`;
        } else if (type === 'u') {
          html = `<u>${html}</u>`;
        }
      }
      if (isCode) {
        html = `<code class="inline-code">${html}</code>`;
      }
      if (href) {
        const isInternal = href.startsWith('/');
        if (isInternal) {
          html = `<a href="${escapeHtml(href)}" data-nav="internal">${html}</a>`;
        } else {
          html = `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${html}</a>`;
        }
      }
      return html;
    })
    .join('');
}

interface HeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function collectHeadingsAndRender(
  blocks: DocBlock[],
  lang: 'en' | 'ru',
  headings: HeadingItem[],
  usedIds: Set<string>
): string {
  const ui = UI_STRINGS[lang];
  let html = '';
  let i = 0;

  while (i < blocks.length) {
    const b = blocks[i];

    if (b.type === 'bulleted_list' || b.type === 'numbered_list') {
      const tag = b.type === 'numbered_list' ? 'ol' : 'ul';
      html += `<${tag}>`;
      while (i < blocks.length && blocks[i].type === b.type) {
        const item = blocks[i];
        const nested = item.children
          ? collectHeadingsAndRender(item.children, lang, headings, usedIds)
          : '';
        html += `<li>${renderRichText(item.richText)}${nested}</li>`;
        i++;
      }
      html += `</${tag}>`;
      continue;
    }

    if (b.type === 'header' || b.type === 'sub_header' || b.type === 'sub_sub_header') {
      const text = plainText(b.richText).trim();
      const baseId = slugifyId(text);
      let hid = baseId;
      let idx = 2;
      while (usedIds.has(hid)) {
        hid = `${baseId}-${idx++}`;
      }
      usedIds.add(hid);

      if (b.type === 'header' || b.type === 'sub_header') {
        headings.push({ id: hid, text, level: 2 });
        html += `<h2 id="${escapeHtml(hid)}">${renderRichText(b.richText)}</h2>`;
      } else {
        headings.push({ id: hid, text, level: 3 });
        html += `<h3 id="${escapeHtml(hid)}">${renderRichText(b.richText)}</h3>`;
      }
    } else if (b.type === 'text') {
      const content = renderRichText(b.richText);
      const childHtml = b.children ? collectHeadingsAndRender(b.children, lang, headings, usedIds) : '';
      if (content.trim() || childHtml) {
        html += `<p>${content}</p>${childHtml}`;
      }
    } else if (b.type === 'callout') {
      const childHtml = b.children ? collectHeadingsAndRender(b.children, lang, headings, usedIds) : '';
      html += `<div class="callout"><span class="callout-icon">${escapeHtml(b.icon || 'ℹ️')}</span><div>${renderRichText(b.richText)}${childHtml}</div></div>`;
    } else if (b.type === 'code') {
      const codeStr = b.code || '';
      const langLabel = b.language || 'text';
      html += `<div class="code-card"><div class="code-header"><span class="code-lang-label">${escapeHtml(langLabel)}</span><button type="button" class="copy-btn" data-copy>${escapeHtml(ui.copy)}</button></div><pre><code>${escapeHtml(codeStr)}</code></pre></div>`;
    } else if (b.type === 'code_tabs' && b.tabs && b.tabs.length > 0) {
      const tabsButtons = b.tabs
        .map(
          (t, idx) =>
            `<button type="button" class="code-tab-btn${idx === 0 ? ' active' : ''}" data-tab-idx="${idx}">${escapeHtml(t.label)}</button>`
        )
        .join('');
      const tabsCode = b.tabs
        .map(
          (t, idx) =>
            `<pre data-tab-panel="${idx}"${idx === 0 ? '' : ' hidden'}><code>${escapeHtml(t.code)}</code></pre>`
        )
        .join('');
      html += `<div class="code-card" data-code-tabs><div class="code-header"><div class="code-tabs">${tabsButtons}</div><button type="button" class="copy-btn" data-copy>${escapeHtml(ui.copy)}</button></div>${tabsCode}</div>`;
    } else if (b.type === 'image' && b.src) {
      const cap = b.caption ? `<figcaption>${escapeHtml(b.caption)}</figcaption>` : '';
      html += `<figure class="doc-figure"><img src="${escapeHtml(b.src)}" alt="${escapeHtml(b.caption || 'Screenshot')}" loading="lazy" data-zoom-src="${escapeHtml(b.src)}" />${cap}</figure>`;
    } else if (b.type === 'table' && b.rows && b.rows.length > 0) {
      const hasHeader = b.hasColumnHeader;
      const headRow = hasHeader ? b.rows[0] : null;
      const bodyRows = hasHeader ? b.rows.slice(1) : b.rows;
      const headHtml = headRow
        ? `<thead><tr>${headRow.map((cell) => `<th>${renderRichText(cell)}</th>`).join('')}</tr></thead>`
        : '';
      const bodyHtml = `<tbody>${bodyRows
        .map((r) => `<tr>${r.map((cell) => `<td>${renderRichText(cell)}</td>`).join('')}</tr>`)
        .join('')}</tbody>`;
      html += `<div tabindex="0" role="region" aria-label="Data table" class="table-wrapper"><table>${headHtml}${bodyHtml}</table></div>`;
    }

    i++;
  }

  return html;
}

function flattenNav(node: NavNode): NavNode[] {
  const res: NavNode[] = [node];
  for (const ch of node.children || []) {
    res.push(...flattenNav(ch));
  }
  return res;
}

function findNavNode(node: NavNode, slug: string): NavNode | null {
  if (node.slug === slug) return node;
  for (const ch of node.children || []) {
    const found = findNavNode(ch, slug);
    if (found) return found;
  }
  return null;
}

function findTrail(node: NavNode, slug: string, acc: NavNode[] = []): NavNode[] | null {
  const next = [...acc, node];
  if (node.slug === slug) return next;
  for (const ch of node.children || []) {
    const found = findTrail(ch, slug, next);
    if (found) return found;
  }
  return null;
}

function renderNavTree(node: NavNode, activeSlug: string, isRoot = true): string {
  const isActive = node.slug === activeSlug;
  const childrenHtml =
    node.children && node.children.length > 0
      ? `<ul class="nav-children">${node.children.map((ch) => renderNavTree(ch, activeSlug, false)).join('')}</ul>`
      : '';
  if (isRoot) {
    return `<ul class="nav-tree"><li><a href="${escapeHtml(node.slug)}" class="nav-item-link${isActive ? ' active' : ''}" data-nav="internal">${escapeHtml(node.title)}</a>${childrenHtml}</li></ul>`;
  }
  return `<li><a href="${escapeHtml(node.slug)}" class="nav-item-link${isActive ? ' active' : ''}" data-nav="internal">${escapeHtml(node.title)}</a>${childrenHtml}</li>`;
}

function normalizeRoute(pathname: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/') return '/api';
  if (clean === '/ru') return '/ru/api';
  if (pageBySlug.has(clean)) return clean;
  return '/api';
}

function getRenderedTheme(): 'light' | 'dark' {
  const meta = document.querySelector('meta[name="color-scheme"]')?.getAttribute('content') || 'light dark';
  if (meta === 'dark' || meta === 'light') return meta;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function toggleTheme(): void {
  const currentRendered = getRenderedTheme();
  const systemScheme: 'light' | 'dark' = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  const target: 'light' | 'dark' = currentRendered === 'dark' ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  try {
    if (target === systemScheme) {
      localStorage.removeItem('color-scheme');
      if (meta) meta.setAttribute('content', 'light dark');
    } else {
      localStorage.setItem('color-scheme', target);
      if (meta) meta.setAttribute('content', target);
    }
  } catch {
    if (meta) meta.setAttribute('content', target);
  }
  updateThemeButtonIcon();
}

function updateThemeButtonIcon(): void {
  const btn = document.getElementById('theme-toggle-btn');
  if (!btn) return;
  const mode = getRenderedTheme();
  btn.textContent = mode === 'dark' ? '☀️' : '🌙';
}

function buildSearchText(p: DocPage): string {
  const parts: string[] = [p.title];
  const walk = (bs: DocBlock[]) => {
    for (const b of bs) {
      if (b.richText) parts.push(plainText(b.richText));
      if (b.code) parts.push(b.code);
      if (b.rows) {
        for (const r of b.rows) {
          for (const c of r) parts.push(plainText(c));
        }
      }
      if (b.children) walk(b.children);
    }
  };
  walk(p.blocks);
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

const searchIndex = data.pages.map((p) => ({
  page: p,
  text: buildSearchText(p),
  lower: buildSearchText(p).toLowerCase(),
}));

let sidebarOpen = false;

function render(pathname: string, push = false): void {
  const slug = normalizeRoute(pathname);
  if (push && window.location.pathname !== slug) {
    window.history.pushState({}, '', slug);
  } else if (window.location.pathname === '/' && slug === '/api') {
    window.history.replaceState({}, '', '/api');
  }

  const page = pageBySlug.get(slug) || data.pages[0];
  const lang = page.lang;
  const ui = UI_STRINGS[lang];
  const treeKey = `${page.product}:${page.lang}`;
  const tree = data.navTrees[treeKey];
  const flat = flattenNav(tree);
  const currentIdx = flat.findIndex((n) => n.slug === page.slug);
  const prevNode = currentIdx > 0 ? flat[currentIdx - 1] : null;
  const nextNode = currentIdx >= 0 && currentIdx < flat.length - 1 ? flat[currentIdx + 1] : null;
  const currentNav = findNavNode(tree, page.slug);
  const trail = findTrail(tree, page.slug) || [];

  const headings: HeadingItem[] = [];
  const usedIds = new Set<string>();
  const articleHtml = collectHeadingsAndRender(page.blocks, lang, headings, usedIds);

  const subcardsHtml =
    currentNav && currentNav.children.length > 0
      ? `<div class="subpage-grid">${currentNav.children
          .map(
            (ch) =>
              `<a href="${escapeHtml(ch.slug)}" class="subpage-card" data-nav="internal"><span class="subpage-card-title">${escapeHtml(ch.title)}</span><span class="subpage-card-arrow">${escapeHtml(ui.sections)} &rarr;</span></a>`
          )
          .join('')}</div>`
      : '';

  const productBase = (prod: 'api' | 'analyzer' | 'markup') => (lang === 'ru' ? `/ru/${prod}` : `/${prod}`);

  const appRoot = document.getElementById('app');
  if (!appRoot) return;

  document.title = `${page.title} - MatchSystems Docs`;
  document.documentElement.lang = lang;

  appRoot.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <div class="topbar-left">
          <button type="button" class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu">&#9776;</button>
          <a href="${lang === 'ru' ? '/ru/api' : '/api'}" class="brand-lockup" data-nav="internal">
            ${MARK_SVG}
            <span>MatchSystems</span>
            <span class="brand-badge">Docs</span>
          </a>
          <nav class="product-tabs" aria-label="Products">
            <a href="${productBase('api')}" class="product-tab${page.product === 'api' ? ' active' : ''}" data-nav="internal">${PRODUCT_LABELS[lang].api}</a>
            <a href="${productBase('analyzer')}" class="product-tab${page.product === 'analyzer' ? ' active' : ''}" data-nav="internal">${PRODUCT_LABELS[lang].analyzer}</a>
            <a href="${productBase('markup')}" class="product-tab${page.product === 'markup' ? ' active' : ''}" data-nav="internal">${PRODUCT_LABELS[lang].markup}</a>
          </nav>
        </div>
        <div class="topbar-right">
          <button type="button" class="search-trigger" id="open-search-btn">
            <span>${escapeHtml(ui.searchPlaceholder)}</span>
            <kbd>Ctrl+K</kbd>
          </button>
          <a href="https://app.matchsystems.com/api/docs/?urls.primaryName=v4" target="_blank" rel="noopener noreferrer" class="ext-link">${escapeHtml(ui.swagger)} &#8599;</a>
          <a href="https://app.matchsystems.com" target="_blank" rel="noopener noreferrer" class="ext-link">${escapeHtml(ui.openApp)} &#8599;</a>
          <div class="lang-switch" role="group" aria-label="Language">
            <button type="button" class="lang-btn${lang === 'en' ? ' active' : ''}" data-switch-lang="en">EN</button>
            <button type="button" class="lang-btn${lang === 'ru' ? ' active' : ''}" data-switch-lang="ru">RU</button>
          </div>
          <button type="button" class="theme-btn" id="theme-toggle-btn" title="${escapeHtml(ui.themeTitle)}" aria-label="${escapeHtml(ui.themeTitle)}"></button>
        </div>
      </div>
    </header>

    <div class="docs-shell">
      <aside class="sidebar${sidebarOpen ? ' open' : ''}" id="docs-sidebar" aria-label="Documentation Navigation">
        <div class="sidebar-product-label">${escapeHtml(PRODUCT_LABELS[lang][page.product])}</div>
        ${renderNavTree(tree, page.slug, true)}
      </aside>

      <main class="doc-main">
        <nav class="breadcrumbs" aria-label="Breadcrumb">
          ${trail
            .map((t, idx) =>
              idx === trail.length - 1
                ? `<span>${escapeHtml(t.title)}</span>`
                : `<a href="${escapeHtml(t.slug)}" data-nav="internal">${escapeHtml(t.title)}</a><span>/</span>`
            )
            .join('')}
        </nav>

        <h1 class="doc-title">${escapeHtml(page.title)}</h1>

        <article class="doc-content">
          ${articleHtml}
          ${subcardsHtml}
        </article>

        <nav class="doc-pager" aria-label="Page pagination">
          ${
            prevNode
              ? `<a href="${escapeHtml(prevNode.slug)}" class="pager-link prev" data-nav="internal"><span class="pager-label">&larr; ${escapeHtml(ui.previous)}</span><span class="pager-title">${escapeHtml(prevNode.title)}</span></a>`
              : ''
          }
          ${
            nextNode
              ? `<a href="${escapeHtml(nextNode.slug)}" class="pager-link next" data-nav="internal"><span class="pager-label">${escapeHtml(ui.next)} &rarr;</span><span class="pager-title">${escapeHtml(nextNode.title)}</span></a>`
              : ''
          }
        </nav>
      </main>

      <aside class="toc" aria-label="Table of contents">
        ${
          headings.length > 0
            ? `<h2 class="toc-title">${escapeHtml(ui.onThisPage)}</h2><ul class="toc-list">${headings
                .map(
                  (h) =>
                    `<li class="level-${h.level}"><a href="#${escapeHtml(h.id)}">${escapeHtml(h.text)}</a></li>`
                )
                .join('')}</ul>`
            : ''
        }
      </aside>
    </div>

    <dialog id="search-dialog" class="search-dialog" closedby="any" aria-labelledby="search-dialog-title">
      <h2 id="search-dialog-title" class="sr-only">${escapeHtml(ui.searchTitle)}</h2>
      <div class="search-head">
        <input type="search" id="search-input" class="search-input" placeholder="${escapeHtml(ui.searchPlaceholder)}" autocomplete="off" autofocus />
        <button type="button" class="dialog-close-btn" id="close-search-btn">${escapeHtml(ui.close)}</button>
      </div>
      <div id="search-results" class="search-results">
        <div class="search-result-snippet" style="padding: 16px;">${escapeHtml(ui.searchEmpty)}</div>
      </div>
    </dialog>

    <dialog id="image-dialog" class="image-dialog" closedby="any" aria-label="Image preview">
      <div style="display:flex;justify-content:flex-end;margin-bottom:8px;">
        <button type="button" class="dialog-close-btn" id="close-image-btn">${escapeHtml(ui.close)}</button>
      </div>
      <img id="image-dialog-img" src="" alt="Preview" />
    </dialog>
  `;

  updateThemeButtonIcon();
  wirePageEvents(page, lang);
  window.scrollTo({ top: 0 });
}

function wireDialogLightDismiss(dialog: HTMLDialogElement): void {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }
}

function wirePageEvents(page: DocPage, lang: 'en' | 'ru'): void {
  const ui = UI_STRINGS[lang];

  document.querySelectorAll<HTMLAnchorElement>('a[data-nav="internal"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      sidebarOpen = false;
      const href = a.getAttribute('href') || '/api';
      render(href, true);
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-switch-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetLang = btn.getAttribute('data-switch-lang') as 'en' | 'ru';
      if (targetLang === lang) return;
      sidebarOpen = false;
      render(page.pairSlug, true);
    });
  });

  document.getElementById('theme-toggle-btn')?.addEventListener('click', toggleTheme);

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    sidebarOpen = !sidebarOpen;
    document.getElementById('docs-sidebar')?.classList.toggle('open', sidebarOpen);
  });

  document.querySelectorAll<HTMLElement>('[data-code-tabs]').forEach((card) => {
    const btns = card.querySelectorAll<HTMLButtonElement>('[data-tab-idx]');
    const panels = card.querySelectorAll<HTMLElement>('[data-tab-panel]');
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-tab-idx');
        btns.forEach((b) => b.classList.toggle('active', b.getAttribute('data-tab-idx') === idx));
        panels.forEach((p) => {
          p.hidden = p.getAttribute('data-tab-panel') !== idx;
        });
      });
    });
  });

  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.code-card');
      if (!card) return;
      const visiblePre = card.querySelector<HTMLElement>('pre:not([hidden])');
      const txt = visiblePre?.textContent || '';
      try {
        await navigator.clipboard.writeText(txt);
        btn.textContent = ui.copied;
        setTimeout(() => {
          btn.textContent = ui.copy;
        }, 1500);
      } catch {
        // ignore clipboard denial
      }
    });
  });

  const searchDialog = document.getElementById('search-dialog') as HTMLDialogElement | null;
  const searchInput = document.getElementById('search-input') as HTMLInputElement | null;
  const searchResults = document.getElementById('search-results');

  if (searchDialog) {
    wireDialogLightDismiss(searchDialog);
    document.getElementById('open-search-btn')?.addEventListener('click', () => {
      searchDialog.showModal();
      searchInput?.focus();
    });
    document.getElementById('close-search-btn')?.addEventListener('click', () => searchDialog.close());
  }

  searchInput?.addEventListener('input', () => {
    if (!searchResults) return;
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      searchResults.innerHTML = `<div class="search-result-snippet" style="padding: 16px;">${escapeHtml(ui.searchEmpty)}</div>`;
      return;
    }
    const matches = searchIndex
      .filter((item) => item.page.lang === lang && item.lower.includes(q))
      .slice(0, 12);
    if (matches.length === 0) {
      searchResults.innerHTML = `<div class="search-result-snippet" style="padding: 16px;">${escapeHtml(ui.searchNoResults)}</div>`;
      return;
    }
    searchResults.innerHTML = matches
      .map((m) => {
        const pos = m.lower.indexOf(q);
        const start = Math.max(0, pos - 40);
        const snippet = m.text.slice(start, start + 130);
        return `<a href="${escapeHtml(m.page.slug)}" class="search-result-item" data-search-slug="${escapeHtml(m.page.slug)}">
          <div class="search-result-meta">${escapeHtml(PRODUCT_LABELS[lang][m.page.product])}</div>
          <div class="search-result-title">${escapeHtml(m.page.title)}</div>
          <div class="search-result-snippet">${start > 0 ? '...' : ''}${escapeHtml(snippet)}...</div>
        </a>`;
      })
      .join('');

    searchResults.querySelectorAll<HTMLAnchorElement>('[data-search-slug]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const target = a.getAttribute('data-search-slug') || '/api';
        searchDialog?.close();
        render(target, true);
      });
    });
  });

  const imgDialog = document.getElementById('image-dialog') as HTMLDialogElement | null;
  const imgPreview = document.getElementById('image-dialog-img') as HTMLImageElement | null;
  if (imgDialog && imgPreview) {
    wireDialogLightDismiss(imgDialog);
    document.getElementById('close-image-btn')?.addEventListener('click', () => imgDialog.close());
    document.querySelectorAll<HTMLImageElement>('[data-zoom-src]').forEach((img) => {
      img.addEventListener('click', () => {
        imgPreview.src = img.getAttribute('data-zoom-src') || '';
        imgDialog.showModal();
      });
    });
  }
}

window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    const dlg = document.getElementById('search-dialog') as HTMLDialogElement | null;
    if (dlg && !dlg.open) {
      dlg.showModal();
      (document.getElementById('search-input') as HTMLInputElement | null)?.focus();
    }
  }
});

window.addEventListener('popstate', () => {
  render(window.location.pathname, false);
});

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
  updateThemeButtonIcon();
});

render(window.location.pathname, false);
