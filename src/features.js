export const ALL_TAGS = ['Spicy', 'Sweet', "Chef's Recommend"]

// Pure function: filters menu items that contain ALL ticked dietary tags
export function filterByDietaryTags(items, selectedTags) {
  if (!Array.isArray(selectedTags) || selectedTags.length === 0) {
    return items
  }
  return items.filter((item) =>
    selectedTags.every((tag) => Array.isArray(item.tags) && item.tags.includes(tag))
  )
}