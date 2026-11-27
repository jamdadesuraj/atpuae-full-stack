'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Nav, Row, Tab } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateAboutUsMutation, useGetAboutUsQuery, useUpdateAboutUsMutation } from '@/store/aboutUsApi'
import type { ILocalizedText } from '@/store/aboutUsApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly (including its spelling)
type TextKey = 'title' | 'subTitle' | 'shortDesc' | 'missionTitle' | 'missionSubTitle' | 'mission' | 'vision' | 'highlightsTitle'

type FieldConfig = { name: TextKey; label: string; area?: boolean }

// core value = title + short description
type ValueForm = { title: ILocalizedText; desc: ILocalizedText }

type FormState = {
  texts: Record<TextKey, ILocalizedText>
  values: ValueForm[]
}

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

const MAIN_FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Title' },
  { name: 'subTitle', label: 'Sub-Title' },
  { name: 'shortDesc', label: 'Description', area: true },
]

const VALUES_CARD_FIELDS: FieldConfig[] = [
  { name: 'missionTitle', label: 'Our Value' },
  { name: 'missionSubTitle', label: 'Our Value Short Description', area: true },
]

const MISSION_FIELDS: FieldConfig[] = [
  { name: 'mission', label: 'Our Mission', area: true },
  { name: 'vision', label: 'Our Vision', area: true },
]

const HIGHLIGHT_FIELDS: FieldConfig[] = [{ name: 'highlightsTitle', label: 'Highlight Text' }]

const ALL_FIELDS = [...MAIN_FIELDS, ...VALUES_CARD_FIELDS, ...MISSION_FIELDS, ...HIGHLIGHT_FIELDS]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: ILocalizedText): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const emptyForm = (): FormState => ({
  texts: ALL_FIELDS.reduce(
    (acc, f) => {
      acc[f.name] = emptyText()
      return acc
    },
    {} as Record<TextKey, ILocalizedText>,
  ),
  values: [],
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

const isLangIncomplete = (form: FormState, lang: Lang) =>
  ALL_FIELDS.some((f) => tooShort(form.texts[f.name][lang])) || form.values.some((v) => tooShort(v.title[lang]) || tooShort(v.desc[lang]))

// ============================================
// PAGE
// ============================================

const AboutUs = () => {
  const { data: list, isLoading } = useGetAboutUsQuery()
  const [createAboutUs, { isLoading: creating }] = useCreateAboutUsMutation()
  const [updateAboutUs, { isLoading: updating }] = useUpdateAboutUsMutation()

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
      texts: ALL_FIELDS.reduce(
        (acc, f) => {
          acc[f.name] = toText(item[f.name])
          return acc
        },
        {} as Record<TextKey, ILocalizedText>,
      ),
      values: (item.values ?? []).map((v: any) => ({
        title: toText(v?.title),
        desc: toText(v?.desc),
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

  const addValue = () => setForm((prev) => ({ ...prev, values: [...prev.values, { title: emptyText(), desc: emptyText() }] }))
  const removeValue = (i: number) => setForm((prev) => ({ ...prev, values: prev.values.filter((_, idx) => idx !== i) }))
  const setValueText = (i: number, field: 'title' | 'desc', lang: Lang, value: string) =>
    setForm((prev) => ({
      ...prev,
      values: prev.values.map((v, idx) => (idx === i ? { ...v, [field]: { ...v[field], [lang]: value } } : v)),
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

    try {
      const data = new FormData()

      ALL_FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, form.texts[name].en.trim())
        data.append(`${name}[ar]`, form.texts[name].ar.trim())
      })

      form.values.forEach((v, i) => {
        data.append(`values[${i}][title][en]`, v.title.en.trim())
        data.append(`values[${i}][title][ar]`, v.title.ar.trim())
        data.append(`values[${i}][desc][en]`, v.desc.en.trim())
        data.append(`values[${i}][desc][ar]`, v.desc.ar.trim())
      })

      if (item) {
        await updateAboutUs({ id: item._id, data }).unwrap()
        toast.success('About Us updated successfully')
      } else {
        await createAboutUs(data).unwrap()
        toast.success('About Us created successfully')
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
      className: 'form-control',
      value: form.texts[name][lang],
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, lang, e.target.value),
    }

    return (
      <Col md={area ? 12 : 6} key={name}>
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
        {/* TITLE / SUB-TITLE / DESCRIPTION */}
        <Row>{MAIN_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* OUR VALUE CARD HEADER */}
        <Row>{VALUES_CARD_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* MISSION & VISION */}
        <Row>{MISSION_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>

        {/* CORE VALUES (title + short description) */}
        <div className="d-flex justify-content-between align-items-center mb-2 mt-2">
          <h5 className="mb-0">Core Values</h5>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addValue}>
            + Add value
          </button>
        </div>
        {form.values.length === 0 && <p className="text-muted">No values added yet.</p>}
        {form.values.map((v, i) => (
          <div key={i} className="border rounded p-3 mb-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>Value {String(i + 1).padStart(2, '0')}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeValue(i)}>
                Remove
              </button>
            </div>
            <div className="mb-3">
              <label className="form-label">Title ({langLabel})*</label>
              <input
                type="text"
                dir={dir}
                className="form-control"
                value={v.title[lang]}
                onChange={(e) => setValueText(i, 'title', lang, e.target.value)}
              />
            </div>
            <div>
              <label className="form-label">Short Description ({langLabel})*</label>
              <textarea
                rows={2}
                dir={dir}
                className="form-control"
                value={v.desc[lang]}
                onChange={(e) => setValueText(i, 'desc', lang, e.target.value)}
              />
            </div>
          </div>
        ))}

        {/* HIGHLIGHT TEXT */}
        <Row className="mt-3">{HIGHLIGHT_FIELDS.map((f) => renderField(f, lang, langLabel))}</Row>
      </Tab.Pane>
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle as="h4">About Us</CardTitle>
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

export default AboutUs
