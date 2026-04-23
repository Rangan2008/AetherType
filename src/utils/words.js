// Dictionary of common words
export const DICTIONARY = [
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "I",
  "it", "for", "not", "on", "with", "he", "as", "you", "do", "at",
  "this", "but", "his", "by", "from", "they", "we", "say", "her", "she",
  "or", "an", "will", "my", "one", "all", "would", "there", "their", "what",
  "so", "up", "out", "if", "about", "who", "get", "which", "go", "me",
  "when", "make", "can", "like", "time", "no", "just", "him", "know", "take",
  "people", "into", "year", "your", "good", "some", "could", "them", "see", "other",
  "than", "then", "now", "look", "only", "come", "its", "over", "think", "also",
  "back", "after", "use", "two", "how", "our", "work", "first", "well", "way",
  "even", "new", "want", "because", "any", "these", "give", "day", "most", "us",
  "today", "doing", "feeling", "fine", "hello", "world", "system", "online", "virtual",
  "reality", "hologram", "interface", "gesture", "typing", "smart", "input", "control",
  "going", "are", "is", "am", "was", "were", "been", "has", "had", "doing",
  "yes", "no", "ok", "okay", "thanks", "thank", "please", "sorry", "love"
];

// Bigram Model for next-word prediction
const BIGRAM_MODEL = {
  "how": ["are", "is", "to"],
  "are": ["you", "we", "they"],
  "i": ["am", "have", "want", "think", "will"],
  "you": ["are", "can", "have", "want"],
  "what": ["is", "are", "do"],
  "we": ["are", "have", "can", "will"],
  "they": ["are", "have", "can"],
  "hello": ["world", "there"],
  "to": ["be", "do", "go", "make", "see"],
  "in": ["the", "a"],
  "on": ["the", "a"],
  "at": ["the", "a"],
  "have": ["a", "to", "been"],
  "for": ["the", "a", "you"],
  "do": ["you", "not"],
  "it": ["is", "was", "will"],
  "is": ["a", "the", "not"],
  "am": ["going", "doing", "fine", "good"]
};

// Levenshtein Distance implementation
export const levenshteinDistance = (a, b) => {
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const matrix = [];

  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          Math.min(
            matrix[i][j - 1] + 1, // insertion
            matrix[i - 1][j] + 1  // deletion
          )
        );
      }
    }
  }

  return matrix[b.length][a.length];
};

// Autocorrect Engine
export const autoCorrect = (word) => {
  if (!word || word.length <= 2) return word; // Ignore very short words
  
  const lowerWord = word.toLowerCase();
  
  // If it's already a valid word, do nothing
  if (DICTIONARY.includes(lowerWord)) {
    return word;
  }

  let bestMatch = lowerWord;
  let minDistance = Infinity;

  // Find the closest match
  for (const dictWord of DICTIONARY) {
    // Only compare words of similar length to optimize
    if (Math.abs(dictWord.length - lowerWord.length) <= 2) {
      const distance = levenshteinDistance(lowerWord, dictWord);
      if (distance < minDistance) {
        minDistance = distance;
        bestMatch = dictWord;
      }
    }
  }

  // Only correct if edit distance is reasonable (e.g. 1 or 2 mistakes)
  if (minDistance <= 2) {
    // Preserve original capitalization if needed
    if (word[0] === word[0].toUpperCase()) {
      return bestMatch.charAt(0).toUpperCase() + bestMatch.slice(1);
    }
    return bestMatch;
  }

  return word;
};

// Get Smart Suggestions
export const getSuggestions = (currentText) => {
  if (!currentText) {
    return ["how", "I", "what", "hello", "the"];
  }

  const isEndingInSpace = currentText.endsWith(" ");
  const words = currentText.trimEnd().split(/\s+/);
  const lastWord = words.length > 0 ? words[words.length - 1].toLowerCase() : "";

  // 1. Next Word Prediction (Smart Bigram)
  if (isEndingInSpace || !lastWord) {
    if (lastWord && BIGRAM_MODEL[lastWord]) {
      // Suggest based on bigram
      return BIGRAM_MODEL[lastWord];
    }
    // Default next words
    return ["the", "a", "is", "to", "and"];
  }

  // 2. Current Word Completion & Correction
  const matches = [];
  
  for (const dictWord of DICTIONARY) {
    if (dictWord === lastWord) continue;
    
    // Prefix match (highest priority for suggestion)
    if (dictWord.startsWith(lastWord)) {
      matches.push({ word: dictWord, distance: 0 });
    } else if (lastWord.length > 2) {
      // Levenshtein prediction (what they might actually mean)
      if (Math.abs(dictWord.length - lastWord.length) <= 2) {
        const dist = levenshteinDistance(lastWord, dictWord);
        if (dist <= 2) {
          matches.push({ word: dictWord, distance: dist });
        }
      }
    }
  }

  // Sort by prefix match first (distance 0), then by edit distance
  matches.sort((a, b) => a.distance - b.distance);
  
  // Return top 5 unique text words
  const uniqueWords = [...new Set(matches.map(m => m.word))];
  return uniqueWords.slice(0, 5);
};
