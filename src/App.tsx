import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  RefreshCw, 
  ExternalLink, 
  Volume2, 
  MessageSquare, 
  CheckCircle2, 
  AlertCircle,
  X,
  Maximize2
} from 'lucide-react';

interface ScrapedItem {
  title: string;
  summary: string;
  url: string;
  image?: string;
  images?: string[];
  audio?: string;
  publishedAt: string;
  source: string;
  score?: number;
}

interface SpellResult {
  correct: boolean;
  suggestions: string[];
  definition: string;
}

export default function App() {
  const [items, setItems] = useState<ScrapedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [spellWord, setSpellWord] = useState('');
  const [spellResult, setSpellResult] = useState<SpellResult | null>(null);
  const [spellLoading, setSpellLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [activeComment, setActiveComment] = useState<string>('Initializing LiveBrief analysis...');
  
  // Music Search State
  const [musicQuery, setMusicQuery] = useState('');
  const [musicResults, setMusicResults] = useState<ScrapedItem[]>([]);
  const [musicLoading, setMusicLoading] = useState(false);
  const [currentAudio, setCurrentAudio] = useState<string | null>(null);

  const fetchRandomMusic = async () => {
    setMusicLoading(true);
    try {
      const res = await fetch('/api/random-music');
      const data = await res.json();
      setMusicResults(data);
      if (data.length > 0) {
        // Pick a truly random track from the results
        const randomTrack = data[Math.floor(Math.random() * data.length)];
        if (randomTrack.audio) {
          setCurrentAudio(randomTrack.audio);
        }
      }
    } catch (err) {
      console.error('Failed to fetch random music:', err);
    } finally {
      setMusicLoading(false);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/aggregate');
      const data = await res.json();
      setItems(data);
    } catch (err) {
      console.error('Failed to fetch items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleMusicSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!musicQuery.trim()) return;
    setMusicLoading(true);
    try {
      const res = await fetch(`/api/viral-music?query=${encodeURIComponent(musicQuery)}`);
      const data = await res.json();
      setMusicResults(data.results);
    } catch (err) {
      console.error('Music search failed:', err);
    } finally {
      setMusicLoading(false);
    }
  };

  const handleSpellCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spellWord.trim()) return;
    setSpellLoading(true);
    try {
      const res = await fetch(`/api/check-spell?word=${encodeURIComponent(spellWord)}`);
      const data = await res.json();
      setSpellResult(data);
    } catch (err) {
      console.error('Spell check failed:', err);
    } finally {
      setSpellLoading(false);
    }
  };

  // Enhanced dynamic commentary system
  const commentaryPool = useMemo(() => {
    if (items.length === 0) return ["Awaiting fresh data from public sources...", "Preparing your personalized news briefing..."];
    
    const keywords = ['climate', 'tech', 'politics', 'health', 'economy', 'world', 'sport', 'music', 'viral', 'ai', 'space'];
    const found = keywords.filter(k => items.some(i => i.title.toLowerCase().includes(k) || i.summary.toLowerCase().includes(k)));
    
    const pool: string[] = [
      "LiveBrief is currently monitoring 3 major news networks for updates.",
      "All content is fetched following strict robots.txt guidelines.",
      "Our word-matching algorithm is scanning for trending topics in real-time.",
      "Visual media extraction is active: identifying passages with relevant imagery.",
      "The aggregation engine is prioritizing recency and source diversity."
    ];

    if (items.some(i => i.images && i.images.length > 1)) {
      pool.push("We've detected a high density of visual storytelling in the current feed.");
      pool.push("Passage-based image extraction is successfully identifying inline media.");
    }

    if (musicResults.length > 0) {
      pool.push(`The music search for "${musicQuery}" has yielded some interesting viral matches.`);
      pool.push("Audio streams are being verified for in-page playback compatibility.");
    }

    found.forEach(topic => {
      const templates = [
        `The global conversation around ${topic} is intensifying right now.`,
        `Our analysis shows ${topic}-related content is trending across multiple sources.`,
        `Interesting developments in ${topic} are surfacing in the latest reports.`,
        `The ${topic} sector is seeing a significant volume of updates this hour.`
      ];
      pool.push(templates[Math.floor(Math.random() * templates.length)]);
    });

    if (items.length > 10) {
      pool.push("The feed is currently dense with information; use the sidebar tools to filter.");
    }

    return pool;
  }, [items, musicResults, musicQuery]);

  // Cycle through comments randomly
  useEffect(() => {
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * commentaryPool.length);
      setActiveComment(commentaryPool[randomIndex]);
    }, 5000);
    return () => clearInterval(interval);
  }, [commentaryPool]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">L</div>
            <h1 className="text-xl font-bold tracking-tight">LiveBrief</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden md:block text-[10px] font-mono text-stone-400 uppercase tracking-widest">
              Responsible Scraping Demo
            </span>
            <button 
              onClick={fetchItems}
              disabled={loading}
              className="p-2 hover:bg-stone-100 rounded-full transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-serif italic">Latest Aggregated Content</h2>
            <span className="text-xs font-mono text-stone-500 uppercase tracking-widest">
              {items.length} items found
            </span>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-48 bg-stone-200 animate-pulse rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid gap-6">
              {items.map((item, idx) => (
                <motion.article 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 hover:shadow-md transition-shadow group"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                        {item.source}
                      </span>
                      <time className="text-[10px] text-stone-400 font-mono">
                        {new Date(item.publishedAt).toLocaleTimeString()}
                      </time>
                    </div>

                    <h3 className="text-xl font-bold leading-tight group-hover:text-emerald-700 transition-colors">
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                        {item.title}
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    </h3>

                    <p className="text-sm text-stone-600 leading-relaxed">
                      {item.summary}
                    </p>

                    {/* Inline Images Grid */}
                    {item.images && item.images.length > 0 && (
                      <div className={`grid gap-2 ${item.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {item.images.map((img, i) => (
                          <div key={i} className="relative aspect-video overflow-hidden rounded-xl bg-stone-100 border border-stone-100">
                            <img 
                              src={img} 
                              alt={`${item.title} - ${i}`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110 cursor-zoom-in"
                              onClick={() => setSelectedImage(img)}
                            />
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                              <Maximize2 className="w-4 h-4 text-white drop-shadow-md" />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    
                    <div className="pt-2 flex items-center gap-4">
                      {item.audio && (
                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-colors">
                          <Volume2 className="w-3 h-3" />
                          <audio controls className="h-6 w-32 scale-75 origin-left">
                            <source src={item.audio} type="audio/mpeg" />
                          </audio>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Viral Music Panel */}
          <section className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-emerald-600" />
              Viral Music Search
            </h3>
            
            <div className="mb-4">
              <button 
                onClick={fetchRandomMusic}
                disabled={musicLoading}
                className="w-full py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${musicLoading ? 'animate-spin' : ''}`} />
                Play Random Song
              </button>
            </div>

            <form onSubmit={handleMusicSearch} className="space-y-3">
              <div className="relative">
                <input 
                  type="text" 
                  value={musicQuery}
                  onChange={(e) => setMusicQuery(e.target.value)}
                  placeholder="Search artist or genre..."
                  className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-sm"
                />
                <button 
                  type="submit"
                  disabled={musicLoading}
                  className="absolute right-2 top-1.5 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  {musicLoading ? '...' : 'Find'}
                </button>
              </div>
              <div className="flex flex-wrap gap-1">
                {['viral', 'remix', 'chart', 'trending'].map(tag => (
                  <button 
                    key={tag}
                    type="button"
                    onClick={() => { setMusicQuery(tag); handleMusicSearch(); }}
                    className="px-2 py-0.5 bg-stone-100 rounded text-[10px] font-bold text-stone-500 hover:bg-stone-200"
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </form>

            <div className="mt-4 space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              {musicResults.map((track, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-3 bg-stone-50 rounded-xl border border-stone-100 group"
                >
                  <div className="flex gap-3">
                    {track.image && (
                      <img 
                        src={track.image} 
                        className="w-12 h-12 rounded-lg object-cover cursor-zoom-in hover:scale-105 transition-transform" 
                        onClick={() => setSelectedImage(track.image!)}
                        referrerPolicy="no-referrer"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold truncate">{track.title}</p>
                      <p className="text-[10px] text-emerald-600 font-medium truncate">{track.artist}</p>
                      <p className="text-[10px] text-stone-400 truncate mt-0.5">{track.source}</p>
                      <div className="mt-2 flex items-center gap-2">
                        {track.audio ? (
                          <button 
                            onClick={() => setCurrentAudio(track.audio!)}
                            className="px-2 py-1 bg-emerald-600 text-white text-[10px] font-bold rounded hover:bg-emerald-700"
                          >
                            Play
                          </button>
                        ) : (
                          <a 
                            href={track.url} 
                            target="_blank" 
                            className="px-2 py-1 bg-stone-200 text-stone-600 text-[10px] font-bold rounded hover:bg-stone-300"
                          >
                            Open Source
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {musicResults.length === 0 && !musicLoading && musicQuery && (
                <p className="text-center text-xs text-stone-400 py-4">No viral matches found for "{musicQuery}"</p>
              )}
            </div>

            {currentAudio && (
              <div className="mt-4 pt-4 border-t border-stone-100">
                <audio controls autoPlay src={currentAudio} className="w-full h-8" />
              </div>
            )}
          </section>

          {/* Spell Checker */}
          <section className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
              <Search className="w-4 h-4 text-emerald-600" />
              Quick Spell Check
            </h3>
            <form onSubmit={handleSpellCheck} className="space-y-3">
              <div className="relative">
                <input 
                  type="text" 
                  value={spellWord}
                  onChange={(e) => setSpellWord(e.target.value)}
                  placeholder="Enter a word..."
                  className="w-full px-4 py-2 bg-stone-50 border border-stone-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all text-sm"
                />
                <button 
                  type="submit"
                  disabled={spellLoading}
                  className="absolute right-2 top-1.5 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
                >
                  Check
                </button>
              </div>
            </form>

            <AnimatePresence mode="wait">
              {spellResult && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-stone-100 space-y-2"
                >
                  {spellResult.correct ? (
                    <div className="flex items-start gap-2 text-emerald-700">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-bold">Correct Spelling</p>
                        <p className="text-xs text-stone-600 italic mt-1">{spellResult.definition}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2 text-amber-700">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-bold">Possible Misspelling</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {spellResult.suggestions.map((s, i) => (
                            <button 
                              key={i} 
                              onClick={() => setSpellWord(s)}
                              className="px-2 py-0.5 bg-amber-50 rounded text-[10px] font-bold hover:bg-amber-100"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Contextual Comments */}
          <section className="bg-emerald-900 text-emerald-50 p-6 rounded-2xl shadow-xl overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <MessageSquare className="w-12 h-12" />
            </div>
            <h3 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center gap-2 relative z-10">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
              Live Commentary
            </h3>
            <div className="min-h-[80px] flex items-center relative z-10">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeComment}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5 }}
                  className="text-lg font-serif italic leading-relaxed text-emerald-100/90"
                >
                  "{activeComment}"
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-6 pt-4 border-t border-emerald-800/50 flex items-center justify-between text-[10px] uppercase tracking-widest opacity-40">
              <span>AI Analysis Engine</span>
              <span>v2.4.0-Live</span>
            </div>
          </section>
        </aside>
      </main>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
            onClick={() => setSelectedImage(null)}
          >
            <button className="absolute top-6 right-6 text-white/50 hover:text-white transition-colors">
              <X className="w-8 h-8" />
            </button>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={selectedImage} 
              alt="Zoomed"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full rounded-lg shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="max-w-7xl mx-auto px-4 py-12 border-t border-stone-200 text-center">
        <p className="text-xs text-stone-400 font-mono">
          LiveBrief &copy; 2024 • Responsible Aggregation Demo • Built with React & Express
        </p>
      </footer>
    </div>
  );
}
