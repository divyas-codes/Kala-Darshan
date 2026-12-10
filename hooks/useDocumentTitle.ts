import { useEffect } from 'react';

function setMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let tag = document.querySelector<HTMLMetaElement>(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

/**
 * Updates page document title, meta description, and Open Graph tags per route for accessibility & SEO.
 */
export function useDocumentTitle(title: string, description?: string) {
  useEffect(() => {
    const fullTitle = `${title} | Kaladarshan`;
    document.title = fullTitle;

    setMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', 'Kaladarshan');
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);

    if (description) {
      setMetaTag('meta[name="description"]', 'name', 'description', description);
      setMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    }
  }, [title, description]);
}
