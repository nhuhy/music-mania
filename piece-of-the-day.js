const fs = require('fs');

const DUMP_URL = 'https://api.openopus.org/work/dump.json';

function formatYear(dateStr) {
  if (!dateStr) return 'present';
  return dateStr.split('-')[0];
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
async function getComposerPortrait(name) {
  try {
    const url = `https://api.openopus.org/composer/list/name/${encodeURIComponent(name)}.json`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.composers && data.composers.length > 0) {
      return data.composers[0].portrait || null;
    }
  } catch (e) {
    console.log('Portrait lookup failed:', e.message);
  }
  return null;
}
 
async function getWikipediaSummary(name) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(name)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      extract: data.extract || null,
      link: data.content_urls?.desktop?.page || null
    };
  } catch (e) {
    console.log('Wikipedia lookup failed:', e.message);
    return null;
  }
}
 
(async () => {
  const response = await fetch(DUMP_URL);
  const data = await response.json();
  const composers = data.composers.filter(c => c.works && c.works.length > 0);
 
  const composer = composers[Math.floor(Math.random() * composers.length)];
  const work = composer.works[Math.floor(Math.random() * composer.works.length)];
 
  const lifespan = `${formatYear(composer.birth)}–${formatYear(composer.death)}`;
  const title = work.subtitle ? `${work.title} (${work.subtitle})` : work.title;
 
  const [portrait, wiki] = await Promise.all([
    getComposerPortrait(composer.name),
    getWikipediaSummary(composer.complete_name)
  ]);
 
  const youtubeQuery = encodeURIComponent(`${composer.complete_name} ${work.title}`);
  const youtubeLink = `https://www.youtube.com/results?search_query=${youtubeQuery}`;
 
  // Plain text fallback (some mail clients / previews use this)
  const plainBody = `Today's piece: ${title}
 
Composer: ${composer.complete_name} (${lifespan})
Era: ${composer.epoch}
Genre: ${work.genre}
 
Listen: ${youtubeLink}
${wiki?.link ? `Wikipedia: ${wiki.link}` : ''}`;
 
  const htmlBody = `
  <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 600px; margin: 0 auto; color: #2b2b2b;">
    <h1 style="font-size: 22px; border-bottom: 2px solid #8b1a1a; padding-bottom: 8px;">Today's Piece</h1>
 
    ${portrait ? `<img src="${escapeHtml(portrait)}" alt="${escapeHtml(composer.complete_name)}" style="width: 160px; height: auto; float: left; margin: 0 16px 12px 0; border-radius: 4px;" />` : ''}
 
    <h2 style="font-size: 19px; margin-bottom: 4px;">${escapeHtml(title)}</h2>
    <p style="margin: 2px 0;"><strong>${escapeHtml(composer.complete_name)}</strong> (${lifespan})</p>
    <p style="margin: 2px 0; color: #555;">${escapeHtml(composer.epoch)} &middot; ${escapeHtml(work.genre)}</p>
 
    <div style="clear: both;"></div>
 
    ${wiki?.extract ? `
    <div style="margin-top: 16px; padding: 12px; background: #f7f3ee; border-left: 3px solid #8b1a1a;">
      <p style="margin: 0; font-style: italic; font-size: 14px; line-height: 1.5;">${escapeHtml(wiki.extract)}</p>
    </div>
    ` : ''}
 
    <p style="margin-top: 20px;">
      <a href="${youtubeLink}" style="color: #8b1a1a; text-decoration: none; font-weight: bold;">Listen on YouTube</a>
      ${wiki?.link ? ` &nbsp;|&nbsp; <a href="${escapeHtml(wiki.link)}" style="color: #8b1a1a; text-decoration: none; font-weight: bold;">Read on Wikipedia</a>` : ''}
    </p>
  </div>
  `;
 
  fs.writeFileSync('result.txt', plainBody);
  fs.writeFileSync('result.html', htmlBody);
  console.log(htmlBody);
})();