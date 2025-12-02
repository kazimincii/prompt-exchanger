/**
 * Turkish Text Utilities
 * 
 * Handles Turkish language detection and text normalization.
 * Ensures proper UTF-8 handling for Turkish characters.
 */

// Turkish-specific characters (both lowercase and uppercase)
const TURKISH_CHARS = 'çğıöşüÇĞİÖŞÜ';
const TURKISH_CHAR_REGEX = /[çğıöşüÇĞİÖŞÜ]/;

// Common Turkish words for language detection
const TURKISH_STOP_WORDS = new Set([
  // Articles and pronouns
  'bir', 'bu', 'şu', 'o', 'ben', 'sen', 'biz', 'siz', 'onlar',
  // Conjunctions
  've', 'veya', 'ama', 'fakat', 'ancak', 'çünkü', 'eğer', 'ya',
  // Prepositions
  'ile', 'için', 'gibi', 'kadar', 'göre', 'karşı', 'doğru',
  // Common verbs
  'var', 'yok', 'olan', 'olarak', 'oldu', 'olur', 'olmak',
  // Adverbs
  'daha', 'çok', 'en', 'az', 'biraz', 'oldukça', 'son', 'derece',
  // Question words
  'ne', 'nasıl', 'neden', 'niçin', 'nerede', 'kim', 'hangi',
  // Location words
  'önünde', 'arkasında', 'yanında', 'üzerinde', 'altında', 'içinde', 'dışında',
  // Time words
  'şimdi', 'sonra', 'önce', 'bugün', 'yarın', 'dün',
  // Common nouns
  'araba', 'araç', 'sahne', 'görüntü', 'renk', 'yol', 'sokak', 'şehir',
  'gece', 'gündüz', 'sabah', 'akşam', 'yağmur', 'kar', 'güneş',
  // Colors
  'kırmızı', 'mavi', 'yeşil', 'sarı', 'siyah', 'beyaz', 'mor', 'turuncu',
]);

/**
 * Normalizes Turkish text for consistent processing.
 * - Converts to Unicode NFC form
 * - Preserves Turkish characters
 * - Trims whitespace
 * 
 * @param text - The text to normalize
 * @returns Normalized text
 */
export function normalizeTurkish(text: string): string {
  if (!text) return '';
  
  // Normalize to NFC (Canonical Decomposition, followed by Canonical Composition)
  // This ensures consistent representation of characters like ş, ğ, etc.
  let normalized = text.normalize('NFC');
  
  // Trim whitespace
  normalized = normalized.trim();
  
  return normalized;
}

/**
 * Detects if text contains Turkish language content.
 * Uses two methods:
 * 1. Presence of Turkish-specific characters (ç, ğ, ı, ö, ş, ü)
 * 2. Presence of common Turkish words
 * 
 * @param text - The text to check
 * @returns true if Turkish content is detected
 */
export function isTurkish(text: string): boolean {
  if (!text) return false;
  
  // Normalize first for consistent detection
  const normalized = normalizeTurkish(text);
  
  // Method 1: Check for Turkish-specific characters
  if (TURKISH_CHAR_REGEX.test(normalized)) {
    return true;
  }
  
  // Method 2: Check for Turkish stop words
  const lowerText = normalized.toLowerCase();
  const words = lowerText.split(/\s+/);
  
  for (const word of words) {
    // Remove punctuation from word edges
    const cleanWord = word.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
    if (TURKISH_STOP_WORDS.has(cleanWord)) {
      return true;
    }
  }
  
  return false;
}

/**
 * Converts Turkish lowercase characters to their ASCII equivalents.
 * Useful for case-insensitive matching.
 * 
 * @param text - The text to convert
 * @returns Text with Turkish chars converted to ASCII
 */
export function turkishToAscii(text: string): string {
  if (!text) return '';
  
  const charMap: Record<string, string> = {
    'ç': 'c', 'Ç': 'C',
    'ğ': 'g', 'Ğ': 'G',
    'ı': 'i', 'İ': 'I',
    'ö': 'o', 'Ö': 'O',
    'ş': 's', 'Ş': 'S',
    'ü': 'u', 'Ü': 'U',
  };
  
  return text.replace(/[çğıöşüÇĞİÖŞÜ]/g, char => charMap[char] || char);
}

/**
 * Turkish-aware lowercase conversion.
 * Handles the special case of İ -> i and I -> ı
 * 
 * @param text - The text to convert
 * @returns Lowercase text with proper Turkish handling
 */
export function turkishToLower(text: string): string {
  if (!text) return '';
  
  // Turkish-specific lowercase mappings
  return text
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase();
}

/**
 * Turkish-aware uppercase conversion.
 * Handles the special case of i -> İ and ı -> I
 * 
 * @param text - The text to convert
 * @returns Uppercase text with proper Turkish handling
 */
export function turkishToUpper(text: string): string {
  if (!text) return '';
  
  // Turkish-specific uppercase mappings
  return text
    .replace(/i/g, 'İ')
    .replace(/ı/g, 'I')
    .toUpperCase();
}

/**
 * Checks if a character is a Turkish-specific character.
 * 
 * @param char - Single character to check
 * @returns true if it's a Turkish-specific character
 */
export function isTurkishChar(char: string): boolean {
  return TURKISH_CHARS.includes(char);
}

/**
 * Gets all Turkish characters found in text.
 * 
 * @param text - The text to scan
 * @returns Array of Turkish characters found
 */
export function getTurkishChars(text: string): string[] {
  if (!text) return [];
  
  const found: string[] = [];
  for (const char of text) {
    if (isTurkishChar(char) && !found.includes(char)) {
      found.push(char);
    }
  }
  return found;
}

// Export constants for testing
export { TURKISH_CHARS, TURKISH_CHAR_REGEX, TURKISH_STOP_WORDS };
