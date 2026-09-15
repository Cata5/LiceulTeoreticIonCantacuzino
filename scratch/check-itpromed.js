const fs = require('fs');

const content = fs.readFileSync('C:/Users/Cata/.gemini/antigravity-ide/brain/dab9910b-063d-483c-8ac0-86a01deaef4f/.system_generated/steps/5/content.md', 'utf8');

// Find all Divi modules in ITProMed
const modules = [...content.matchAll(/class="([^"]*et_pb_[^"]*)"/gi)].map(m => m[1]);
console.log('Divi module classes found:', [...new Set(modules)]);

// Check for toggles, accordions, blurbs, testimonials, gallery, etc.
const toggleMatches = [...content.matchAll(/<div class="[^"]*et_pb_toggle_content[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)];
console.log('Toggle contents:', toggleMatches.length);

// Check all divs with text
const textMatches = [...content.matchAll(/<div class="et_pb_text_inner">([\s\S]*?)<\/div>/gi)];
console.log('Text inner count:', textMatches.length);
textMatches.forEach((m, idx) => {
  console.log(`[Text ${idx}]:`, m[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 150));
});

// Check for galleries in ITProMed
const galleryMatches = [...content.matchAll(/class="[^"]*et_pb_gallery[^"]*"[\s\S]*?<\/div>\s*<\/div>/gi)];
console.log('Gallery matches in ITProMed:', galleryMatches.length);

// Let's also check all image links in ITProMed
const imgA = [...content.matchAll(/<a[^>]+href="([^"]+\.(?:jpg|jpeg|png))"[^>]*>/gi)].map(m => m[1]);
console.log('Images in <a> tags:', imgA.length, [...new Set(imgA)]);
