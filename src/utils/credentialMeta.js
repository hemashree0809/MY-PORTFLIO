/**
 * Shared helpers for normalizing, encoding, and validating credential records
 * across Supabase `items` rows and local `portfolioData.js` defaults.
 */

export const CERTIFICATE_CATEGORIES = [
  'Programming & DSA',
  'AI & Machine Learning',
  'Web Development',
  'Cloud Computing',
  'Cybersecurity',
  'Other'
]

const META_DELIMITER = ' ||META::'

/**
 * Rejects generic organization root URLs (e.g. scaler.com, ibm.com, coursera.org)
 * so VERIFY CREDENTIAL only appears for actual individual credential links.
 */
export function isValidVerificationUrl(url) {
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed || trimmed === '#') return false
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`)
    const path = parsed.pathname.replace(/\/+$/, '')
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase()
    const genericRoots = ['scaler.com', 'ibm.com', 'coursera.org', 'udemy.com']
    if (genericRoots.includes(host) && !path) return false
    return true
  } catch {
    return false
  }
}

/**
 * Encodes extended metadata into the existing `subtitle` column so all fields
 * persist in Supabase without requiring immediate DDL changes.
 */
export function encodeRecordSubtitle(displaySubtitle, meta = {}) {
  const cleanSub = (displaySubtitle || '').trim()
  const compact = Object.fromEntries(
    Object.entries(meta).filter(([, v]) => v !== undefined && v !== null && v !== '')
  )
  if (Object.keys(compact).length === 0) return cleanSub
  return `${cleanSub}${META_DELIMITER}${JSON.stringify(compact)}`
}

/**
 * Parses a raw `items` row (or default object) into a normalized record.
 */
export function parseCredentialItem(item) {
  if (!item) return null
  let displaySubtitle = item.subtitle || ''
  let meta = {}

  if (typeof displaySubtitle === 'string' && displaySubtitle.includes(META_DELIMITER)) {
    const idx = displaySubtitle.indexOf(META_DELIMITER)
    const rawJson = displaySubtitle.slice(idx + META_DELIMITER.length)
    displaySubtitle = displaySubtitle.slice(0, idx).trim()
    try {
      meta = JSON.parse(rawJson)
    } catch {
      meta = {}
    }
  }

  const recordType =
    meta.recordType ||
    (item.kind === 'hackathon' || item.kind === 'research' ? item.kind : 'certificate')

  return {
    ...item,
    recordType,
    subtitle: displaySubtitle,
    issuer: item.issuer || meta.issuer || displaySubtitle,
    issueDate: item.issueDate || meta.issueDate || item.year || '',
    category: item.category || meta.category || 'Other',
    pdfUrl: item.pdfUrl || meta.pdfUrl || '',
    verifyUrl: item.verifyUrl || meta.verifyUrl || item.link || '',
    credentialId: item.credentialId || meta.credentialId || '',
    isFeatured: item.isFeatured !== undefined ? Boolean(item.isFeatured) : Boolean(meta.isFeatured),
    featuredOrder: Number(item.featuredOrder ?? meta.featuredOrder ?? 99),
    isPublished: item.isPublished !== undefined ? Boolean(item.isPublished) : meta.isPublished !== false,
    // Hackathon & Research optional fields
    organization: item.organization || meta.organization || displaySubtitle,
    eventDate: item.eventDate || meta.eventDate || item.year || '',
    role: item.role || meta.role || '',
    projectTitle: item.projectTitle || meta.projectTitle || '',
    achievement: item.achievement || meta.achievement || '',
    paperTitle: item.paperTitle || meta.paperTitle || '',
    presentationDetails: item.presentationDetails || meta.presentationDetails || '',
    publicationUrl: item.publicationUrl || meta.publicationUrl || '',
    evidenceUrl: item.evidenceUrl || meta.evidenceUrl || item.image_url || item.link || '',
    // Connect profile dynamic overrides
    linkedinUrl: item.linkedinUrl || meta.linkedinUrl || '',
    githubUrl: item.githubUrl || meta.githubUrl || '',
    emailAddress: item.emailAddress || meta.emailAddress || '',
    resumeUrl: item.resumeUrl || meta.resumeUrl || '',
    locationText: item.locationText || meta.locationText || '',
    availabilityText: item.availabilityText || meta.availabilityText || ''
  }
}
