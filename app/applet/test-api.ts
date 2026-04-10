async function testApi() {
  try {
    const res = await fetch('http://localhost:3000/api/parse', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: 'https://prompb.ru' })
    });
    console.log('API Status:', res.status);
    const data = await res.json();
    if (res.ok) {
      console.log('Success! Title:', data.title);
      console.log('Text length:', data.text.length);
    } else {
      console.error('API Error:', data.error);
    }
  } catch (e: any) {
    console.error('Fetch failed:', e.message);
  }
}
testApi();
