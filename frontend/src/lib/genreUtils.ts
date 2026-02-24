import { Genre } from '../backend';

export function genreLabel(genre: Genre | string): string {
  const map: Record<string, string> = {
    [Genre.fantasy]: 'Fantasy',
    [Genre.romance]: 'Romance',
    [Genre.mystery]: 'Mystery',
    [Genre.scifi]: 'Sci-Fi',
    [Genre.nonFiction]: 'Non-Fiction',
    [Genre.horror]: 'Horror',
    [Genre.historical]: 'Historical',
  };
  return map[genre as string] ?? genre;
}
