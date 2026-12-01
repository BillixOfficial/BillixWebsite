import { getCategories, getGlossary, getTools, getVideos, getAllArticles } from '@/lib/content'
import { states } from '@/content/states'

/**
 * Counts of published Billix education, computed from the content itself so the
 * numbers shown to organizations are always accurate.
 */
export function educationInventory() {
  return {
    categories: getCategories().length,
    stateGuides: states.filter((s) => s.guidePublished).length,
    glossaryTerms: getGlossary().length,
    publishedVideos: getVideos().filter((v) => v.youtubeId).length,
    articles: getAllArticles().length,
    tools: getTools().filter((t) => t.status === 'available').length,
  }
}
