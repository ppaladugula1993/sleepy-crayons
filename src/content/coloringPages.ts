// Bundled coloring pages (A5 Coloring). Images need static requires, so each file is registered here.
import type { ImageSourcePropType } from 'react-native';

import pages from './coloringPages.json';

export type ColoringCategory = 'animals' | 'vehicles' | 'fantasy' | 'nature' | 'food';

export interface ColoringPage {
  id: string;
  title: string;
  category: string;
  file: string;
  ages: 'both' | 'little' | 'big';
}

export const COLORING_CATEGORIES: { key: ColoringCategory; title: string }[] = [
  { key: 'animals', title: 'Animals' },
  { key: 'vehicles', title: 'Vehicles' },
  { key: 'fantasy', title: 'Fantasy' },
  { key: 'nature', title: 'Nature' },
  { key: 'food', title: 'Food' },
];

const FILES: Record<string, ImageSourcePropType> = {
  cat: require('../../assets/coloring/cat.png'),
  car: require('../../assets/coloring/car.png'),
  fish: require('../../assets/coloring/fish.png'),
  dog: require('../../assets/coloring/dog.png'),
  train: require('../../assets/coloring/train.png'),
  castle: require('../../assets/coloring/castle.png'),
  flower: require('../../assets/coloring/flower.png'),
  apple: require('../../assets/coloring/apple.png'),
  bunny: require('../../assets/coloring/bunny.png'),
  boat: require('../../assets/coloring/boat.png'),
  crown: require('../../assets/coloring/crown.png'),
  tree: require('../../assets/coloring/tree.png'),
  cupcake: require('../../assets/coloring/cupcake.png'),
  owl: require('../../assets/coloring/owl.png'),
  airplane: require('../../assets/coloring/airplane.png'),
  robot: require('../../assets/coloring/robot.png'),
  butterfly: require('../../assets/coloring/butterfly.png'),
  icecream: require('../../assets/coloring/icecream.png'),
  turtle: require('../../assets/coloring/turtle.png'),
  rocket: require('../../assets/coloring/rocket.png'),
  rainbow: require('../../assets/coloring/rainbow.png'),
  mushroom: require('../../assets/coloring/mushroom.png'),
  pizza: require('../../assets/coloring/pizza.png'),
  snail: require('../../assets/coloring/snail.png'),
  bus: require('../../assets/coloring/bus.png'),
  unicorn: require('../../assets/coloring/unicorn.png'),
  house: require('../../assets/coloring/house.png'),
  banana: require('../../assets/coloring/banana.png'),
  whale: require('../../assets/coloring/whale.png'),
  bird: require('../../assets/coloring/bird.png'),
  lion: require('../../assets/coloring/lion.png'),
};

export const COLORING_PAGES: ColoringPage[] = pages.filter((p): p is ColoringPage => p.ages === 'both' || p.ages === 'little' || p.ages === 'big');

// Page by id.
export function getColoringPage(id: string): ColoringPage | undefined {
  return COLORING_PAGES.find((p) => p.id === id);
}

// Image source for a page's line art.
export function coloringSource(page: ColoringPage): ImageSourcePropType | undefined {
  return FILES[page.file];
}

// Pages for a category visible in an age mode.
export function pagesFor(category: ColoringCategory, ageMode: 'little' | 'big'): ColoringPage[] {
  return COLORING_PAGES.filter((p) => p.category === category && (p.ages === 'both' || p.ages === ageMode));
}
