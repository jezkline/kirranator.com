// Copies product documentation from the Unity packages into the site, under /products/<product>/.
//
// Each package's own docs are the only place they are edited. This script turns them into Starlight pages under
// src/content/docs/products/<product>/ (committed, so Vercel can build without the package repos). Run it after
// changing a package's docs, then commit:
//
//   npm run sync-docs
//
//  - Yapper: one page per file in Documentation~ (Yapper.md is the overview).
//  - Iconic: one README.md, split into pages by its "## " sections (see `pages` below).
//
// Site-only pages (roadmap, contact) live elsewhere and are never touched. Override a source folder with
// YAPPER_DOCS / ICONIC_DOCS.

import { readdir, readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const MARKER = '# Generated from ';

const products = [
	{
		name: 'Yapper',
		slug: 'yapper',
		source: process.env.YAPPER_DOCS ?? '../../UnityProjects/Yapper/Packages/com.kirranator.yapper/Documentation~',
		origin: "Yapper's Documentation~",
		kind: 'files',
		overview: 'Yapper.md',
	},
	{
		name: 'Iconic',
		slug: 'iconic',
		source: process.env.ICONIC_DOCS ?? '../../UnityProjects/Iconic/Documentation',
		origin: "Iconic's Documentation",
		kind: 'split',
		file: 'README.md',
		// Which of the README's "## " sections go on which page. "" = the text before the first section.
		pages: [
			{ slug: '', title: 'Iconic', sections: ['', 'Setup', 'Making an icon', 'Contact and support'] },
			{ slug: 'settings', title: 'Settings', sections: ['Settings'] },
			{ slug: 'extending', title: 'Your own asset types', sections: ['Extending: your own asset types'] },
			{ slug: 'troubleshooting', title: 'Notes and troubleshooting', sections: ['Notes and troubleshooting'] },
		],
	},
];

const kebab = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function frontmatter(product, file, title) {
	return ['---', `${MARKER}${product.origin}/${file} by scripts/sync-docs.mjs. Edit the original, not this copy.`, `title: ${JSON.stringify(title)}`, '---', ''];
}

/** Applies fn to every line outside fenced code blocks. */
function outsideCode(lines, fn) {
	let inCode = false;
	return lines.map((line) => {
		if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
		return inCode ? line : fn(line);
	});
}

const trimRules = (text) => text.replace(/^(\s*---\s*\n)+/, '').replace(/(\n\s*---\s*)+\s*$/, '').trim();

// ---- Yapper: one page per file ---------------------------------------------------------------------------------

async function syncFiles(product, source, target) {
	const slugFor = (file) => {
		const name = path.basename(file, '.md');
		if (file === product.overview) return '';
		if (name === 'API') return 'api';
		return kebab(name);
	};
	const urlFor = (file) => `/products/${product.slug}/${slugFor(file) ? slugFor(file) + '/' : ''}`;

	const files = (await readdir(source)).filter((f) => f.endsWith('.md'));
	if (!files.includes(product.overview)) throw new Error(`No ${product.overview} in ${source}.`);

	for (const file of files) {
		const lines = (await readFile(path.join(source, file), 'utf8')).replace(/\r\n/g, '\n').split('\n');
		const h1 = lines.findIndex((l) => l.startsWith('# '));
		if (h1 < 0) throw new Error(`${file} has no "# Title" line.`);
		const title = lines[h1].slice(2).trim();
		lines.splice(h1, 1);
		// Links between doc files: Integration.md#anchor -> /products/yapper/integration/#anchor
		const body = outsideCode(lines, (line) =>
			line.replace(/\]\(([A-Za-z]+\.md)(#[^)]*)?\)/g, (_, to, anchor = '') => `](${urlFor(to)}${anchor})`)
		)
			.join('\n')
			.replace(/^\n+/, '');
		const out = path.join(target, (slugFor(file) || 'index') + '.md');
		await writeFile(out, [...frontmatter(product, file, title), body].join('\n'));
		console.log(`${product.name}: ${file} -> ${path.relative(root, out)}`);
	}
}

// ---- Iconic: one README split by section -----------------------------------------------------------------------

async function syncSplit(product, source, target) {
	const text = (await readFile(path.join(source, product.file), 'utf8')).replace(/\r\n/g, '\n');
	const lines = text.split('\n');

	// Split into sections by "## " headings (outside code). The H1 is dropped: each page gets its own title.
	const sections = new Map([['', []]]);
	let current = '';
	let inCode = false;
	for (const line of lines) {
		if (/^\s*(```|~~~)/.test(line)) inCode = !inCode;
		if (!inCode && line.startsWith('# ')) continue;
		if (!inCode && line.startsWith('## ')) {
			current = line.slice(3).trim();
			sections.set(current, []);
			continue;
		}
		sections.get(current).push(line);
	}

	const used = new Set(product.pages.flatMap((p) => p.sections));
	for (const name of sections.keys())
		if (!used.has(name)) throw new Error(`${product.file}: section "${name}" isn't assigned to a page in sync-docs.mjs.`);

	// Where each section ended up, to rewrite in-README links like (#settings) to the right page.
	const pageOf = new Map();
	for (const page of product.pages) for (const s of page.sections) pageOf.set(s, page);
	const anchor = (heading) => heading.toLowerCase().replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');
	const urlFor = (page) => `/products/${product.slug}/${page.slug ? page.slug + '/' : ''}`;

	for (const page of product.pages) {
		const parts = [];
		for (const name of page.sections) {
			let body = trimRules((sections.get(name) ?? []).join('\n'));
			if (!body) continue;
			// A page made of one section uses it as the whole page: its "### " become "## ".
			if (page.sections.length === 1) body = body.replace(/^### /gm, '## ');
			else if (name) body = `## ${name}\n\n${body}`;
			parts.push(body);
		}
		let body = parts.join('\n\n');
		body = outsideCode(body.split('\n'), (line) =>
			line.replace(/\]\(#([a-z0-9-]+)\)/g, (match, id) => {
				for (const [name, p] of pageOf) if (name && anchor(name) === id && p !== page) return `](${urlFor(p)})`;
				return match;
			})
		).join('\n');
		const out = path.join(target, (page.slug || 'index') + '.md');
		await writeFile(out, [...frontmatter(product, product.file, page.title), body, ''].join('\n'));
		console.log(`${product.name}: ${product.file} -> ${path.relative(root, out)}`);
	}
}

// ---- Run -------------------------------------------------------------------------------------------------------

for (const product of products) {
	const source = path.resolve(root, product.source);
	if (!existsSync(source)) {
		console.warn(`${product.name}: ${source} not found, skipped.`);
		continue;
	}
	const target = path.join(root, 'src/content/docs/products', product.slug);
	await mkdir(target, { recursive: true });
	// Remove pages generated last time (a doc may have been renamed or deleted); keep site-only pages.
	for (const existing of await readdir(target)) {
		const file = path.join(target, existing);
		if (existing.endsWith('.md') && (await readFile(file, 'utf8')).includes(MARKER)) await rm(file);
	}
	if (product.kind === 'files') await syncFiles(product, source, target);
	else await syncSplit(product, source, target);
}
