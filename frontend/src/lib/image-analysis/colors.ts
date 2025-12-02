/**
 * Color Labeling Module for Image Analysis
 * 
 * Provides deterministic color-to-label mapping without random wording.
 * 
 * @module image-analysis/colors
 */

/**
 * Color label mapping - deterministic hex to label conversion.
 * Uses predefined ranges for consistent labeling.
 */
const COLOR_LABELS: Record<string, string> = {
  // Reds
  '#FF0000': 'pure red',
  '#DC143C': 'crimson',
  '#B22222': 'firebrick',
  '#8B0000': 'dark red',
  '#FF6347': 'tomato',
  '#FF4500': 'orange red',
  '#CD5C5C': 'indian red',
  '#F08080': 'light coral',
  
  // Oranges
  '#FFA500': 'orange',
  '#FF8C00': 'dark orange',
  '#FF7F50': 'coral',
  '#E9967A': 'dark salmon',
  '#FA8072': 'salmon',
  
  // Yellows
  '#FFFF00': 'yellow',
  '#FFD700': 'gold',
  '#FFA07A': 'light salmon',
  '#FFDAB9': 'peach puff',
  '#FFE4B5': 'moccasin',
  '#FFEFD5': 'papaya whip',
  
  // Greens
  '#00FF00': 'lime',
  '#008000': 'green',
  '#006400': 'dark green',
  '#228B22': 'forest green',
  '#32CD32': 'lime green',
  '#90EE90': 'light green',
  '#98FB98': 'pale green',
  '#00FA9A': 'medium spring green',
  '#2E8B57': 'sea green',
  '#3CB371': 'medium sea green',
  '#20B2AA': 'light sea green',
  '#008B8B': 'dark cyan',
  '#008080': 'teal',
  
  // Blues
  '#0000FF': 'blue',
  '#000080': 'navy',
  '#00008B': 'dark blue',
  '#0000CD': 'medium blue',
  '#4169E1': 'royal blue',
  '#4682B4': 'steel blue',
  '#1E90FF': 'dodger blue',
  '#00BFFF': 'deep sky blue',
  '#87CEEB': 'sky blue',
  '#87CEFA': 'light sky blue',
  '#ADD8E6': 'light blue',
  '#B0E0E6': 'powder blue',
  '#00CED1': 'dark turquoise',
  '#40E0D0': 'turquoise',
  '#48D1CC': 'medium turquoise',
  '#00FFFF': 'cyan',
  '#E0FFFF': 'light cyan',

  // Purples
  '#800080': 'purple',
  '#8B008B': 'dark magenta',
  '#9400D3': 'dark violet',
  '#9932CC': 'dark orchid',
  '#BA55D3': 'medium orchid',
  '#DA70D6': 'orchid',
  '#EE82EE': 'violet',
  '#FF00FF': 'magenta',
  '#DDA0DD': 'plum',
  '#D8BFD8': 'thistle',
  '#E6E6FA': 'lavender',
  '#4B0082': 'indigo',
  '#6A5ACD': 'slate blue',
  '#7B68EE': 'medium slate blue',
  '#8A2BE2': 'blue violet',
  
  // Pinks
  '#FFC0CB': 'pink',
  '#FFB6C1': 'light pink',
  '#FF69B4': 'hot pink',
  '#FF1493': 'deep pink',
  '#DB7093': 'pale violet red',
  '#C71585': 'medium violet red',
  
  // Browns
  '#A52A2A': 'brown',
  '#8B4513': 'saddle brown',
  '#A0522D': 'sienna',
  '#D2691E': 'chocolate',
  '#CD853F': 'peru',
  '#DEB887': 'burlywood',
  '#F4A460': 'sandy brown',
  '#D2B48C': 'tan',
  '#BC8F8F': 'rosy brown',
  
  // Grays
  '#808080': 'gray',
  '#A9A9A9': 'dark gray',
  '#C0C0C0': 'silver',
  '#D3D3D3': 'light gray',
  '#DCDCDC': 'gainsboro',
  '#F5F5F5': 'white smoke',
  '#696969': 'dim gray',
  '#778899': 'light slate gray',
  '#708090': 'slate gray',
  '#2F4F4F': 'dark slate gray',
  
  // Black and White
  '#000000': 'black',
  '#FFFFFF': 'white',
  '#FFFAFA': 'snow',
  '#F0FFF0': 'honeydew',
  '#F5FFFA': 'mint cream',
  '#F0FFFF': 'azure',
  '#F0F8FF': 'alice blue',
  '#FFF8DC': 'cornsilk',
  '#FFFAF0': 'floral white',
  '#FFF5EE': 'seashell',
  '#FFFFF0': 'ivory',
  '#FAFAD2': 'light goldenrod yellow',
  '#FFFFE0': 'light yellow',
  '#F5F5DC': 'beige',
  '#FAF0E6': 'linen',
  '#FDF5E6': 'old lace',
  '#FAEBD7': 'antique white'
};

