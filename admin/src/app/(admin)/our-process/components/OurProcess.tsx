'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

import type { ILocalizedText, IOurProcess } from '@/store/ourProcessApi'
import { useCreateOurProcessMutation, useGetOurProcessQuery, useUpdateOurProcessMutation } from '@/store/ourProcessApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'subTitle' | 'title' | 'highlightText' | 'shortDesc' | 'desc' | 'buttonText'

type FieldConfig = { name: TextKey; label: string; hint?: string; area?: boolean }

// one process step = image + title + short description (the 01 / 02 / 03 number is automatic)
type StepForm = {
  title: ILocalizedText
  shortDesc: ILocalizedText
  image: File | null
  existingImage: string
}

type FormState = {
  texts: Record<TextKey, ILocalizedText>
  buttonLink: string // one input, sent as both buttonLink[en] and buttonLink[ar]
  steps: StepForm[]
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

// badge + heading + paragraphs (right side of the section)
const MAIN_FIELDS: FieldConfig[] = [
  { name: 'subTitle', label: 'Sub-Title', hint: 'badge, e.g. "Our Process"' },
  { name: 'title', label: 'Title', hint: 'dark part of the heading' },
  { name: 'highlightText', label: 'Highlight Text', hint: 'coloured part of the heading' },
  { name: 'shortDesc', label: 'Short Description', area: true },
  { name: 'desc', label: 'Description', area: true },
]

const BUTTON_FIELDS: FieldConfig[] = [{ name: 'buttonText', label: 'Button Text', hint: 'e.g. "Get A Quote"' }]

const ALL_FIELDS = [...MAIN_FIELDS, ...BUTTON_FIELDS]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const emptyStep = (): StepForm => ({ title: emptyText(), shortDesc: emptyText(), image: null, existingImage: '' })

const emptyForm = (): FormState => ({
  texts: ALL_FIELDS.reduce(
    (acc, f) => {
      acc[f.name] = emptyText()
      return acc
    },
    {} as Record<TextKey, ILocalizedText>,
  ),
  buttonLink: '',
  steps: [],
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLangIncomplete = (form: FormState, lang: Lang) =>
  ALL_FIELDS.some((f) => tooShort(form.texts[f.name][lang])) || form.steps.some((s) => tooShort(s.title[lang]) || tooShort(s.shortDesc[lang]))

// ============================================
// IMAGE INPUT (saved image or newly picked file)
// ============================================

const ImageInput = ({
  label,
  existingUrl,
  file,
  onFile,
  disabled,
  size = 160,
  invalid,
}: {
  label: string
  existingUrl?: string
  file: File | null
  onFile: (file: File | null) => void
  disabled?: boolean
  size?: number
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
          <img src={preview} alt={label} style={{ width: '100%', height: size, objectFit: 'contain' }} />
          <small className="text-muted d-block mt-1">{file ? 'New image selected' : 'Current image'}</small>
        </div>
      )}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const OurProcess = () => {
  const { data: list, isLoading } = useGetOurProcessQuery()
  const [createItem, { isLoading: creating }] = useCreateOurProcessMutation()
  const [updateItem, { isLoading: updating }] = useUpdateOurProcessMutation()

  // single document: use the first one if it exists
  const item: IOurProcess | undefined = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [bgImage, setBgImage] = useState<File | null>(null)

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
      // the backend stores buttonLink per language; the form edits one shared value
      buttonLink: item.buttonLink?.en || item.buttonLink?.ar || '',
      steps: (item.processSteps ?? []).map((s) => ({
        title: toText(s?.title),
        shortDesc: toText(s?.shortDesc),
        image: null,
        existingImage: s?.img ?? '',
      })),
    })
    setBgImage(null)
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

  const addStep = () => setForm((prev) => ({ ...prev, steps: [...prev.steps, emptyStep()] }))
  const removeStep = (i: number) => setForm((prev) => ({ ...prev, steps: prev.steps.filter((_, idx) => idx !== i) }))
  const setStepText = (i: number, field: 'title' | 'shortDesc', lang: Lang, value: string) =>
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((s, idx) => (idx === i ? { ...s, [field]: { ...s[field], [lang]: value } } : s)),
    }))
  const setStepImage = (i: number, file: File | null) =>
    setForm((prev) => ({ ...prev, steps: prev.steps.map((s, idx) => (idx === i ? { ...s, image: file } : s)) }))

  const stepMissingImage = (s: StepForm) => !s.image && !s.existingImage
  const bgMissing = !bgImage && !item?.bgImg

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

    if (!form.buttonLink.trim()) {
      toast.error('Please enter the button link')
      return
    }

    if (form.steps.length === 0) {
      toast.error('Please add at least one process step')
      return
    }

    const badStep = form.steps.findIndex(stepMissingImage)
    if (badStep !== -1) {
      toast.error(`Please add an image for step ${String(badStep + 1).padStart(2, '0')}`)
      return
    }

    if (bgMissing) {
      toast.error('Please add a background image')
      return
    }

    try {
      const data = new FormData()

      ALL_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form.texts[name].en.trim())
        data.append(`${name}[ar]`, form.texts[name].ar.trim())
      })

      // one shared link, stored for both languages
      const link = form.buttonLink.trim()
      data.append('buttonLink[en]', link)
      data.append('buttonLink[ar]', link)

      form.steps.forEach((s, i) => {
        data.append(`processSteps[${i}][title][en]`, s.title.en.trim())
        data.append(`processSteps[${i}][title][ar]`, s.title.ar.trim())
        data.append(`processSteps[${i}][shortDesc][en]`, s.shortDesc.en.trim())
        data.append(`processSteps[${i}][shortDesc][ar]`, s.shortDesc.ar.trim())

        // new file replaces the saved image; otherwise send the saved url back so it is kept
        if (s.image) data.append(`processSteps[${i}][img]`, s.image)
        else data.append(`processSteps[${i}][img]`, s.existingImage)
      })

      // only a replaced background is sent; the backend keeps the saved one otherwise
      if (bgImage) data.append('bgImg', bgImage)

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('Our Process updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('Our Process created successfully')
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
        {/* BADGE / HEADING / DESCRIPTIONS */}
        <Row>{MAIN_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* BUTTON */}
        <Row>
          {BUTTON_FIELDS.map((f) => renderField(f, lang, langLabel))}

          <Col md={6}>
            <div className="mb-3">
              <label className="form-label">Button Link (same for both languages)*</label>
              <input
                type="text"
                dir="ltr"
                className={`form-control ${submitted && !form.buttonLink.trim() ? 'is-invalid' : ''}`}
                placeholder="e.g. /contact"
                value={form.buttonLink}
                onChange={(e) => setForm((prev) => ({ ...prev, buttonLink: e.target.value }))}
                disabled={busy}
              />
            </div>
          </Col>
        </Row>

        {/* STEPS */}
        <div className="d-flex justify-content-between align-items-center mb-2 mt-2">
          <h5 className="mb-0">Process Steps</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addStep} disabled={busy}>
            + Add step
          </button>
        </div>
        {form.steps.length === 0 && <p className={submitted ? 'text-danger' : 'text-muted'}>No steps added yet. At least one step is required.</p>}
        {form.steps.map((s, i) => (
          <div key={i} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Step {String(i + 1).padStart(2, '0')}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeStep(i)} disabled={busy}>
                Remove
              </button>
            </div>

            <div className="mb-3">
              <label className="form-label">Title ({langLabel})*</label>
              <input
                type="text"
                dir={dir}
                className={`form-control ${submitted && tooShort(s.title[lang]) ? 'is-invalid' : ''}`}
                value={s.title[lang]}
                onChange={(e) => setStepText(i, 'title', lang, e.target.value)}
                disabled={busy}
              />
            </div>

            <div className="mb-3">
              <label className="form-label">Short Description ({langLabel})*</label>
              <textarea
                rows={2}
                dir={dir}
                className={`form-control ${submitted && tooShort(s.shortDesc[lang]) ? 'is-invalid' : ''}`}
                value={s.shortDesc[lang]}
                onChange={(e) => setStepText(i, 'shortDesc', lang, e.target.value)}
                disabled={busy}
              />
            </div>

            <ImageInput
              label="Image (same for both languages)*"
              existingUrl={s.existingImage}
              file={s.image}
              onFile={(file) => setStepImage(i, file)}
              disabled={busy}
              size={110}
              invalid={submitted && stepMissingImage(s)}
            />
          </div>
        ))}
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Our Process</CardTitle>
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

          {/* SHARED BACKGROUND */}
          <hr />
          <p className="text-muted small">The background image is shared by both languages.</p>
          <ImageInput
            label="Background Image*"
            existingUrl={item?.bgImg}
            file={bgImage}
            onFile={setBgImage}
            disabled={busy}
            invalid={submitted && bgMissing}
          />

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default OurProcess
