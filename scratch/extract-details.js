const fs = require('fs');

for (const [name, step] of [['3R-CODE', 4], ['ITProMed', 5]]) {
  const content = fs.readFileSync(`C:/Users/Cata/.gemini/antigravity-ide/brain/dab9910b-063d-483c-8ac0-86a01deaef4f/.system_generated/steps/${step}/content.md`, 'utf8');
  console.log('=== ' + name + ' ===');
  const title = (content.match(/<title>([\s\S]*?)<\/title>/i) || [])[1];
  console.log('TITLE:', title);

  // Gallery items specifically in divi / wp galleries
  // Look for gallery items or images
  const matches = [...new Set(content.match(/https:\/\/liceulteoreticioncantacuzino\.ro\/wp\/wp-content\/uploads\/[^\s"'<>)]+/g) || [])];
  // Filter only images (jpg, jpeg, png, webp)
  const imgFiles = matches.filter(url => /\.(jpe?g|png|webp)/i.test(url) && !url.includes('logo'));
  console.log('Images count:', imgFiles.length);
  imgFiles.forEach(url => console.log('  ' + url));
}
