'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

import type { ILocalizedText } from '@/store/whyAtpApi'
import { useCreateWhyAtpMutation, useGetWhyAtpQuery, useUpdateWhyAtpMutation } from '@/store/whyAtpApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'badgeText' | 'heading' | 'desc'

type FieldConfig = { name: TextKey; label: string; area?: boolean }

// an image = a new file picked by the admin and/or the url already saved on the server
type ImageState = { file: File | null; preview: string }

// one numbered point on the right side (01, 02, 03, 04) = icon + title + description
type PointForm = { icon: ImageState; title: ILocalizedText; desc: ILocalizedText }

type FormState = {
  texts: Record<TextKey, ILocalizedText>
  mainImg: ImageState
  points: PointForm[]
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

// Left side of the section
const MAIN_FIELDS: FieldConfig[] = [
  { name: 'badgeText', label: 'Badge Text (e.g. WHY ATP ?)' },
  { name: 'heading', label: 'Heading (e.g. Real Estate General Maintenance ?)' },
  { name: 'desc', label: 'Description', area: true },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })
const emptyImage = (): ImageState => ({ file: null, preview: '' })
const savedImage = (url?: string): ImageState => ({ file: null, preview: url ?? '' })

const emptyPoint = (): PointForm => ({ icon: emptyImage(), title: emptyText(), desc: emptyText() })

const emptyForm = (): FormState => ({
  texts: MAIN_FIELDS.reduce(
    (acc, f) => {
      acc[f.name] = emptyText()
      return acc
    },
    {} as Record<TextKey, ILocalizedText>,
  ),
  mainImg: emptyImage(),
  points: [],
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLangIncomplete = (form: FormState, lang: Lang) =>
  MAIN_FIELDS.some((f) => tooShort(form.texts[f.name][lang])) || form.points.some((p) => tooShort(p.title[lang]) || tooShort(p.desc[lang]))

const hasMissingImage = (form: FormState) => !form.mainImg.preview || form.points.some((p) => !p.icon.preview)

// ============================================
// IMAGE PICKER
// ============================================

const ImagePicker = ({
  label,
  value,
  onChange,
  size = 120,
  showError,
  disabled,
}: {
  label: string
  value: ImageState
  onChange: (next: ImageState) => void
  size?: number
  showError?: boolean
  disabled?: boolean
}) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please choose an image file')
      e.target.value = ''
      return
    }
    if (value.file && value.preview.startsWith('blob:')) URL.revokeObjectURL(value.preview)
    onChange({ file, preview: URL.createObjectURL(file) })
  }

  return (
    <div className="mb-3">
      <label className="form-label">{label}*</label>
      <div className="d-flex align-items-center gap-3">
        <div
          className={`border rounded d-flex align-items-center justify-content-center overflow-hidden bg-light ${showError && !value.preview ? 'border-danger' : ''}`}
          style={{ width: size, height: size, flexShrink: 0 }}>
          {value.preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value.preview} alt={label} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <span className="text-muted small">No image</span>
          )}
        </div>
        <input type="file" accept="image/*" className="form-control" onChange={handleFile} disabled={disabled} />
      </div>
      {showError && !value.preview && <div className="text-danger small mt-1">Image is required</div>}
    </div>
  )
}

// ============================================
// PAGE
// ============================================

