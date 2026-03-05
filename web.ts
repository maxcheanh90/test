import fetch from 'node-fetch';
import robotsParser from 'robots-parser';
import Parser from 'rss-parser';
import * as cheerio from 'cheerio';

export interface ScrapedItem {
  title: string;
  summary: string;
  url: string;
  image?: string;
  images?: string[]; // New field for multiple images
  audio?: string;
  publishedAt: string;
  source: string;
  artist?: string; // For music items
  score?: number;  // For ranked items
}

export class Web {
  private userAgent: string;
  private defaultDelayMs: number;
  private rssParser: Parser;
  private robotsCache: Map<string, any> = new Map();
  public maxImagesPerItem: number = 3;

  constructor(userAgent = 'LiveBrief-Bot/1.0 (Educational Content Aggregator; contact: maxcheang90@gmail.com)', defaultDelayMs = 1500) {
    this.userAgent = userAgent;
    this.defaultDelayMs = defaultDelayMs;
    this.rssParser = new Parser();
  }

  /**
   * Checks robots.txt for the given URL to see if crawling is allowed.
   */
  async canCrawl(url: string): Promise<boolean> {
    try {
      const urlObj = new URL(url);
      const robotsUrl = `${urlObj.protocol}//${urlObj.host}/robots.txt`;
      
      let robots;
      if (this.robotsCache.has(urlObj.host)) {
        robots = this.robotsCache.get(urlObj.host);
      } else {
        console.log(`[Web] Fetching robots.txt for ${urlObj.host}`);
        const response = await fetch(robotsUrl, { headers: { 'User-Agent': this.userAgent } });
        const robotsText = response.ok ? await response.text() : '';
        robots = robotsParser(robotsUrl, robotsText);
        this.robotsCache.set(urlObj.host, robots);
      }

      const allowed = robots.isAllowed(url, this.userAgent);
      if (!allowed) {
        console.warn(`[Web] Crawling disallowed by robots.txt: ${url}`);
      }
      return !!allowed;
    } catch (error) {
      console.error(`[Web] Error checking robots.txt for ${url}:`, error);
      return true;
    }
  }

  /**
   * Fetches a URL with polite delays and exponential backoff.
   */
  async politeFetch(url: string, retries = 3): Promise<Response | any> {
    const allowed = await this.canCrawl(url);
    if (!allowed) {
      throw new Error(`Crawling disallowed by robots.txt for ${url}`);
    }

    await this._sleep(this.defaultDelayMs);

    let delay = this.defaultDelayMs;
    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, {
          headers: { 'User-Agent': this.userAgent }
        });

        if (response.ok) return response;
        
        if (response.status === 429 || response.status >= 500) {
          console.warn(`[Web] Fetch failed (${response.status}) for ${url}. Retrying in ${delay}ms...`);
          await this._sleep(delay);
          delay *= 2;
          continue;
        }

        throw new Error(`HTTP error! status: ${response.status}`);
      } catch (error) {
        if (i === retries - 1) throw error;
        console.warn(`[Web] Fetch error for ${url}: ${error}. Retrying...`);
        await this._sleep(delay);
        delay *= 2;
      }
    }
  }

  /**
   * Parses RSS or HTML to extract normalized items with multiple images.
   */
  async parseRssOrHtml(url: string): Promise<ScrapedItem[]> {
    try {
      const response = await this.politeFetch(url);
      const contentType = response.headers.get('content-type') || '';
      
      if (contentType.includes('xml') || url.endsWith('.xml') || url.includes('rss') || url.includes('feed')) {
        const xml = await response.text();
        const feed = await this.rssParser.parseString(xml);
        return feed.items.map(item => {
          const images: string[] = [];
          
          // Extract from content if available
          if (item.content) {
            const $ = cheerio.load(item.content);
            $('img').each((_, img) => {
              const src = $(img).attr('src');
              if (src && images.length < this.maxImagesPerItem) images.push(src);
            });
          }

          const mainImage = this.extractImageFromRss(item);
          if (mainImage && !images.includes(mainImage)) images.unshift(mainImage);

          // Find MP3 links in content if enclosure is missing
          let audio = item.enclosure?.url;
          if (!audio && item.content) {
            const $ = cheerio.load(item.content);
            // Look for direct MP3 links or links containing 'mp3' and ending with common audio extensions
            const mp3Link = $('a[href*=".mp3"], a[href*=".m4a"], a[href*=".wav"]').first().attr('href');
            if (mp3Link) audio = mp3Link;
          }
          
          // Some feeds put audio in itunes:summary or other fields
          if (!audio && item.itunes?.extension?.url) audio = item.itunes.extension.url;

          return {
            title: item.title || 'No Title',
            summary: item.contentSnippet || item.content || 'No Summary',
            url: item.link || url,
            image: images[0],
            images: images.slice(0, this.maxImagesPerItem),
            audio: audio,
            publishedAt: item.pubDate || item.isoDate || new Date().toISOString(),
            source: feed.title || new URL(url).hostname
          };
        });
      } else {
        const html = await response.text();
        const $ = cheerio.load(html);
        const items: ScrapedItem[] = [];
        
        $('article, .post, .entry, .content, main').slice(0, 10).each((_, el) => {
          const title = $(el).find('h1, h2, h3, .title').first().text().trim();
          const summary = $(el).find('p, .summary, .description').first().text().trim();
          const link = $(el).find('a').first().attr('href');
          
          const images: string[] = [];
          $(el).find('img').each((_, img) => {
            const src = $(img).attr('src') || $(img).attr('data-src');
            if (src && images.length < this.maxImagesPerItem) {
              const absoluteUrl = src.startsWith('http') ? src : new URL(src, url).href;
              if (!images.includes(absoluteUrl)) images.push(absoluteUrl);
            }
          });

          // Look for audio in HTML
          const audio = $(el).find('audio source').attr('src') || $(el).find('a[href$=".mp3"]').attr('href');
          
          if (title && link) {
            items.push({
              title,
              summary: summary || 'No summary available.',
              url: link.startsWith('http') ? link : new URL(link, url).href,
              image: images[0],
              images: images,
              audio: audio ? (audio.startsWith('http') ? audio : new URL(audio, url).href) : undefined,
              publishedAt: new Date().toISOString(),
              source: new URL(url).hostname
            });
          }
        });
        return items;
      }
    } catch (error) {
      console.error(`[Web] Error parsing ${url}:`, error);
      return [];
    }
  }

  /**
   * Word-matching algorithm for music search.
   */
  computeRelevance(query: string, title: string, artist: string = ''): number {
    const normalize = (s: string) => s.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    const queryTokens = normalize(query);
    const targetTokens = new Set([...normalize(title), ...normalize(artist)]);
    
    let overlap = 0;
    queryTokens.forEach(token => {
      if (targetTokens.has(token)) overlap++;
    });

    return overlap / Math.max(queryTokens.length, 1);
  }

  private extractImageFromRss(item: any): string | undefined {
    if (item.enclosure?.type?.startsWith('image/')) return item.enclosure.url;
    if (item.itunes?.image) return item.itunes.image;
    if (item['media:content']?.$?.url) return item['media:content'].$.url;
    if (item['media:thumbnail']?.$?.url) return item['media:thumbnail'].$.url;
    return undefined;
  }

  private _sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
