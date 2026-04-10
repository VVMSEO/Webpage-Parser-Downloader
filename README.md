# Webpage Parser & Downloader

A full-stack web application that allows users to fetch a webpage by URL and download its raw HTML and clean text versions.

## Features

- **HTML Extraction**: Downloads the raw HTML source code of any webpage.
- **Text Extraction**: Cleans up the webpage by removing scripts, styles, and media, leaving only the readable text content.
- **Robust Fetching**: Handles redirects, timeouts, and avoids common bot-blocking mechanisms.
- **Modern UI**: Built with React, Tailwind CSS, and Lucide icons.

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS
- **Backend**: Node.js, Express, Cheerio (for HTML parsing)
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js (v22 or higher recommended)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd <repository-directory>
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Development

To start the development server (which runs both the Express backend and the Vite frontend middleware):

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

1. Build the frontend assets:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

The server will serve the static files from the `dist` directory and handle API requests.

## API Endpoints

### `POST /api/parse`

Parses a given URL and returns its title, raw HTML, and extracted text.

**Request Body:**
```json
{
  "url": "https://example.com"
}
```

**Response:**
```json
{
  "title": "Example Domain",
  "html": "<!doctype html>\n<html>\n<head>\n    <title>Example Domain</title>\n...",
  "text": "Example Domain\nThis domain is for use in illustrative examples in documents..."
}
```
