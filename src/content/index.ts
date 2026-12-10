import { Array, Option, pipe } from 'effect'

import { foundationsArticle } from './01-foundations'
import { constructionArticle } from './02-construction'
import { verificationArticle } from './03-verification'
import { securityArticle } from './04-security-performance'
import type { Article } from './types'

export { Article, Block, Section } from './types'
export type { Block as BlockType, Section as SectionType } from './types'

export const allArticles: ReadonlyArray<Article> = [
  foundationsArticle,
  constructionArticle,
  verificationArticle,
  securityArticle,
]

export const findArticle = (slug: string): Option.Option<Article> =>
  pipe(
    allArticles,
    Array.findFirst((article) => article.slug === slug),
  )
