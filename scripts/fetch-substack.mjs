#!/usr/bin/env bun
// Fetch the five latest Substack posts from the RSS feed at build time.
// Writes src/substack-articles.json. On network/parse failure the existing
// file is kept so offline and Docker builds remain deterministic.

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const FEED_URL = process.env.SUBSTACK_FEED_URL || 'https://eddyntambwe.substack.com/feed';
const MAX_ARTICLES = 5;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TARGET = join(ROOT, 'src', 'substack-articles.json');

function decodeEntities(value) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function stripHtml(value) {
  return decodeEntities(value)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(value, max = 150) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  return `${cut.slice(0, lastSpace > 60 ? lastSpace : max).trim()}…`;
}

function tag(item, name) {
  const match = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'));
  return match ? match[1] : '';
}

export function parseFeed(xml) {
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)].map((match) => match[1]);
  return items
    .map((item) => {
      const title = stripHtml(tag(item, 'title'));
      const url = stripHtml(tag(item, 'link'));
      const pubDate = tag(item, 'pubDate').trim();
      const description = stripHtml(tag(item, 'description') || tag(item, 'content:encoded'));
      const parsedDate = new Date(pubDate);
      return {
        title,
        description: truncate(description || 'Notes from the field.'),
        date: Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toISOString().slice(0, 10),
        url
      };
    })
    .filter((article) => article.title && article.url && article.date)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_ARTICLES);
}

async function main() {
  const previous = await readFile(TARGET, 'utf8');
  try {
    const response = await fetch(FEED_URL, {
      headers: { 'user-agent': 'eddy-portfolio-build/1.0' },
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const articles = parseFeed(await response.text());
    if (!articles.length) throw new Error('no articles found in feed');
    await writeFile(TARGET, `${JSON.stringify(articles, null, 2)}\n`);
    console.log(`[substack] updated ${articles.length} articles from ${FEED_URL}`);
  } catch (error) {
    await writeFile(TARGET, previous);
    console.warn(`[substack] keeping existing articles (${error instanceof Error ? error.message : String(error)})`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main();
}
