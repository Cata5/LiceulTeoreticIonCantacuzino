const DISALLOWED_QUERY_CHARACTERS = /[<>"'`]/g;
const MULTIPLE_WHITESPACE = /\s+/g;
const NEWS_QUERY_MAX_LENGTH = 80;

export function sanitizeNewsQuery(value: string) {
  return value
    .slice(0, NEWS_QUERY_MAX_LENGTH)
    .replace(DISALLOWED_QUERY_CHARACTERS, "")
    .replace(MULTIPLE_WHITESPACE, " ")
    .trim();
}

export function sanitizeNewsCategory(value: string | null | undefined, categories: string[]) {
  if (!value || value === "toate") {
    return "toate";
  }

  return categories.includes(value) ? value : "toate";
}
