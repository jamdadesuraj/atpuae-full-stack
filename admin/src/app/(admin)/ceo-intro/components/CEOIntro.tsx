'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

import type { ILocalizedText } from '@/store/aboutUsApi'
import { useCreateCEOIntroMutation, useGetCEOIntroQuery, useUpdateCEOIntroMutation } from '@/store/ceoIntroApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'subTitle' | 'title' | 'highlightText' | 'shortDesc' | 'desc' | 'quote' | 'ceoName' | 'designation' | 'presentLabel'

type FieldConfig = { name: TextKey; label: string; hint?: string; area?: boolean }

type FormState = {
  texts: Record<TextKey, ILocalizedText>
  locations: ILocalizedText[] // "Present in" pills, e.g. UAE, Abu Dhabi
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2
const MAX_VIDEO_MB = 100

// top part of the section
const HEADING_FIELDS: FieldConfig[] = [
  { name: 'subTitle', label: 'Sub-Title', hint: 'badge, e.g. "Meet Our CEO"' },
  { name: 'title', label: 'Title', hint: 'white part of the heading' },
  { name: 'highlightText', label: 'Highlight Text', hint: 'gold part of the heading' },
  { name: 'shortDesc', label: 'Short Description', area: true },
  { name: 'desc', label: 'Description', hint: 'full description', area: true },
]

// quote card + CEO name card
const CEO_FIELDS: FieldConfig[] = [
  { name: 'quote', label: 'Quote', hint: 'text inside the quote card', area: true },
  { name: 'ceoName', label: 'CEO Name' },
  { name: 'designation', label: 'Designation', hint: 'e.g. Founder & Chief Executive Officer' },
]

const PRESENT_FIELDS: FieldConfig[] = [{ name: 'presentLabel', label: 'Present In Label' }]

const ALL_FIELDS = [...HEADING_FIELDS, ...CEO_FIELDS, ...PRESENT_FIELDS]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const emptyForm = (): FormState => ({
  texts: ALL_FIELDS.reduce(
    (acc, f) => {
      acc[f.name] = emptyText()
      return acc
    },
    {} as Record<TextKey, ILocalizedText>,
  ),
  locations: [],
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLangIncomplete = (form: FormState, lang: Lang) =>
  ALL_FIELDS.some((f) => tooShort(form.texts[f.name][lang])) || form.locations.some((l) => tooShort(l[lang]))

// ============================================
// IMAGE INPUT (saved image or newly picked file)
// ============================================

const ImageInput = ({
  label,
  existingUrl,
  file,
  onFile,
  disabled,
  invalid,
}: {
  label: string
  existingUrl?: string
  file: File | null
  onFile: (file: File | null) => void
  disabled?: boolean
  invalid?: boolean
}) => {
  const [blobUrl, setBlobUrl] = useState('')

  // blob preview follows the picked file; revoked when replaced or unmounted
  useEffect(() => {
    if (!file) {
      setBlobUrl('')
      return
    }
    const url = URL.createObjectURL(file)
    setBlobUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const preview = blobUrl || existingUrl || ''

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (!picked) return

    if (!picked.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    onFile(picked)
  }

  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input type="file" accept="image/*" className={`form-control ${invalid ? 'is-invalid' : ''}`} onChange={handleFile} disabled={disabled} />

      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 320 }}>
          {/* plain <img>: works with blob: URLs and any Cloudinary domain */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt={label} style={{ width: '100%', height: 160, objectFit: 'contain' }} />
          <small className="text-muted d-block mt-1">{file ? 'New image selected' : 'Current image'}</small>
        </div>
      )}
    </div>
  )
}

// ============================================
// VIDEO INPUT (saved video or newly picked file)
// ============================================

const VideoInput = ({
  label,
  existingUrl,
  file,
  onFile,
  disabled,
}: {
  label: string
  existingUrl?: string
  file: File | null
  onFile: (file: File | null) => void
  disabled?: boolean
}) => {
  const [blobUrl, setBlobUrl] = useState('')

  // blob preview follows the picked file; revoked when replaced or unmounted
  useEffect(() => {
    if (!file) {
      setBlobUrl('')
      return
    }
    const url = URL.createObjectURL(file)
    setBlobUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const preview = blobUrl || existingUrl || ''

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (!picked) return

    if (!picked.type.startsWith('video/')) {
      toast.error('Please select a valid video file')
      e.target.value = ''
      return
    }

    if (picked.size > MAX_VIDEO_MB * 1024 * 1024) {
      toast.error(`Video must be smaller than ${MAX_VIDEO_MB} MB`)
      e.target.value = ''
      return
    }

    onFile(picked)
  }

  return (
    <div className="mb-3">
      <label className="form-label">{label}</label>
      <input type="file" accept="video/*" className="form-control" onChange={handleFile} disabled={disabled} />

      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 320 }}>
          <video key={preview} src={preview} controls preload="metadata" style={{ width: '100%', height: 160, objectFit: 'contain' }} />
          <small className="text-muted d-block mt-1">{file ? 'New video selected' : 'Current video'}</small>
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const CEOIntro = () => {
  const { data: list, isLoading } = useGetCEOIntroQuery()
  const [createItem, { isLoading: creating }] = useCreateCEOIntroMutation()
  const [updateItem, { isLoading: updating }] = useUpdateCEOIntroMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [ceoImage, setCeoImage] = useState<File | null>(null)
  const [bgImage, setBgImage] = useState<File | null>(null)
  const [video, setVideo] = useState<File | null>(null)

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setForm({
      texts: ALL_FIELDS.reduce(
        (acc, f) => {
          acc[f.name] = toText(item[f.name])
          return acc
        },
        {} as Record<TextKey, ILocalizedText>,
      ),
      locations: (item.locations ?? []).map(toText),
    })
    setCeoImage(null)
    setBgImage(null)
    setVideo(null)
  }, [item])

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (name: TextKey, lang: Lang, value: string) => {
    setForm((prev) => ({
      ...prev,
      texts: { ...prev.texts, [name]: { ...prev.texts[name], [lang]: value } },
    }))
  }

  const addLocation = () => setForm((prev) => ({ ...prev, locations: [...prev.locations, emptyText()] }))
  const removeLocation = (i: number) => setForm((prev) => ({ ...prev, locations: prev.locations.filter((_, idx) => idx !== i) }))
  const setLocation = (i: number, lang: Lang, value: string) =>
    setForm((prev) => ({
      ...prev,
      locations: prev.locations.map((l, idx) => (idx === i ? { ...l, [lang]: value } : l)),
    }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isLangIncomplete(form, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (min ${MIN_LENGTH} characters)`)
      return
    }

    if (form.locations.length === 0) {
      toast.error('Please add at least one location')
      return
    }

    // the backend needs both images when the document is first created
    if (!item && (!ceoImage || !bgImage)) {
      toast.error('Please select both the CEO image and the background image')
      return
    }

    try {
      const data = new FormData()

      ALL_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form.texts[name].en.trim())
        data.append(`${name}[ar]`, form.texts[name].ar.trim())
      })

      form.locations.forEach((l, i) => {
        data.append(`locations[${i}][en]`, l.en.trim())
        data.append(`locations[${i}][ar]`, l.ar.trim())
      })

      // only replaced files are sent; the backend keeps the saved ones otherwise
      if (ceoImage) data.append('ceoImg', ceoImage)
      if (bgImage) data.append('bgImg', bgImage)
      if (video) data.append('video', video)

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('CEO section updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('CEO section created successfully')
      }

      setSubmitted(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  const renderField = ({ name, label, hint, area }: FieldConfig, lang: Lang, langLabel: string) => {
    const invalid = submitted && tooShort(form.texts[name][lang])

    const common = {
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      className: `form-control ${invalid ? 'is-invalid' : ''}`,
      value: form.texts[name][lang],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, lang, e.target.value),
      disabled: busy,
    }

    return (
      <Col md={area ? 12 : 6} key={name}>
        <div className="mb-3">
          <label className="form-label">
            {label} ({langLabel})*
          </label>
          {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
          {hint && <small className="text-muted">{hint}</small>}
        </div>
      </Col>
    )
  }

  const renderLangPane = (lang: Lang, langLabel: string) => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr'

    return (
      <Tab.Pane eventKey={lang} key={lang}>
        {/* BADGE / HEADING / DESCRIPTION */}
        <Row>{HEADING_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* QUOTE / CEO NAME / DESIGNATION */}
        <Row>{CEO_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* PRESENT IN */}
        <Row>{PRESENT_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        <div className="d-flex justify-content-between align-items-center mb-2">
          <h5 className="mb-0">Locations</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addLocation} disabled={busy}>
            + Add location
          </button>
        </div>
        {form.locations.length === 0 && <p className={submitted ? 'text-danger' : 'text-muted'}>Add at least one location (e.g. UAE, Abu Dhabi).</p>}
        {form.locations.map((l, i) => (
          <div key={i} className="d-flex gap-2 align-items-start mb-2">
            <div className="flex-grow-1">
              <input
                type="text"
                dir={dir}
                className={`form-control ${submitted && tooShort(l[lang]) ? 'is-invalid' : ''}`}
                placeholder={`Location ${i + 1} (${langLabel})*`}
                value={l[lang]}
                onChange={(e) => setLocation(i, lang, e.target.value)}
                disabled={busy}
              />
            </div>
            <button type="button" className="btn btn-soft-danger" onClick={() => removeLocation(i)} disabled={busy}>
              Remove
            </button>
          </div>
        ))}
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Meet Our CEO</CardTitle>
        </CardHeader>

        <CardBody>
          {/* LANGUAGE TABS */}
          <Tab.Container activeKey={activeLang} onSelect={(k) => k && setActiveLang(k as Lang)}>
            <Nav variant="tabs" className="mb-3">
              {LANGS.map(({ lang, label }) => (
                <Nav.Item key={lang}>
                  <Nav.Link eventKey={lang} className="d-flex align-items-center gap-2">
                    {label}
                    {submitted && isLangIncomplete(form, lang) && <span className="badge bg-danger">!</span>}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <Tab.Content>{LANGS.map(({ lang, label }) => renderLangPane(lang, label))}</Tab.Content>
          </Tab.Container>

          {/* SHARED MEDIA */}
          <hr />
          <p className="text-muted small">Images and video are shared by both languages.</p>

          <Row>
            <Col md={6}>
              <ImageInput
                label="CEO Image*"
                existingUrl={item?.ceoImg}
                file={ceoImage}
                onFile={setCeoImage}
                disabled={busy}
                invalid={submitted && !item && !ceoImage}
              />
            </Col>
            <Col md={6}>
              <ImageInput
                label="Background Image*"
                existingUrl={item?.bgImg}
                file={bgImage}
                onFile={setBgImage}
                disabled={busy}
                invalid={submitted && !item && !bgImage}
              />
            </Col>
          </Row>

          <Row>
            <Col md={6}>
              <VideoInput label="Video (optional)" existingUrl={item?.video} file={video} onFile={setVideo} disabled={busy} />
            </Col>
          </Row>

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default CEOIntro
