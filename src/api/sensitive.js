const KEY = 'sensitive_words'

const DEFAULT_WORDS = ['代考', '刷单', '加微信', '私聊', '兼职日结', '贷款', '赌博', '色情']

export function getWords() {
  const s = localStorage.getItem(KEY)
  try {
    return s ? JSON.parse(s) : [...DEFAULT_WORDS]
  } catch (e) {
    return [...DEFAULT_WORDS]
  }
}

export function saveWords(words) {
  localStorage.setItem(KEY, JSON.stringify(words))
}

/** 返回文本中命中的敏感词数组 */
export function findSensitive(text = '') {
  const words = getWords()
  return words.filter(w => w && text.includes(w))
}
