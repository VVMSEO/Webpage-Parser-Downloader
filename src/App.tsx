import React, { useState } from 'react';
import { Download, Globe, FileText, Code, Loader2, AlertCircle, Link as LinkIcon } from 'lucide-react';

export default function App() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ title: string; html: string; text: string } | null>(null);

  const handleParse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to parse URL');
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-4 text-indigo-600">
            <Globe className="w-8 h-8" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl mb-4">
            Webpage Parser
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Extract and download the raw HTML and clean text content from any webpage.
            Files are automatically named using the page's title.
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8 mb-8">
          <form onSubmit={handleParse} className="space-y-4">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-slate-700 mb-2">
                Webpage URL
              </label>
              <div className="relative rounded-xl shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <LinkIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  name="url"
                  id="url"
                  className="block w-full pl-11 pr-4 py-4 sm:text-base border-slate-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 bg-slate-50 border transition-colors"
                  placeholder="https://example.com"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={loading}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading || !url}
              className="w-full flex justify-center items-center py-4 px-4 border border-transparent rounded-xl shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-70 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                  Parsing...
                </>
              ) : (
                'Extract Content'
              )}
            </button>
          </form>
        </div>

        {/* Error State */}
        {error && (
          <div className="rounded-xl bg-red-50 p-4 mb-8 border border-red-100 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">Error parsing URL</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-200 bg-slate-50/50">
                <h3 className="text-lg font-medium leading-6 text-slate-900 flex items-center">
                  <span className="truncate">Results for: <span className="font-semibold text-indigo-600">{result.title}</span></span>
                </h3>
              </div>
              
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* HTML Download Card */}
                <div className="relative group rounded-xl border border-slate-200 p-6 hover:border-indigo-300 hover:shadow-md transition-all bg-white flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <Code className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-1">HTML Version</h4>
                  <p className="text-sm text-slate-500 mb-6">Raw source code of the webpage including tags and structure.</p>
                  <button
                    onClick={() => downloadFile(result.html, `${result.title}.html`, 'text/html')}
                    className="mt-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors w-full justify-center"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download .html
                  </button>
                </div>

                {/* TXT Download Card */}
                <div className="relative group rounded-xl border border-slate-200 p-6 hover:border-emerald-300 hover:shadow-md transition-all bg-white flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                    <FileText className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-1">Text Version</h4>
                  <p className="text-sm text-slate-500 mb-6">Clean text content extracted from the body, without scripts or styles.</p>
                  <button
                    onClick={() => downloadFile(result.text, `${result.title}.txt`, 'text/plain')}
                    className="mt-auto inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-colors w-full justify-center"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Download .txt
                  </button>
                </div>
              </div>
              
              {/* Preview Section */}
              <div className="border-t border-slate-200 bg-slate-50 p-6">
                <h4 className="text-sm font-medium text-slate-700 mb-3 uppercase tracking-wider">Text Preview</h4>
                <div className="bg-white border border-slate-200 rounded-lg p-4 h-48 overflow-y-auto font-mono text-sm text-slate-600 whitespace-pre-wrap">
                  {result.text.substring(0, 1000)}
                  {result.text.length > 1000 && <span className="text-slate-400 italic">... (content truncated for preview)</span>}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
