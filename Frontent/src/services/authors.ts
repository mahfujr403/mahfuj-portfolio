/**
 * The place of the site's owner in the author list. Two papers have a second
 * author with the same name. On both, the owner is the first of the two.
 */
export function ownerIndex(authors?: string[] | null) {
  return (authors ?? []).findIndex((author) => /^Md\.? Mahfujur Rahman$/.test(author));
}

export function ownerPosition(authors?: string[] | null) {
  const place = ownerIndex(authors) + 1;
  if (place === 0) return "";
  return `${place}${["st", "nd", "rd"][place - 1] ?? "th"} author`;
}
