import React, { useEffect, useState, useMemo } from 'react'
import { sb, listItems, addItem, updateItem, delItem, uploadMedia } from '../db'
import {
  CERTIFICATE_CATEGORIES,
  encodeRecordSubtitle,
  parseCredentialItem
} from '../utils/credentialMeta'
import '../styles/Admin.css'

const INITIAL_FORM = {
  kind: 'certificate',
  title: '',
  subtitle: '',
  year: '',
  link: '',
  category: 'Programming & DSA',
  credentialId: '',
  pdfUrl: '',
  isFeatured: false,
  featuredOrder: 1,
  isPublished: true,
  role: 'Participant',
  projectTitle: '',
  achievement: '',
  paperTitle: '',
  presentationDetails: '',
  publicationUrl: '',
  linkedinUrl: '',
  githubUrl: '',
  emailAddress: '',
  resumeUrl: '',
  locationText: '',
  availabilityText: ''
}

export default function Admin({ reload }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  const [items, setItems] = useState([])
  const [msg, setMsg] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [f, setF] = useState(INITIAL_FORM)
  const [file, setFile] = useState(null)
  const [pdfFile, setPdfFile] = useState(null)

  const refresh = async () => {
    const data = await listItems()
    setItems(data || [])
    if (reload) reload()
  }

  useEffect(() => {
    if (!sb) {
      setReady(true)
      return
    }

    sb.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setReady(true)
    })

    const { data: authListener } = sb.auth.onAuthStateChange((_, currentSession) => {
      setSession(currentSession)
    })

    return () => {
      authListener?.subscription?.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (session) {
      refresh()
    }
  }, [session])

  const parsedItems = useMemo(() => items.map(parseCredentialItem).filter(Boolean), [items])

  const featuredCertCount = useMemo(
    () =>
      parsedItems.filter(
        (i) => i.kind === 'certificate' && i.recordType === 'certificate' && i.isFeatured
      ).length,
    [parsedItems]
  )

  if (!ready) return null

  if (!sb) {
    return (
      <div className="admin">
        <h2>Admin</h2>
        <p>
          Supabase isn’t connected yet. Copy <code>.env.example</code> to <code>.env</code>, fill in your keys, and restart. See README.
        </p>
        <a href="#home">← Back to site</a>
      </div>
    )
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const { error } = await sb.auth.signInWithPassword({
      email: formData.get('e'),
      password: formData.get('p')
    })
    setMsg(error ? error.message : '')
  }

  if (!session) {
    return (
      <div className="admin">
        <h2>Admin sign in</h2>
        <form onSubmit={handleLogin}>
          <input name="e" type="email" placeholder="Email" required />
          <input name="p" type="password" placeholder="Password" required />
          <button className="btn pri" type="submit">Sign in</button>
        </form>
        {msg && <p className="err">{msg}</p>}
        <a href="#home">← Back to site</a>
      </div>
    )
  }

  const resetForm = (nextKind = f.kind) => {
    setEditingId(null)
    setF({ ...INITIAL_FORM, kind: nextKind })
    setFile(null)
    setPdfFile(null)
  }

  const buildPayload = async () => {
    let uploadedPdfUrl = f.pdfUrl
    if (pdfFile) {
      uploadedPdfUrl = await uploadMedia(pdfFile)
    }

    if (f.kind === 'certificate') {
      return {
        kind: 'certificate',
        title: f.title.trim(),
        subtitle: encodeRecordSubtitle(f.subtitle, {
          recordType: 'certificate',
          issuer: f.subtitle.trim(),
          issueDate: f.year.trim(),
          category: f.category,
          credentialId: f.credentialId.trim(),
          pdfUrl: uploadedPdfUrl.trim(),
          verifyUrl: f.link.trim(),
          isFeatured: Boolean(f.isFeatured),
          featuredOrder: Number(f.featuredOrder) || 99,
          isPublished: Boolean(f.isPublished)
        }),
        year: f.year.trim(),
        link: f.link.trim() || null
      }
    }

    if (f.kind === 'hackathon') {
      return {
        kind: 'certificate',
        title: f.title.trim(),
        subtitle: encodeRecordSubtitle(f.subtitle, {
          recordType: 'hackathon',
          organization: f.subtitle.trim(),
          eventDate: f.year.trim(),
          role: f.role.trim(),
          projectTitle: f.projectTitle.trim(),
          achievement: f.achievement.trim(),
          evidenceUrl: f.link.trim(),
          isPublished: Boolean(f.isPublished)
        }),
        year: f.year.trim(),
        link: f.link.trim() || null
      }
    }

    if (f.kind === 'research') {
      return {
        kind: 'certificate',
        title: f.title.trim(),
        subtitle: encodeRecordSubtitle(f.subtitle, {
          recordType: 'research',
          organization: f.subtitle.trim(),
          eventDate: f.year.trim(),
          role: f.role.trim(),
          paperTitle: f.paperTitle.trim(),
          presentationDetails: f.presentationDetails.trim(),
          publicationUrl: f.publicationUrl.trim(),
          evidenceUrl: f.link.trim(),
          isPublished: Boolean(f.isPublished)
        }),
        year: f.year.trim(),
        link: f.link.trim() || null
      }
    }

    if (f.kind === 'connect_profile') {
      let uploadedResumeUrl = f.resumeUrl
      if (pdfFile) {
        uploadedResumeUrl = await uploadMedia(pdfFile)
      }
      return {
        kind: 'certificate',
        title: f.title.trim() || 'Connect Channels',
        subtitle: encodeRecordSubtitle(f.locationText || 'Chennai, India', {
          recordType: 'connect_profile',
          linkedinUrl: f.linkedinUrl.trim(),
          githubUrl: f.githubUrl.trim(),
          emailAddress: f.emailAddress.trim(),
          resumeUrl: uploadedResumeUrl.trim(),
          locationText: f.locationText.trim(),
          availabilityText: f.availabilityText.trim()
        }),
        year: '',
        link: f.linkedinUrl.trim() || null
      }
    }

    return {
      kind: f.kind,
      title: f.title.trim(),
      subtitle: f.subtitle.trim(),
      year: f.year.trim(),
      link: f.link.trim() || null
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()

    // Enforce max 6 featured certificates
    if (f.kind === 'certificate' && f.isFeatured) {
      const editingItem = editingId ? parsedItems.find((i) => i.id === editingId) : null
      const wasAlreadyFeatured = Boolean(editingItem?.isFeatured)
      if (!wasAlreadyFeatured && featuredCertCount >= 6) {
        setMsg('Maximum 6 featured certificates reached. Unfeature an existing certificate before selecting another.')
        return
      }
    }

    setMsg(editingId ? 'Updating…' : 'Saving…')
    try {
      const payload = await buildPayload()
      if (editingId) {
        await updateItem(editingId, payload, file)
        setMsg('Updated ✓')
      } else {
        await addItem(payload, file)
        setMsg('Added ✓')
      }
      e.target.reset()
      resetForm(f.kind)
      refresh()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const handleEdit = (item) => {
    setEditingId(item.id)
    setMsg('')
    setFile(null)
    setPdfFile(null)

    const effectiveKind =
      item.recordType === 'hackathon' ||
      item.recordType === 'research' ||
      item.recordType === 'connect_profile'
        ? item.recordType
        : item.kind

    setF({
      ...INITIAL_FORM,
      kind: effectiveKind,
      title: item.title || '',
      subtitle: item.issuer || item.organization || item.subtitle || '',
      year: item.issueDate || item.eventDate || item.year || '',
      link: item.verifyUrl || item.evidenceUrl || item.link || '',
      category: item.category || 'Programming & DSA',
      credentialId: item.credentialId || '',
      pdfUrl: item.pdfUrl || '',
      isFeatured: Boolean(item.isFeatured),
      featuredOrder: item.featuredOrder && item.featuredOrder < 99 ? item.featuredOrder : 1,
      isPublished: item.isPublished !== false,
      role: item.role || 'Participant',
      projectTitle: item.projectTitle || '',
      achievement: item.achievement || '',
      paperTitle: item.paperTitle || '',
      presentationDetails: item.presentationDetails || '',
      publicationUrl: item.publicationUrl || '',
      linkedinUrl: item.linkedinUrl || '',
      githubUrl: item.githubUrl || '',
      emailAddress: item.emailAddress || '',
      resumeUrl: item.resumeUrl || '',
      locationText: item.locationText || '',
      availabilityText: item.availabilityText || ''
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const toggleCertFlag = async (item, field) => {
    const nextValue = field === 'isFeatured' ? !item.isFeatured : item.isPublished === false
    if (field === 'isFeatured' && nextValue && featuredCertCount >= 6) {
      setMsg('Maximum 6 featured certificates reached. Unfeature an existing certificate before selecting another.')
      return
    }
    try {
      const updatedSubtitle = encodeRecordSubtitle(item.issuer || item.subtitle, {
        recordType: 'certificate',
        issuer: item.issuer || item.subtitle,
        issueDate: item.issueDate || item.year,
        category: item.category || 'Other',
        credentialId: item.credentialId || '',
        pdfUrl: item.pdfUrl || '',
        verifyUrl: item.verifyUrl || '',
        isFeatured: field === 'isFeatured' ? nextValue : Boolean(item.isFeatured),
        featuredOrder: item.featuredOrder || 99,
        isPublished: field === 'isPublished' ? nextValue : item.isPublished !== false
      })
      await updateItem(item.id, { subtitle: updatedSubtitle }, null)
      setMsg('')
      refresh()
    } catch (err) {
      setMsg(err.message)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Delete this item?')) {
      try {
        await delItem(id)
        if (editingId === id) resetForm()
        refresh()
      } catch (err) {
        setMsg(err.message)
      }
    }
  }

  const handleChange = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setF({ ...f, [field]: value })
  }

  return (
    <div className="admin">
      <div className="row">
        <h2>{editingId ? 'Edit record' : 'Add portfolio record'}</h2>
        <button className="btn" onClick={() => sb.auth.signOut()} type="button">
          Sign out
        </button>
      </div>

      <p className="admin-stat-line">
        Featured certificates: <b>{featuredCertCount} / 6</b>
      </p>

      <form onSubmit={handleSave}>
        <select value={f.kind} onChange={handleChange('kind')} disabled={Boolean(editingId)}>
          <option value="certificate">Certificate</option>
          <option value="hackathon">Hackathon &amp; Competition</option>
          <option value="research">Research &amp; Conference</option>
          <option value="connect_profile">Connect / Communication Settings</option>
          <option value="project">Project</option>
          <option value="skill">Skill</option>
          <option value="experience">Experience</option>
          <option value="education">Education</option>
        </select>

        {f.kind !== 'connect_profile' && (
          <>
            <input
              placeholder={
                f.kind === 'certificate'
                  ? 'Official Certificate Title'
                  : f.kind === 'hackathon'
                  ? 'Event Name (e.g. Saveetha Hackathon)'
                  : f.kind === 'research'
                  ? 'Conference Name (e.g. AIAIA 2026)'
                  : f.kind === 'skill'
                  ? 'Skill name (e.g. TypeScript)'
                  : f.kind === 'experience'
                  ? 'Role / Title'
                  : f.kind === 'education'
                  ? 'Degree / Qualification'
                  : 'Title'
              }
              value={f.title}
              onChange={handleChange('title')}
              required
            />

            <input
              placeholder={
                f.kind === 'certificate'
                  ? 'Issuing Organization (e.g. IBM, DeepLearning.AI)'
                  : f.kind === 'hackathon' || f.kind === 'research'
                  ? 'Organizing Institution'
                  : f.kind === 'skill'
                  ? 'Category (e.g. Frontend Development, Backend & APIs, Currently Learning)'
                  : f.kind === 'project'
                  ? 'Short description / tech'
                  : f.kind === 'experience'
                  ? 'Organization / Company'
                  : f.kind === 'education'
                  ? 'Institution'
                  : 'Subtitle'
              }
              value={f.subtitle}
              onChange={handleChange('subtitle')}
            />
          </>
        )}

        {f.kind === 'connect_profile' && (
          <>
            <input
              placeholder="LinkedIn URL"
              value={f.linkedinUrl}
              onChange={handleChange('linkedinUrl')}
            />
            <input
              placeholder="GitHub URL"
              value={f.githubUrl}
              onChange={handleChange('githubUrl')}
            />
            <input
              type="email"
              placeholder="Email Address"
              value={f.emailAddress}
              onChange={handleChange('emailAddress')}
            />
            <input
              placeholder="Location (e.g. Chennai, India)"
              value={f.locationText}
              onChange={handleChange('locationText')}
            />
            <input
              placeholder="Availability Status (e.g. Open to Internship & Engineering Opportunities)"
              value={f.availabilityText}
              onChange={handleChange('availabilityText')}
            />
            <input
              placeholder="Resume PDF URL (optional, or upload PDF below)"
              value={f.resumeUrl}
              onChange={handleChange('resumeUrl')}
            />
            <label className="file">
              Upload Updated Resume PDF (optional)
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
              />
            </label>
          </>
        )}

        {(f.kind === 'certificate' ||
          f.kind === 'hackathon' ||
          f.kind === 'research' ||
          f.kind === 'experience' ||
          f.kind === 'education') && (
          <input
            placeholder={
              f.kind === 'certificate'
                ? 'Issuance Date (e.g. 2024 or Aug 2025)'
                : f.kind === 'hackathon' || f.kind === 'research'
                ? 'Event / Conference Date (e.g. 2026)'
                : 'Period (e.g. 2024–Present or 06/2025 – 07/2025)'
            }
            value={f.year}
            onChange={handleChange('year')}
          />
        )}

        {f.kind === 'certificate' && (
          <>
            <select value={f.category} onChange={handleChange('category')}>
              {CERTIFICATE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <input
              placeholder="Credential ID (optional)"
              value={f.credentialId}
              onChange={handleChange('credentialId')}
            />
            <input
              placeholder="Certificate PDF URL (optional, or upload PDF below)"
              value={f.pdfUrl}
              onChange={handleChange('pdfUrl')}
            />
            <label className="file">
              Upload Certificate PDF (optional)
              <input
                type="file"
                accept="application/pdf"
                onChange={(e) => setPdfFile(e.target.files[0])}
              />
            </label>
            <div className="admin-checkbox-row">
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={f.isFeatured}
                  onChange={handleChange('isFeatured')}
                />
                <span>Featured on main page (max 6)</span>
              </label>
              <label className="admin-check">
                <input
                  type="checkbox"
                  checked={f.isPublished}
                  onChange={handleChange('isPublished')}
                />
                <span>Published</span>
              </label>
            </div>
            {f.isFeatured && (
              <input
                type="number"
                min="1"
                max="6"
                placeholder="Featured Display Order (1–6)"
                value={f.featuredOrder}
                onChange={handleChange('featuredOrder')}
              />
            )}
          </>
        )}

        {(f.kind === 'hackathon' || f.kind === 'research') && (
          <>
            <input
              placeholder="Participation Role (e.g. Participant)"
              value={f.role}
              onChange={handleChange('role')}
            />
            {f.kind === 'hackathon' && (
              <>
                <input
                  placeholder="Project Title (optional)"
                  value={f.projectTitle}
                  onChange={handleChange('projectTitle')}
                />
                <input
                  placeholder="Achievement / Result (optional, only if earned)"
                  value={f.achievement}
                  onChange={handleChange('achievement')}
                />
              </>
            )}
            {f.kind === 'research' && (
              <>
                <input
                  placeholder="Research Paper Title (optional)"
                  value={f.paperTitle}
                  onChange={handleChange('paperTitle')}
                />
                <input
                  placeholder="Presentation Details (optional)"
                  value={f.presentationDetails}
                  onChange={handleChange('presentationDetails')}
                />
                <input
                  placeholder="Publication Link (optional)"
                  value={f.publicationUrl}
                  onChange={handleChange('publicationUrl')}
                />
              </>
            )}
            <label className="admin-check">
              <input
                type="checkbox"
                checked={f.isPublished}
                onChange={handleChange('isPublished')}
              />
              <span>Published</span>
            </label>
          </>
        )}

        {f.kind !== 'connect_profile' && (
          <input
            placeholder={
              f.kind === 'certificate'
                ? 'Credential Verification URL (individual link only, optional)'
                : f.kind === 'hackathon' || f.kind === 'research'
                ? 'Supporting Certificate / Evidence URL (optional)'
                : 'Link (optional)'
            }
            value={f.link}
            onChange={handleChange('link')}
          />
        )}

        <label className="file">
          Image / Thumbnail (optional)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files[0])}
          />
        </label>

        <div className="admin-form-actions">
          <button className="btn pri" type="submit">
            {editingId ? 'Save Changes' : 'Add'}
          </button>
          {editingId && (
            <button className="btn" type="button" onClick={() => resetForm()}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      {msg && <p className="err">{msg}</p>}

      <h3>Existing Records</h3>
      {parsedItems.map((item) => {
        const displayKind =
          item.recordType === 'hackathon' || item.recordType === 'research'
            ? item.recordType
            : item.kind
        const isCert = item.kind === 'certificate' && item.recordType === 'certificate'

        return (
          <div className="li" key={item.id}>
            <span className="li-info">
              <b>{item.title}</b>{' '}
              <small>
                {displayKind}
                {isCert && item.category ? ` · ${item.category}` : ''}
                {isCert && item.isFeatured ? ' · Featured' : ''}
                {item.isPublished === false ? ' · Draft' : ''}
              </small>
            </span>
            <div className="li-actions">
              {isCert && (
                <>
                  <button type="button" onClick={() => toggleCertFlag(item, 'isFeatured')}>
                    {item.isFeatured ? 'Unfeature' : 'Feature'}
                  </button>
                  <button type="button" onClick={() => toggleCertFlag(item, 'isPublished')}>
                    {item.isPublished === false ? 'Publish' : 'Unpublish'}
                  </button>
                </>
              )}
              <button type="button" onClick={() => handleEdit(item)}>
                Edit
              </button>
              <button onClick={() => handleDelete(item.id)} type="button">
                Delete
              </button>
            </div>
          </div>
        )
      })}
      <a href="#home">← Back to site</a>
    </div>
  )
}
