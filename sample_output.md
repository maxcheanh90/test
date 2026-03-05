# Sample Output: LiveBrief Content Aggregator

## Example JSON Output from `/api/aggregate` (with multiple images)

```json
[
  {
    "title": "Global Climate Summit: New Commitments Announced",
    "summary": "World leaders gathered today to discuss aggressive new targets for carbon reduction by 2030...",
    "url": "https://www.theguardian.com/environment/2024/mar/04/climate-summit-live",
    "image": "https://picsum.photos/seed/climate/800/600",
    "images": [
      "https://picsum.photos/seed/climate/800/600",
      "https://picsum.photos/seed/summit/800/600",
      "https://picsum.photos/seed/earth/800/600"
    ],
    "publishedAt": "2024-03-04T22:30:00.000Z",
    "source": "theguardian.com"
  }
]
```

## Example JSON Output from `/api/viral-music`

```json
{
  "query": "remix",
  "cached": false,
  "results": [
    {
      "title": "Top 10 Viral Remixes of the Week",
      "summary": "Exploring the most shared and trending remixes across social platforms...",
      "url": "https://www.billboard.com/music/chart-news/viral-remixes",
      "image": "https://picsum.photos/seed/music/200/200",
      "source": "billboard.com",
      "score": 1.0
    }
  ]
}
```

## UI Screenshot Descriptions

### 1. Main Feed with Inline Images
The main feed displays cards with a grid of images (up to 3) below the summary. Each image has a subtle border and scales up smoothly when hovered.

### 2. Viral Music Panel
A dedicated panel in the sidebar allows users to search for music. Results show small square thumbnails, titles, and a "Play" or "Open Source" button. Clicking "Play" loads the track into a persistent audio player at the bottom of the panel.

### 3. Image Zoom Interaction
Clicking any image (in the feed or music panel) opens a high-contrast modal. The image is centered with a scale-in animation, and the background is darkened and blurred.

### 4. Live Insights
The insights section now includes specific comments about the media found, such as "Rich visual content detected" or "Music match found".

## Manual Review Checklist for Safety and Correctness
- [ ] **Rate Limit Verification**: Ensure `defaultDelayMs` (1500ms) is sufficient for the target servers.
- [ ] **Robots.txt Parsing**: Confirm that the `robots-parser` library correctly handles complex `Disallow` rules.
- [ ] **Content Sanitization**: Verify that the `summary` text is sanitized before rendering to prevent XSS.
- [ ] **API Proxy Security**: Ensure the `/api/check-spell` and `/api/viral-music` routes do not allow arbitrary URL redirection.
- [ ] **Word-Matching Accuracy**: Tune the token overlap threshold if music results are too noisy.
