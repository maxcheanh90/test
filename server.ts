import express from 'express';
import { createServer as createViteServer } from 'vite';
import { Web, ScrapedItem } from './web.ts';
import fetch from 'node-fetch';

const app = express();
const PORT = 3000;

const web = new Web();

// Configured public sources
const SOURCES = [
  'https://www.theguardian.com/uk/rss',
  'https://feeds.bbci.co.uk/news/rss.xml',
  'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml'
];

const MUSIC_SOURCES = [
  'https://kexp.org/podcasts/song-of-the-day/rss/',
  'https://feeds.npr.org/15707844/rss.xml', // NPR Music
  'https://feeds.npr.org/510292/240/rss.xml', // NPR All Songs Considered
  'https://www.thecurrent.org/collection/song-of-the-day/rss',
  'https://hypem.com/feed/popular/all/1/feed.xml',
  'https://feeds.feedburner.com/stereogum/vYpY',
  'https://www.wfmu.org/playlistrss/JM.xml'
];

// Simple in-memory cache
const cache = new Map<string, { data: any, timestamp: number }>();
const CACHE_TTL = 60 * 1000; // Reduced TTL for more freshness

async function startServer() {
  // API Routes
  app.get('/api/aggregate', async (req, res) => {
    try {
      console.log('[API] Aggregating content from sources...');
      const results = await Promise.all(SOURCES.map(url => web.parseRssOrHtml(url)));
      const flattened = results.flat().sort((a, b) => 
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      res.json(flattened);
    } catch (error) {
      console.error('[API] Aggregation error:', error);
      res.status(500).json({ error: 'Failed to aggregate content' });
    }
  });

  app.get('/api/random-music', async (req, res) => {
    try {
      console.log('[API] Fetching random music...');
      const shuffledSources = [...MUSIC_SOURCES].sort(() => 0.5 - Math.random());
      const results = await Promise.all(shuffledSources.slice(0, 4).map(url => web.parseRssOrHtml(url)));
      let allTracks = results.flat().filter(t => t.audio); 
      
      // If RSS feeds are dry, fetch from iTunes Top Songs for variety
      if (allTracks.length < 5) {
        console.log('[API] RSS feeds dry, fetching from iTunes Top Songs...');
        const itunesUrl = `https://itunes.apple.com/search?term=top&media=music&limit=20`;
        const response = await fetch(itunesUrl);
        const data: any = await response.json();
        const itunesTracks = (data.results || []).map((item: any) => ({
          title: item.trackName || 'Unknown Track',
          artist: item.artistName || 'Unknown Artist',
          summary: `Album: ${item.collectionName || 'N/A'}`,
          url: item.trackViewUrl || '#',
          image: item.artworkUrl100?.replace('100x100', '600x600'),
          audio: item.previewUrl,
          publishedAt: item.releaseDate || new Date().toISOString(),
          source: 'Apple Music'
        })).filter((t: any) => t.audio);
        allTracks = [...allTracks, ...itunesTracks];
      }

      const random = allTracks.sort(() => 0.5 - Math.random()).slice(0, 10);
      res.json(random);
    } catch (error) {
      console.error('[API] Random music error:', error);
      res.status(500).json({ error: 'Failed to fetch random music' });
    }
  });

  app.get('/api/viral-music', async (req, res) => {
    const query = (req.query.query as string || '').toLowerCase();
    if (!query) return res.status(400).json({ error: 'Query parameter is required' });

    const cacheKey = `music_v2_${query}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      console.log(`[API] Returning cached music results for: ${query}`);
      return res.json({ query, cached: true, results: cached.data });
    }

    try {
      console.log(`[API] Searching high-quality music for: ${query}`);
      
      // Using iTunes Search API for reliable MP3 previews and high-quality thumbnails
      // This ensures we ALWAYS find results for the user's query
      const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=15`;
      const response = await fetch(itunesUrl);
      const data: any = await response.json();
      
      const results: ScrapedItem[] = (data.results || []).map((item: any) => ({
        title: item.trackName || 'Unknown Track',
        artist: item.artistName || 'Unknown Artist',
        summary: `Album: ${item.collectionName || 'N/A'} • Genre: ${item.primaryGenreName || 'N/A'}`,
        url: item.trackViewUrl || '#',
        image: item.artworkUrl100?.replace('100x100', '600x600'), // Get higher res image
        audio: item.previewUrl, // Direct 30s MP3 preview
        publishedAt: item.releaseDate || new Date().toISOString(),
        source: 'Apple Music'
      })).filter((t: any) => t.audio); // Only include those with previews

      cache.set(cacheKey, { data: results, timestamp: Date.now() });
      res.json({ query, cached: false, results });
    } catch (error) {
      console.error('[API] Viral music error:', error);
      res.status(500).json({ error: 'Failed to search music' });
    }
  });

  app.get('/api/check-spell', async (req, res) => {
    const word = req.query.word as string;
    if (!word) return res.status(400).json({ error: 'Word parameter is required' });

    try {
      const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      if (response.ok) {
        const data: any = await response.json();
        res.json({
          correct: true,
          suggestions: [],
          definition: data[0]?.meanings[0]?.definitions[0]?.definition || 'No definition found.'
        });
      } else {
        // Simple suggestion logic for demo if word not found
        res.json({
          correct: false,
          suggestions: [`${word}s`, `${word}ed`, `re${word}`],
          definition: ''
        });
      }
    } catch (error) {
      console.error('[API] Spell-check error:', error);
      res.status(500).json({ error: 'Spell-check service unavailable' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LiveBrief server running on http://localhost:${PORT}`);
  });
}

startServer();
