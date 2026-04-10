import express from 'express';
import { createServer as createViteServer } from 'vite';
import * as cheerio from 'cheerio';
import path from 'path';

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  app.use(express.json());

  app.post('/api/parse', async (req, res) => {
    try {
      const { url } = req.body;
      if (!url) {
        return res.status(400).json({ error: 'URL is required' });
      }

      // Add protocol if missing
      let targetUrl = url.trim();
      if (!/^https?:\/\//i.test(targetUrl)) {
        targetUrl = 'https://' + targetUrl; // Default to https
      }

      // Validate URL format
      let parsedUrl;
      try {
        parsedUrl = new URL(targetUrl);
      } catch (e) {
        return res.status(400).json({ error: 'Invalid URL format. Please enter a valid website address.' });
      }

      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        return res.status(400).json({ error: 'Only HTTP and HTTPS URLs are supported.' });
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);

      let response;
      let currentUrl = parsedUrl.href;
      let redirectCount = 0;
      const MAX_REDIRECTS = 5;

      try {
        while (redirectCount < MAX_REDIRECTS) {
          response = await fetch(currentUrl, {
            signal: controller.signal,
            redirect: 'manual', // Handle redirects manually to prevent undici crashes on malformed Location headers
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
              'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
              'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
              'Accept-Encoding': 'gzip, deflate',
            }
          });

          if (response.status >= 300 && response.status < 400) {
            const location = response.headers.get('location');
            if (!location) break;
            
            // Handle relative or malformed redirects safely
            try {
              // Encode URI components in case the server sent unencoded cyrillic/special characters
              // which causes "The string did not match the expected pattern" in Node's fetch
              const safeLocation = encodeURI(decodeURI(location));
              currentUrl = new URL(safeLocation, currentUrl).href;
            } catch (e) {
              // Fallback
              currentUrl = new URL(encodeURI(location), currentUrl).href;
            }
            redirectCount++;
          } else {
            break;
          }
        }
        clearTimeout(timeoutId);
      } catch (fetchError: any) {
        clearTimeout(timeoutId);
        console.error('Fetch error details:', fetchError);
        
        let errorMessage = 'Failed to reach the website. Please check if the URL is correct and the site is online.';
        
        if (fetchError.name === 'AbortError') {
          errorMessage = 'Request timed out after 15 seconds. The website might be slow or blocking access.';
        } else if (fetchError.code === 'ECONNREFUSED') {
          errorMessage = 'Connection refused. The server might be down or blocking requests.';
        } else if (fetchError.code === 'ENOTFOUND') {
          errorMessage = 'Domain not found. Please check if the URL is correct.';
        } else if (fetchError.message) {
          if (fetchError.message.includes('pattern') || fetchError.message.includes('Invalid')) {
            errorMessage = 'Invalid URL format or characters. Please enter a valid website address.';
          } else {
            errorMessage = `Network error: ${fetchError.message}`;
          }
        }
        
        return res.status(500).json({ error: errorMessage });
      }

      if (!response) {
        return res.status(500).json({ error: 'Failed to get a response from the server.' });
      }

      if (redirectCount >= MAX_REDIRECTS) {
        return res.status(400).json({ error: 'Too many redirects. The website might be stuck in a redirect loop.' });
      }

      if (!response.ok) {
        return res.status(response.status).json({ 
          error: `Server responded with status ${response.status} ${response.statusText}. The website might be blocking automated requests (e.g., Cloudflare) or requires a captcha.` 
        });
      }

      const contentType = response.headers.get('content-type');
      if (contentType && !contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
        console.warn(`Warning: Content-Type is ${contentType}, attempting to parse anyway.`);
      }

      let html;
      try {
        html = await response.text();
      } catch (bodyError: any) {
        console.error('Body parse error:', bodyError);
        return res.status(500).json({ 
          error: `Failed to read the website's content. The server might have returned malformed data or terminated the connection abruptly. Details: ${bodyError.message}` 
        });
      }

      const $ = cheerio.load(html);

      // Extract title
      let title = $('title').text().trim();
      
      // Sanitize title for filename (allow alphanumeric, cyrillic, spaces, dashes)
      title = title.replace(/[^a-zA-Z0-9а-яА-ЯёЁ\s-]/g, '').replace(/\s+/g, '_').substring(0, 100);
      if (!title) {
        title = 'webpage';
      }

      // Remove unwanted elements before extracting text
      $('script, style, noscript, iframe, img, svg, video, audio, canvas, map, object').remove();
      
      // Extract text and clean up whitespace
      const text = $('body').text()
        .replace(/\n\s*\n/g, '\n') // Replace multiple newlines with a single newline
        .replace(/[ \t]+/g, ' ')   // Replace multiple spaces/tabs with a single space
        .trim();

      res.json({ title, html, text });
    } catch (error: any) {
      console.error('Parse error:', error);
      res.status(500).json({ error: error.message || 'Failed to parse the URL' });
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
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
