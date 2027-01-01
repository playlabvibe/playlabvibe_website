import { describe, expect, it } from 'vitest'
import { contactSchema } from '@/pages/contact/ContactPage'

describe('contactSchema validation', () => {
  it('accepts valid contact submission payload', () => {
    const result = contactSchema.safeParse({
      full_name: 'Jordan Lee',
      email: 'jordan@example.com',
      company: 'Acme Labs',
      project_type: 'Web Application',
      budget_range: '$15,000 – $35,000',
      message: 'We want to build an internal analytics web platform.',
      website: '',
    })
    expect(result.success).toBe(true)
  })

  it('rejects invalid email and short message', () => {
    const result = contactSchema.safeParse({
      full_name: 'J',
      email: 'not-an-email',
      project_type: 'Web Application',
      message: 'Too short',
      website: '',
    })
    expect(result.success).toBe(false)
    if (!result.success) {
      const fields = result.error.issues.map((i) => i.path[0])
      expect(fields).toContain('full_name')
      expect(fields).toContain('email')
      expect(fields).toContain('message')
    }
  })

  it('rejects non-empty honeypot field', () => {
    const result = contactSchema.safeParse({
      full_name: 'Bot Name',
      email: 'bot@spam.example',
      project_type: 'Web Application',
      message: 'Spam message long enough to pass length check.',
      website: 'https://spam.example',
    })
    expect(result.success).toBe(false)
  })
})
