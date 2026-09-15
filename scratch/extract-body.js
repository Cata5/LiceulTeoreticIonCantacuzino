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
  
  const mainMatch = content.match(/<div id="main-content">([\s\S]*?)<\/div><!-- #main-content -->/i)
    || content.match(/<article[\s\S]*?>([\s\S]*?)<\/article>/i);

  if (mainMatch) {
    // Find all text modules or paragraphs
    const textModules = [...mainMatch[1].matchAll(/<div class="[^"]*et_pb_text_inner[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)];
    if (textModules.length > 0) {
      console.log('Divi Text Modules:');
      textModules.forEach((m, idx) => {
        const text = cleanText(m[1]);
        if (text.length > 20) {
          console.log(`[Mod ${idx}]:`, text);
        }
      });
    } else {
      console.log('No et_pb_text_inner found. All paragraphs:');
      const pMatches = [...mainMatch[1].matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)];
      pMatches.forEach((p, idx) => {
        const text = cleanText(p[1]);
        if (text.length > 20 && !text.includes('jQuery')) {
          console.log(`[P ${idx}]:`, text);
        }
      });
    }
  }
}
