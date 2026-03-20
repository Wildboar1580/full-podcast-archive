addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const feedURL = "https://media.rss.com/last-christian-ministries/feed.xml";

  try {
    const res = await fetch(feedURL, {
      headers: { "User-Agent": "Cloudflare Worker" }
    });
    const xml = await res.text();

    const items = [];
    const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/g);

    for (const match of itemMatches) {
      const itemXML = match[1];
      const titleMatch = itemXML.match(/<title>(.*?)<\/title>/);
      const descMatch = itemXML.match(/<description>([\s\S]*?)<\/description>/);
      const pubDateMatch = itemXML.match(/<pubDate>(.*?)<\/pubDate>/);
      const audioMatch = itemXML.match(/<enclosure url="(.*?)"/);
      const thumbMatch = itemXML.match(/<itunes:image href="(.*?)"/);

      items.push({
        title: titleMatch ? titleMatch[1] : "Untitled",
        description: descMatch ? descMatch[1] : "",
        pubDate: pubDateMatch ? pubDateMatch[1] : "",
        audio: audioMatch ? audioMatch[1] : "",
        thumbnail: thumbMatch ? thumbMatch[1] : ""
      });
    }

    return new Response(JSON.stringify({ items }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { "Content-Type": "application/json" },
      status: 500
    });
  }
}
