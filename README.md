# AETHER AI Homepage

A responsive, single-page AI brand homepage with a procedural Three.js neural-brain visual, pointer interaction, animated particles, mobile navigation, and responsive layouts.

## Files
- `index.html` — page structure and content
- `styles.css` — responsive design system and animations
- `script.js` — Three.js brain visualization and navigation behavior

## Run locally
Because the page uses JavaScript modules, open it through a local web server (not by double-clicking the HTML file).

### Python
```bash
cd aether-ai-homepage
python -m http.server 8000
```
Then open http://localhost:8000

### VS Code
Install the Live Server extension, right-click `index.html`, and choose **Open with Live Server**.

## Notes
- Internet access is required for the Google Fonts and Three.js CDN imports.
- The 3D brain is procedurally generated from points and connections; no external 3D model is required.
- The AI topic cards link to external learning resources. The page itself is a polished frontend showcase; live AI chat, summarization, and analysis require a backend and an AI API integration.
- Replace `hello@aetherai.example` with your real contact address before publishing.
- For production, test on your target browsers and consider self-hosting dependencies.
