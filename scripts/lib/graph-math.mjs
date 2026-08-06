export function uniqueAuthorCount(authorIds) {
  return new Set(authorIds).size;
}

export function unorderedPairCount(authorIds) {
  const authorCount = uniqueAuthorCount(authorIds);
  return (authorCount * (authorCount - 1)) / 2;
}

export function fractionalPairContribution(authorIds) {
  const pairCount = unorderedPairCount(authorIds);
  return pairCount === 0 ? 0 : 1 / pairCount;
}

export function isLargeTeam(authorIds, threshold) {
  return uniqueAuthorCount(authorIds) >= threshold;
}
