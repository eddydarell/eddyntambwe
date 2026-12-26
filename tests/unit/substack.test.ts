import { describe, expect, it } from 'vitest';
import { parseFeed } from '../../scripts/fetch-substack.mjs';

const feed = `<?xml version="1.0"?><rss><channel>
  <item>
    <title><![CDATA[Older Post &amp; Notes]]></title>
    <description><![CDATA[<p>A short &amp; <b>bold</b> summary.</p>]]></description>
    <link>https://eddyntambwe.substack.com/p/older</link>
    <pubDate>Mon, 01 Dec 2025 10:00:00 GMT</pubDate>
  </item>
  <item>
    <title>Newer Post</title>
    <description>Fresh thinking on systems.</description>
    <link>https://eddyntambwe.substack.com/p/newer</link>
    <pubDate>Wed, 12 Aug 2026 19:27:35 GMT</pubDate>
  </item>
  <item>
    <title>Missing date</title>
    <link>https://eddyntambwe.substack.com/p/no-date</link>
  </item>
</channel></rss>`;

describe('Substack feed parser', () => {
  it('extracts, cleans, sorts and filters articles', () => {
    const articles = parseFeed(feed);
    expect(articles).toHaveLength(2);
    expect(articles[0]).toEqual({
      title: 'Newer Post',
      description: 'Fresh thinking on systems.',
      date: '2026-08-12',
      url: 'https://eddyntambwe.substack.com/p/newer'
    });
    expect(articles[1].title).toBe('Older Post & Notes');
    expect(articles[1].description).toBe('A short & bold summary.');
  });

  it('keeps only the five latest articles, newest first', () => {
    const items = Array.from({ length: 7 }, (_, index) => {
      const day = String(index + 1).padStart(2, '0');
      return `<item><title>Post ${index + 1}</title><link>https://eddyntambwe.substack.com/p/post-${index + 1}</link><pubDate>Mon, ${day} Dec 2025 10:00:00 GMT</pubDate></item>`;
    }).join('');
    const articles = parseFeed(`<rss><channel>${items}</channel></rss>`);
    expect(articles).toHaveLength(5);
    expect(articles.map((article) => article.title)).toEqual(['Post 7', 'Post 6', 'Post 5', 'Post 4', 'Post 3']);
  });

  it('handles an empty or malformed feed', () => {
    expect(parseFeed('<rss></rss>')).toEqual([]);
    expect(parseFeed('not xml')).toEqual([]);
  });
});
