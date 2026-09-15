const fs = require('fs');

const projects = JSON.parse(fs.readFileSync('./public/admin-data/projects.json', 'utf8'));

function getPathKey(path) {
  const last = path[path.length - 1];
  return typeof last === 'string' ? last : '';
}

function formatFieldLabel(key) {
  const translatedLabels = {
    linkText: 'Text afișat pentru link (ex: Vezi aici)',
    link: 'Link extern',
    image: 'Imagine',
  };
  return translatedLabels[key] || key;
}

function isLikelyUrlField(path, label) {
  const key = getPathKey(path).toLowerCase();
  const normalizedLabel = label.toLowerCase();
  if (
    key === 'slug' ||
    key.endsWith('slug') ||
    key === 'id' ||
    key.endsWith('id') ||
    key.endsWith('text') ||
    key.endsWith('title') ||
    key.endsWith('label') ||
    key.endsWith('name') ||
    key.endsWith('desc') ||
    key.endsWith('description') ||
    key === 'linktext' ||
    key === 'buttontext' ||
    normalizedLabel.includes('slug') ||
    normalizedLabel.includes('identificator') ||
    normalizedLabel.includes('text afișat') ||
    normalizedLabel.includes('text afisat') ||
    normalizedLabel.includes('etichetă') ||
    normalizedLabel.includes('eticheta') ||
    normalizedLabel.includes('titlu')
  ) {
    return false;
  }
  return /(url|href|link|image|cover|photo|avatar|logo|src|pdf)/i.test(`${key} ${label}`);
}

function isSafeAdminUrl(value) {
  const normalized = value.trim();
  if (normalized.length === 0 || normalized === '#') return true;
  if (normalized.startsWith('/') && !normalized.startsWith('//')) return true;
  try {
    const parsed = new URL(normalized);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function pathToId(path) {
  return path.join('.');
}

function collectInvalidUrlPaths(value, path = []) {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) => collectInvalidUrlPaths(item, [...path, index]));
  }
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, nestedValue]) => {
      const nextPath = [...path, key];
      if (typeof nestedValue === 'string' && isLikelyUrlField(nextPath, formatFieldLabel(key))) {
        return isSafeAdminUrl(nestedValue) ? [] : [pathToId(nextPath)];
      }
      return collectInvalidUrlPaths(nestedValue, nextPath);
    });
  }
  return [];
}

const invalid = collectInvalidUrlPaths(projects);
console.log('Invalid URL paths found:', invalid);
