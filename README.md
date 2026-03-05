# LiveBrief: Responsible Content Aggregator

LiveBrief is a single-page web application that aggregates live public content from multiple external websites using a responsible web crawler. It features an interactive UI with image zooming, audio support, contextual insights, and a viral music search engine.

## Features
- **Polite Aggregation**: Fetches content from BBC, The Guardian, and NYT while respecting `robots.txt` and rate limits.
- **Inline Image Extraction**: Automatically detects and extracts multiple images from article bodies and paragraphs.
- **Interactive Feed**: Responsive grid layout with smooth animations using `motion`.
- **Image Zoom**: Hover to scale and click to expand images in a cinematic modal.
- **Viral Music Search**: Word-matching algorithm to find trending tracks from public music feeds (Billboard, Pitchfork, Rolling Stone).
- **Audio Support**: Integrated audio player for items with podcast or news clips.
- **Spell Check**: Real-time spell verification using a public dictionary API.
- **Live Insights**: Heuristic-based contextual comments generated from aggregated headlines and media.

## Responsible Scraping Rules
- Respect the website’s robots.txt and terms of service.
- Do not bypass CAPTCHA, authentication systems, or anti-bot protections.
- Avoid excessive requests by implementing rate limiting and delays.
- Only access publicly available data.
- Do not attempt to hack, exploit, or crack any website.
- The generated code should prioritize compliance, transparency, and server-friendly behavior.

## Getting Started

### Prerequisites
- Node.js (LTS)
- npm

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the App
Start the development server (Express + Vite):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

## Testing Instructions

### 1. Image Extraction and Zoom
- Open the app and wait for the feed to load.
- Look for articles with multiple images displayed in a grid.
- **Hover** over any image to see it scale up.
- **Click** any image to open it in a full-screen modal.

### 2. Viral Music Search
- Navigate to the "Viral Music Search" panel in the sidebar.
- Enter a keyword like `dance`, `viral`, or `remix`.
- Click **Find** to see ranked results based on word-matching relevance from dedicated music sources (Billboard, NPR, KEXP, etc.).
- Click **Play Random Song** to fetch a fresh set of tracks and immediately start playing a random one.
- **Note**: The search is now strictly limited to music-specific websites to ensure high-quality thumbnails and MP3 links.
- Click **Play** on any individual track to listen to it in the persistent on-page player.

### 3. Spell Check
- Enter a word in the "Quick Spell Check" box.
- Misspell a word (e.g., "agregator") to see suggestions and an alert.

## Comparative Analysis: Building from Scratch vs. LLM Generation

### Evaluation
Building a robust aggregator from scratch requires significant time spent on boilerplate (Express setup, Vite integration, CSS architecture) and complex logic (robots.txt parsing, exponential backoff, RSS normalization). Using an LLM to generate the scaffold allows the developer to focus on high-level architecture and specific feature refinement.

However, LLM-generated code requires careful manual review. While the LLM can implement "polite" patterns, the developer must verify that the rate limits are appropriate for the specific targets and that the parsing heuristics are resilient to site changes.

### Comparison Table

| Attribute | Building from Scratch | LLM Generation |
|-----------|-----------------------|----------------|
| Development Time | High (Days) | Low (Minutes) |
| Control | Total | High (after review) |
| Security | Manual Implementation | Pattern-based (needs audit) |
| Maintainability | High (Deep knowledge) | Medium (Needs refactoring) |
| Learning Value | High (Foundational) | Medium (Review-based) |
| Cost | High (Developer hours) | Low (API cost) |

## Manual Review Checklist
- [ ] **Security Audit**: Ensure no sensitive headers are leaked in the `Web` class.
- [ ] **Rate Limit Tuning**: Adjust `defaultDelayMs` based on the specific requirements of target sites.
- [ ] **Legal Review**: Confirm that the chosen RSS feeds allow aggregation in your specific jurisdiction.
- [ ] **Error Handling**: Verify that the UI handles complete aggregation failure gracefully.
