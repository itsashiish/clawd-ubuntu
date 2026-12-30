/**
 * Seven more teams, for subjects the original has none for. Every hat, garment and accessory in them is samyin999's, and only
 * who wears what is new. All the teams together are what the wardrobe shows and what he dresses from.
 */
import { CREWS as ORIGINAL } from '../busy-clawd/hooks/crews'
import type { Crew } from '../busy-clawd/hooks/crews'

const MORE: Record<string, Crew> = {
  // He is the umpire, in the white coat.
  cricket: {
    name: 'Cricket match',
    him: { hat: 'straw', clothes: 'lab', accessory: 'moustache' },
    minis: [
      { hat: 'hard', clothes: 'football' },
      { hat: 'cap', clothes: 'football' },
      { hat: 'cap', clothes: 'football', accessory: 'shades' },
      { hat: 'headband', clothes: 'football' },
      { hat: 'straw', clothes: 'football', accessory: 'medal' },
    ],
  },
  gym: {
    name: 'Gym',
    him: { hat: 'headband', clothes: 'hero', accessory: 'medal' },
    minis: [
      { hat: 'headband', clothes: 'karate' },
      { hat: 'headphones', clothes: 'hoodie' },
      { hat: 'headband', clothes: 'heart' },
      { hat: 'cap', clothes: 'varsity' },
      { hat: 'headband', clothes: 'football', accessory: 'moustache' },
    ],
  },
  music: {
    name: 'The band',
    him: { hat: 'beret', clothes: 'tuxedo', accessory: 'shades' },
    minis: [
      { hat: 'headphones', clothes: 'hoodie' },
      { hat: 'bowler', clothes: 'waistcoat', accessory: 'moustache' },
      { hat: 'cowboy', clothes: 'heart' },
      { hat: 'headphones', clothes: 'varsity', accessory: 'shades' },
      { hat: 'bow', clothes: 'hawaii', accessory: 'hearts' },
    ],
  },
  coding: {
    name: 'Programmers',
    him: { hat: 'headphones', clothes: 'hoodie', accessory: 'glasses' },
    minis: [
      { hat: 'duck', clothes: 'hoodie' },
      { hat: 'beanie', clothes: 'heart', accessory: 'glasses' },
      { hat: 'headphones', clothes: 'pyjamas' },
      { hat: 'propeller', clothes: 'hoodie' },
      { hat: 'cap', clothes: 'waistcoat', accessory: 'badge' },
    ],
  },
  travel: {
    name: 'On holiday',
    him: { hat: 'straw', clothes: 'hawaii', accessory: 'shades' },
    minis: [
      { clothes: 'ring', accessory: 'snorkel' },
      { hat: 'umbrella', clothes: 'hawaii' },
      { hat: 'cap', clothes: 'raincoat', accessory: 'badge' },
      { hat: 'straw', clothes: 'melon' },
      { hat: 'headscarf', clothes: 'hawaii', accessory: 'shades' },
    ],
  },
  exams: {
    name: 'Exam week',
    him: { hat: 'graduate', clothes: 'gown', accessory: 'glasses' },
    minis: [
      { hat: 'books', clothes: 'waistcoat', accessory: 'glasses' },
      { hat: 'graduate', clothes: 'gown' },
      { hat: 'bulb', clothes: 'hoodie' },
      { hat: 'books', clothes: 'pyjamas' },
      { hat: 'headband', clothes: 'varsity', accessory: 'pencil' },
    ],
  },
  diwali: {
    name: 'Festival',
    him: { hat: 'flower', clothes: 'robe', accessory: 'medal' },
    minis: [
      { hat: 'bulb', clothes: 'waistcoat' },
      { hat: 'party', clothes: 'gift' },
      { hat: 'flower', clothes: 'robe' },
      { hat: 'bow', clothes: 'gift' },
      { hat: 'party', clothes: 'waistcoat', accessory: 'cheeks' },
    ],
  },
}
/** They stand in the original's own list, where those that people make themselves are put as well. */
export const CREWS: Record<string, Crew> = Object.assign(ORIGINAL, MORE)
