const fs = require('fs');

for (const [name, step] of [['3R-CODE', 4], ['ITProMed', 5]]) {
  const content = fs.readFileSync(`C:/Users/Cata/.gemini/antigravity-ide/brain/dab9910b-063d-483c-8ac0-86a01deaef4f/.system_generated/steps/${step}/content.md`, 'utf8');
  console.log('=============================== ' + name + ' ===============================');
  const titleMatch = content.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || content.match(/<title>([\s\S]*?)<\/title>/i);
  console.log('Title:', titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : 'N/A');

  // Look for gallery images or all images in entry-content or post
  const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
  let match;
  const imgs = [];
  while ((match = imgRegex.exec(content)) !== null) {
    const src = match[1];
    if (!src.includes('wp-content/themes') && !src.includes('plugins') && !src.includes('gravatar') && !imgs.includes(src)) {
      imgs.push(src);
    }
  }
  console.log('Images:', imgs);

  // Look for gallery hrefs if images link to full size
  const hrefRegex = /href=["']([^"']+\.(?:jpg|jpeg|png|webp))["']/gi;
  const hrefImgs = [];
  while ((match = hrefRegex.exec(content)) !== null) {
    if (!hrefImgs.includes(match[1]) && !imgs.includes(match[1])) {
      hrefImgs.push(match[1]);
    }
  }
  console.log('Linked image files:', hrefImgs);

  // Look for paragraphs
  const pRegex = /<p[^>]*>([\s\S]*?)<\/p>/gi;
  const paras = [];
  while ((match = pRegex.exec(content)) !== null) {
    const txt = match[1].replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&#8211;/g, '-').replace(/&#8217;/g, "'").replace(/&#8222;/g, '„').replace(/&#8221;/g, '”').trim();
    if (txt.length > 20 && !txt.includes('jQuery') && !txt.includes('{') && !txt.includes('©')) {
      paras.push(txt);
    }
  }
  console.log('Paragraphs:', paras);
}
