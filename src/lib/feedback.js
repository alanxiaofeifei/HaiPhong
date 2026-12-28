export const feedbackKinds = ['suggestion', 'correction', 'new', 'praise'];
export const maxContent = 500;
export const maxNickname = 40;

export function feedbackProblem({ kind, content, nickname = '', placeId = '' }, places) {
  if (!feedbackKinds.includes(kind) || typeof content !== 'string' || typeof nickname !== 'string'
    || typeof placeId !== 'string' || (placeId && (kind !== 'correction' || !places.has(placeId)))
    || [content, nickname].some(value => /[\0\p{Cs}]/u.test(value))) return 'invalid';
  if (!content.trim()) return 'empty';
  if ([...content].length > maxContent) return 'tooLong';
  if ([...nickname].length > maxNickname) return 'nicknameLong';
}
