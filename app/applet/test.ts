async function test() {
  try {
    const res = await fetch('https://prompb.ru', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
        'Accept-Language': 'ru-RU,ru;q=0.9,en-US;q=0.8,en;q=0.7',
        'Accept-Encoding': 'gzip, deflate',
      }
    });
    console.log('Status:', res.status);
    const text = await res.text();
    console.log('Text length:', text.length);
  } catch (e: any) {
    console.error('Fetch failed:', e.name, e.message);
  }
}
test();
