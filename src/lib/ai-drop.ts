// src/lib/ai-drop.ts
import { prisma } from './prisma'
import type { User } from '@/generated/prisma/client'

// Later this function will actually call an LLM / external AI API.
// For now, it just generates a structured Drop based on the user's profile.
export async function generateDropForUserProfile(user: User) {
  const now = new Date()

  const role = user.role ?? 'general tech person'
  const level = user.understandingLevel ?? 'intermediate'

  // Simple interest parsing from comma-separated string
  const interestsRaw = user.interests ?? ''
  const interests = interestsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const mainInterest = interests[0] ?? 'AI & modern software'

  // Very simple synthetic “AI” generation for now
  const topic = mainInterest
  const forContext = user.role ?? 'any'

  const baseTitle = `A ${level} breakdown of ${topic}`
  const slug = [
    'drop',
    topic.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    now.getTime().toString(36),
  ]
    .join('-')
    .replace(/-+/g, '-')

  const summary = `A focused explanation of ${topic} tailored for a ${role}, so you can actually use it in your work instead of just hearing the buzzwords.`
  const whyItMatters = `Because as a ${role}, understanding ${topic} lets you make better product and career decisions instead of chasing every new tool blindly.`
  const analogy = `${topic} is like upgrading from a manual toolkit to a power tool set: you still need to know what you are building, but everything moves faster once you understand how to use it.`
  const example = `Imagine you are working on a project and need to make a call: do we adopt this new ${topic} trend or ignore it? This drop gives you enough context and examples to make that decision without drowning in long threads and papers.`
  const takeaway = `Do not try to learn every tool. Understand the core idea behind ${topic}, then pick one thing to test in a real project this week.`

  const drop = await prisma.drop.create({
    data: {
      slug,
      title: baseTitle,
      summary,
      whyItMatters,
      analogy,
      example,
      takeaway,
      topic,
      level,
      forContext,
      publishedAt: now,
    },
  })

  return drop
}
