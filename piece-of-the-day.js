const fs = require('fs');

const DUMP_URL = 'https://api.openopus.org/work/dump.json';

function formatYear(dateStr) {
  if (!dateStr) return 'present';
  return dateStr.split('-')[0];
}

(async () => {
  const response = await fetch(DUMP_URL);
  const data = await response.json();
  const composers = data.composers.filter(c => c.works && c.works.length > 0);

  // Pick a random composer, then a random work from their catalogue
  const composer = composers[Math.floor(Math.random() * composers.length)];
  const work = composer.works[Math.floor(Math.random() * composer.works.length)];

  const lifespan = `${formatYear(composer.birth)}–${formatYear(composer.death)}`;
  const title = work.subtitle ? `${work.title} (${work.subtitle})` : work.title;

  const body = `Today's piece: ${title}

Composer: ${composer.complete_name} (${lifespan})
Era: ${composer.epoch}
Genre: ${work.genre}`;

  console.log(body);
  fs.writeFileSync('result.txt', body);
})();
