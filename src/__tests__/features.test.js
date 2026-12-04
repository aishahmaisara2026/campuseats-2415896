import { describe, it, expect } from 'vitest'
import { filterByDietaryTags } from '../features.js'

const sampleMenu = [
  { id: '1', name: 'Nasi Lemak', tags: ['Spicy', "Chef's Recommend"] },
  { id: '2', name: 'Teh Tarik', tags: ['Sweet'] },
  { id: '3', name: 'Plain Water' }, // edge case: item with no tags property
]

describe('filterByDietaryTags', () => {
  it('returns all items when no tags are ticked', () => {
    expect(filterByDietaryTags(sampleMenu, [])).toHaveLength(3)
  })

  it('filters items matching one ticked tag', () => {
    const result = filterByDietaryTags(sampleMenu, ['Sweet'])
    expect(result.map((i) => i.name)).toEqual(['Teh Tarik'])
  })

  it('filters items matching all ticked tags (two tags) and ignores items without tags', () => {
    const result = filterByDietaryTags(sampleMenu, ['Spicy', "Chef's Recommend"])
    expect(result.map((i) => i.name)).toEqual(['Nasi Lemak'])
  })
})