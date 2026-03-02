/**
 * Extract the first image URL from HTML content
 * @param html - HTML string to search for images
 * @returns Image URL or null if no image found
 */
export function extractFirstImage(html: string | null): string | null {
  if (!html) return null;

  // Try to find img tags
  const imgMatch = html.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
  if (imgMatch && imgMatch[1]) {
    return imgMatch[1];
  }

  // Try to find background images in style attributes
  const bgMatch = html.match(/background-image:\s*url\(['"]?([^'"()]+)['"]?\)/i);
  if (bgMatch && bgMatch[1]) {
    return bgMatch[1];
  }

  return null;
}

/**
 * Generate a gradient placeholder image URL
 * @param seed - Seed for consistent gradient generation
 * @returns Gradient CSS string
 */
export function generateGradientPlaceholder(seed: string): string {
  // Use the seed to generate consistent colors
  const hash = seed.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  const hue1 = Math.abs(hash) % 360;
  const hue2 = (hue1 + 60) % 360;
  
  return `linear-gradient(135deg, hsl(${hue1}, 70%, 85%), hsl(${hue2}, 70%, 85%))`;
}

