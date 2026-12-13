import { createIcons, icons } from 'lucide';

export function refreshIcons(root = document) {
  createIcons({
    icons,
    root
  });
}
