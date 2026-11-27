'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'

import type { ILocalizedText } from '@/store/leadershipTeamApi'
import { useCreateLeadershipTeamMutation, useGetLeadershipTeamQuery, useUpdateLeadershipTeamMutation } from '@/store/leadershipTeamApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'heading' | 'backgroundText' | 'desc'

type FieldConfig = { name: TextKey; label: string; area?: boolean }

// an image = a new file picked by the admin and/or the url already saved on the server
type ImageState = { file: File | null; preview: string }

// one leader card = image + full name + designation + short description
type LeaderForm = {
  img: ImageState
  fullName: ILocalizedText
  designation: ILocalizedText
  shortDescription: ILocalizedText
}

type LeaderTextKey = 'fullName' | 'designation' | 'shortDescription'

type FormState = {
  texts: Record<TextKey, ILocalizedText>
  leaders: LeaderForm[]
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

// Section header: "Meet Our Leadership Team" + faint "ATP" behind it + paragraph below
const FIELDS: FieldConfig[] = [
  { name: 'heading', label: 'Heading (e.g. Meet Our Leadership Team)' },
  { name: 'backgroundText', label: 'Background Text (e.g. ATP)' },
  { name: 'desc', label: 'Description', area: true },
]

const LEADER_FIELDS: { key: LeaderTextKey; label: string; area?: boolean }[] = [
  { key: 'fullName', label: 'Full Name' },
  { key: 'designation', label: 'Designation' },
  { key: 'shortDescription', label: 'Short Description', area: true },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })
const emptyImage = (): ImageState => ({ file: null, preview: '' })
const savedImage = (url?: string): ImageState => ({ file: null, preview: url ?? '' })

const emptyLeader = (): LeaderForm => ({
  img: emptyImage(),
  fullName: emptyText(),
  designation: emptyText(),
  shortDescription: emptyText(),
})

const emptyForm = (): FormState => ({
  texts: FIELDS.reduce(
    (acc, f) => {
      acc[f.name] = emptyText()
      return acc
    },
    {} as Record<TextKey, ILocalizedText>,
  ),
  leaders: [],
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLeaderLangIncomplete = (l: LeaderForm, lang: Lang) => LEADER_FIELDS.some(({ key }) => tooShort(l[key][lang]))

const isLangIncomplete = (form: FormState, lang: Lang) =>
  FIELDS.some((f) => tooShort(form.texts[f.name][lang])) || form.leaders.some((l) => isLeaderLangIncomplete(l, lang))

const hasMissingImage = (form: FormState) => form.leaders.some((l) => !l.img.preview)

// ============================================
// IMAGE PICKER
// ============================================

const ImagePicker = ({
  label,
  value,
  onChange,
  size = 96,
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

const LeadershipTeam = () => {
  const { data: list, isLoading } = useGetLeadershipTeamQuery()
  const [createItem, { isLoading: creating }] = useCreateLeadershipTeamMutation()
  const [updateItem, { isLoading: updating }] = useUpdateLeadershipTeamMutation()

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
      texts: FIELDS.reduce(
        (acc, f) => {
          acc[f.name] = toText(item[f.name])
          return acc
        },
        {} as Record<TextKey, ILocalizedText>,
      ),
      leaders: (item.leaders ?? []).map((l) => ({
        img: savedImage(l?.img),
        fullName: toText(l?.fullName),
        designation: toText(l?.designation),
        shortDescription: toText(l?.shortDescription),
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

  const addLeader = () => setForm((prev) => ({ ...prev, leaders: [...prev.leaders, emptyLeader()] }))
  const removeLeader = (i: number) => setForm((prev) => ({ ...prev, leaders: prev.leaders.filter((_, idx) => idx !== i) }))

  const setLeaderText = (i: number, key: LeaderTextKey, lang: Lang, value: string) =>
    setForm((prev) => ({
      ...prev,
      leaders: prev.leaders.map((l, idx) => (idx === i ? { ...l, [key]: { ...l[key], [lang]: value } } : l)),
    }))

  const setLeaderImage = (i: number, img: ImageState) =>
    setForm((prev) => ({
      ...prev,
      leaders: prev.leaders.map((l, idx) => (idx === i ? { ...l, img } : l)),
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

    if (form.leaders.length === 0) {
      toast.error('Please add at least one leader')
      return
    }

    if (hasMissingImage(form)) {
      toast.error('Please upload an image for every leader')
      return
    }

    try {
      const data = new FormData()

      FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form.texts[name].en.trim())
        data.append(`${name}[ar]`, form.texts[name].ar.trim())
      })

      form.leaders.forEach((l, i) => {
        LEADER_FIELDS.forEach(({ key }) => {
          data.append(`leaders[${i}][${key}][en]`, l[key].en.trim())
          data.append(`leaders[${i}][${key}][ar]`, l[key].ar.trim())
        })

        // new file replaces the saved image; otherwise send the saved url back so it is kept
        if (l.img.file) data.append(`leaders[${i}][img]`, l.img.file)
        else data.append(`leaders[${i}][img]`, l.img.preview)
      })

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('Leadership Team updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('Leadership Team created successfully')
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
    const invalid = submitted && tooShort(form.texts[name][lang])

    const common = {
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      className: `form-control ${invalid ? 'is-invalid' : ''}`,
      value: form.texts[name][lang],
      disabled: busy,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, lang, e.target.value),
    }

    return (
      <Col md={12} key={name}>
        <div className="mb-3">
          <label className="form-label">
            {label} ({langLabel})*
          </label>
          {area ? <textarea rows={4} {...common} /> : <input type="text" {...common} />}
          {invalid && <div className="invalid-feedback d-block">Enter at least {MIN_LENGTH} characters.</div>}
        </div>
      </Col>
    )
  }

  const renderLangPane = (lang: Lang, langLabel: string) => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr'

    return (
      <Tab.Pane eventKey={lang} key={lang}>
        {/* HEADING / BACKGROUND TEXT / DESCRIPTION */}
        <Row>{FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* LEADERS */}
        <div className="d-flex justify-content-between align-items-center mb-2 mt-2">
          <h5 className="mb-0">Leaders</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addLeader} disabled={busy}>
            + Add leader
          </button>
        </div>
        {form.leaders.length === 0 && (
          <p className={submitted ? 'text-danger' : 'text-muted'}>No leaders added yet. At least one leader is required.</p>
        )}

        {form.leaders.map((l, i) => (
          <div key={i} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Leader {String(i + 1).padStart(2, '0')}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeLeader(i)} disabled={busy}>
                Remove
              </button>
            </div>

            <ImagePicker
              label="Image (same for both languages)"
              value={l.img}
              onChange={(img) => setLeaderImage(i, img)}
              showError={submitted}
              disabled={busy}
            />

            {LEADER_FIELDS.map(({ key, label, area }) => {
              const invalid = submitted && tooShort(l[key][lang])
              const common = {
                dir,
                className: `form-control ${invalid ? 'is-invalid' : ''}`,
                value: l[key][lang],
                disabled: busy,
                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setLeaderText(i, key, lang, e.target.value),
              }

              return (
                <div className="mb-3" key={key}>
                  <label className="form-label">
                    {label} ({langLabel})*
                  </label>
                  {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
                  {invalid && <div className="invalid-feedback d-block">Enter at least {MIN_LENGTH} characters.</div>}
                </div>
              )
            })}
          </div>
        ))}
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Leadership Team</CardTitle>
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

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default LeadershipTeam
