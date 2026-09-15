const fs = require('fs');

function cleanText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&#8211;/g, '-')
    .replace(/&#8217;/g, "'")
    .replace(/&#8222;/g, '„')
    .replace(/&#8221;/g, '”')
    .replace(/&#8230;/g, '...')
    .replace(/\s+/g, ' ')
    .trim();
}

for (const [name, step] of [['3R-CODE', 4], ['ITProMed', 5]]) {
  const content = fs.readFileSync(`C:/Users/Cata/.gemini/antigravity-ide/brain/dab9910b-063d-483c-8ac0-86a01deaef4f/.system_generated/steps/${step}/content.md`, 'utf8');
  console.log('=============================== ' + name + ' ===============================');
  
  // Featured image
  const ogImage = (content.match(/<meta property="og:image" content="([^"]+)"/i) || [])[1];
  console.log('Main/OG Image:', ogImage);

  // Extract gallery images
  // WordPress / Divi galleries have: <div class="et_pb_gallery_image..."> <a href="..." or <img src="..."
  // Or wp-block-gallery or gallery-item
  const galleryMatches = [...content.matchAll(/<div class="[^"]*et_pb_gallery_image[^"]*"[^>]*>[\s\S]*?<a href="([^"]+)"/gi)];
  const galleryUrls = galleryMatches.map(m => m[1]);
  
  // Also look for standard gallery items if not divi gallery
  const wpGalleryMatches = [...content.matchAll(/<dl class=['"]gallery-item['"][\s\S]*?<a href=['"]([^'"]+)['"]/gi)];
  const wpGalleryUrls = wpGalleryMatches.map(m => m[1]);

  console.log('Divi Gallery Images count:', galleryUrls.length);
  if (galleryUrls.length > 0) {
    console.log('Divi Gallery Images:', galleryUrls);
  }
  console.log('WP Gallery Images count:', wpGalleryUrls.length);
  if (wpGalleryUrls.length > 0) {
    console.log('WP Gallery Images:', wpGalleryUrls);
  }

  // Find all distinct full-size upload images in post
  const fullImgs = [...new Set(
    [...(content.match(/https:\/\/liceulteoreticioncantacuzino\.ro\/wp\/wp-content\/uploads\/\d+\/\d+\/[^"'\s<>]+\.(jpe?g|png)/gi) || [])]
      .filter(u => !/-\d+x\d+\./.test(u))
  )];
  console.log('Full sized images (no dimensions in filename):', fullImgs.length, fullImgs);

  // Let's get article content paragraphs
  const entryContentMatch = content.match(/<div class="entry-content">([\s\S]*?)<\/div><!-- .entry-content -->/i);
  if (entryContentMatch) {
    const rawEntry = entryContentMatch[1];
    const pMatches = [...rawEntry.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
    const cleanParas = pMatches.map(p => cleanText(p[1])).filter(t => t.length > 10 && !t.includes('jQuery'));
    console.log('Clean entry-content paragraphs:', cleanParas);
  } else {
    console.log('Could not find .entry-content');
  }
}