const WhyAtp = () => {
  const { data: list, isLoading } = useGetWhyAtpQuery()
  const [createItem, { isLoading: creating }] = useCreateWhyAtpMutation()
  const [updateItem, { isLoading: updating }] = useUpdateWhyAtpMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [form, setForm] = useState<FormState>(emptyForm)

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    setForm({
      texts: MAIN_FIELDS.reduce(
        (acc, f) => {
          acc[f.name] = toText(item[f.name])
          return acc
        },
        {} as Record<TextKey, ILocalizedText>,
      ),
      mainImg: savedImage(item.mainImg),
      points: (item.points ?? []).map((p) => ({
        icon: savedImage(p?.icon),
        title: toText(p?.title),
        desc: toText(p?.desc),
      })),
    })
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

  const setMainImg = (mainImg: ImageState) => setForm((prev) => ({ ...prev, mainImg }))

  const addPoint = () => setForm((prev) => ({ ...prev, points: [...prev.points, emptyPoint()] }))
  const removePoint = (i: number) => setForm((prev) => ({ ...prev, points: prev.points.filter((_, idx) => idx !== i) }))
  const setPointText = (i: number, field: 'title' | 'desc', lang: Lang, value: string) =>
    setForm((prev) => ({
      ...prev,
      points: prev.points.map((p, idx) => (idx === i ? { ...p, [field]: { ...p[field], [lang]: value } } : p)),
    }))
  const setPointIcon = (i: number, icon: ImageState) =>
    setForm((prev) => ({
      ...prev,
      points: prev.points.map((p, idx) => (idx === i ? { ...p, icon } : p)),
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

    if (form.points.length === 0) {
      toast.error('Please add at least one point')
      return
    }

    if (hasMissingImage(form)) {
      toast.error('Please upload the main image and an icon for every point')
      return
    }

    try {
      const data = new FormData()

      MAIN_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form.texts[name].en.trim())
        data.append(`${name}[ar]`, form.texts[name].ar.trim())
      })

      // only a new main image is sent; the backend keeps the saved one otherwise
      if (form.mainImg.file) data.append('mainImg', form.mainImg.file)

      form.points.forEach((p, i) => {
        data.append(`points[${i}][title][en]`, p.title.en.trim())
        data.append(`points[${i}][title][ar]`, p.title.ar.trim())
        data.append(`points[${i}][desc][en]`, p.desc.en.trim())
        data.append(`points[${i}][desc][ar]`, p.desc.ar.trim())

        // new file replaces the saved icon; otherwise send the saved url back so it is kept
        if (p.icon.file) data.append(`points[${i}][icon]`, p.icon.file)
        else data.append(`points[${i}][icon]`, p.icon.preview)
      })

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('Why ATP updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('Why ATP created successfully')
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

  const renderField = ({ name, label, area }: FieldConfig, lang: Lang, langLabel: string) => {
    const common = {
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      className: `form-control ${submitted && tooShort(form.texts[name][lang]) ? 'is-invalid' : ''}`,
      value: form.texts[name][lang],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, lang, e.target.value),
      disabled: busy,
    }

    return (
      <Col md={12} key={name}>
        <div className="mb-3">
          <label className="form-label">
            {label} ({langLabel})*
          </label>
          {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
        </div>
      </Col>
    )
  }

  const renderLangPane = (lang: Lang, langLabel: string) => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr'

    return (
      <Tab.Pane eventKey={lang} key={lang}>
        {/* BADGE / HEADING / DESCRIPTION */}
        <Row>{MAIN_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* NUMBERED POINTS (01, 02, 03, 04) */}
        <div className="d-flex justify-content-between align-items-center mb-2 mt-2">
          <h5 className="mb-0">Points (01, 02, 03...)</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addPoint} disabled={busy}>
            + Add point
          </button>
        </div>
        {form.points.length === 0 && <p className={submitted ? 'text-danger' : 'text-muted'}>No points added yet. At least one point is required.</p>}
        {form.points.map((p, i) => (
          <div key={i} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Point {String(i + 1).padStart(2, '0')}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removePoint(i)} disabled={busy}>
                Remove
              </button>
            </div>

            <ImagePicker
              label="Icon (same for both languages)"
              value={p.icon}
              onChange={(icon) => setPointIcon(i, icon)}
              size={64}
              showError={submitted}
              disabled={busy}
            />

            <div className="mb-3">
              <label className="form-label">Title ({langLabel})*</label>
              <input
                type="text"
                dir={dir}
                className={`form-control ${submitted && tooShort(p.title[lang]) ? 'is-invalid' : ''}`}
                value={p.title[lang]}
                onChange={(e) => setPointText(i, 'title', lang, e.target.value)}
                disabled={busy}
              />
            </div>
            <div>
              <label className="form-label">Description ({langLabel})*</label>
              <textarea
                rows={3}
                dir={dir}
                className={`form-control ${submitted && tooShort(p.desc[lang]) ? 'is-invalid' : ''}`}
                value={p.desc[lang]}
                onChange={(e) => setPointText(i, 'desc', lang, e.target.value)}
                disabled={busy}
              />
            </div>
          </div>
        ))}
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Why ATP</CardTitle>
        </CardHeader>

        <CardBody>
          {/* MAIN IMAGE (promo banner on the left) - shared by both languages */}
          <ImagePicker label="Main Image (banner)" value={form.mainImg} onChange={setMainImg} size={160} showError={submitted} disabled={busy} />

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

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default WhyAtp