/**
 * Converts a hex color to RGB values.
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const normalized = hex.replace('#', '').toUpperCase();
  
  if (normalized.length !== 6) {
    return null;
  }
  
  const r = parseInt(normalized.substring(0, 2), 16);
  const g = parseInt(normalized.substring(2, 4), 16);
  const b = parseInt(normalized.substring(4, 6), 16);
  
  if (isNaN(r) || isNaN(g) || isNaN(b)) {
    return null;
  }
  
  return { r, g, b };
}

/**
 * Calculates color distance using Euclidean distance in RGB space.
 */
function colorDistance(
  c1: { r: number; g: number; b: number },
  c2: { r: number; g: number; b: number }
): number {
  return Math.sqrt(
    Math.pow(c1.r - c2.r, 2) +
    Math.pow(c1.g - c2.g, 2) +
    Math.pow(c1.b - c2.b, 2)
  );
}


/**
 * Gets a deterministic label for a hex color.
 * Uses exact match first, then finds closest named color.
 * 
 * @param hex - The hex color code (with or without #)
 * @returns The color label
 * 
 * @example
 * getColorLabel('#FF0000') // 'pure red'
 * getColorLabel('FF0000') // 'pure red'
 */
export function getColorLabel(hex: string): string {
  // Normalize hex format
  const normalized = hex.startsWith('#') ? hex.toUpperCase() : `#${hex.toUpperCase()}`;
  
  // Check for exact match
  if (COLOR_LABELS[normalized]) {
    return COLOR_LABELS[normalized];
  }
  
  // Find closest color
  const inputRgb = hexToRgb(normalized);
  if (!inputRgb) {
    return 'unknown color';
  }
  
  let closestLabel = 'unknown color';
  let minDistance = Infinity;
  
  for (const [labelHex, label] of Object.entries(COLOR_LABELS)) {
    const labelRgb = hexToRgb(labelHex);
    if (!labelRgb) continue;
    
    const distance = colorDistance(inputRgb, labelRgb);
    if (distance < minDistance) {
      minDistance = distance;
      closestLabel = label;
    }
  }
  
  return closestLabel;
}

/**
 * Gets labels for an array of hex colors.
 * 
 * @param hexColors - Array of hex color codes
 * @returns Array of color labels
 */
export function getColorLabels(hexColors: string[]): string[] {
  return hexColors.map(getColorLabel);
}

/**
 * Determines the dominant color category from a palette.
 * 
 * @param hexColors - Array of hex color codes
 * @returns The dominant color category
 */
export function getDominantColorCategory(hexColors: string[]): string {
  if (hexColors.length === 0) {
    return 'neutral';
  }
  
  const categories: Record<string, number> = {
    warm: 0,
    cool: 0,
    neutral: 0
  };
  
  for (const hex of hexColors) {
    const rgb = hexToRgb(hex);
    if (!rgb) continue;
    
    // Classify based on RGB values
    if (rgb.r > rgb.b && rgb.r > 128) {
      categories.warm++;
    } else if (rgb.b > rgb.r && rgb.b > 128) {
      categories.cool++;
    } else {
      categories.neutral++;
    }
  }
  
  // Return dominant category
  if (categories.warm >= categories.cool && categories.warm >= categories.neutral) {
    return 'warm';
  } else if (categories.cool >= categories.neutral) {
    return 'cool';
  }
  return 'neutral';
}

/**
 * Formats a color palette for display.
 * 
 * @param hexColors - Array of hex color codes
 * @returns Formatted string of color labels
 */
export function formatPalette(hexColors: string[]): string {
  const labels = getColorLabels(hexColors);
  return labels.join(', ');
}
