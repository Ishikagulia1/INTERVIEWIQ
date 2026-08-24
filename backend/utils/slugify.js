/**
 * Converts a string into a URL-safe slug.
 * e.g. "Goldman Sachs" -> "goldman-sachs"
 * @param {string} text
 */
const slugify = (text) =>
  text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default slugify;
