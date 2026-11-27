'use client'

import React, { useEffect, useState } from 'react'
import { Badge, Card, CardBody, CardHeader, CardTitle, Col, ListGroup, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { ILocalizedText, SEO_PAGES, SeoPage, useGetSeoQuery, useSaveSeoMutation } from '@/store/seoApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'title' | 'subTitle'

type FieldConfig = { name: TextKey; label: string; hint: string; area?: boolean }

const LANGS: { lang: Lang; label: string }[] = [
  { lang: 'en', label: 'English' },
  { lang: 'ar', label: 'Arabic' },
]

const MIN_LENGTH = 2

const FIELDS: FieldConfig[] = [
  { name: 'title', label: 'Title', hint: 'Page title shown in search results and when shared' },
  { name: 'subTitle', label: 'Sub Title', hint: 'Short description shown under the title', area: true },
]

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })
const tooShort = (v: string) => v.trim().length < MIN_LENGTH

type Texts = Record<TextKey, ILocalizedText>

const isLangIncomplete = (texts: Texts, lang: Lang) => FIELDS.some((f) => tooShort(texts[f.name][lang]))

// ============================================
// PAGE
// ============================================

const SeoPages = () => {
  const { data: list = [], isLoading, isError } = useGetSeoQuery()
  const [saveSeo, { isLoading: saving }] = useSaveSeoMutation()

  const [page, setPage] = useState<SeoPage>(SEO_PAGES[0].slug)
  const item = list.find((s) => s.page === page)
  const pageLabel = SEO_PAGES.find((p) => p.slug === page)?.label ?? ''

  const [activeLang, setActiveLang] = useState<Lang>('en')
  const [submitted, setSubmitted] = useState(false)
  const [texts, setTexts] = useState<Texts>({ title: emptyText(), subTitle: emptyText() })
  const [file, setFile] = useState<File | null>(null)
  const [blobUrl, setBlobUrl] = useState('')

  // ============================================
  // LOAD THE SELECTED PAGE
  // ============================================

  useEffect(() => {
    setTexts({ title: toText(item?.title), subTitle: toText(item?.subTitle) })
    setFile(null)
    setSubmitted(false)
    setActiveLang('en')
  }, [item, page])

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

  const preview = blobUrl || item?.media || ''
  const previewType: 'image' | 'video' = file ? (file.type.startsWith('video/') ? 'video' : 'image') : (item?.mediaType ?? 'image')

  // ============================================
  // HANDLERS
  // ============================================

  const setText = (name: TextKey, lang: Lang, value: string) => setTexts((prev) => ({ ...prev, [name]: { ...prev[name], [lang]: value } }))

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    if (!picked) return

    if (!picked.type.startsWith('image/') && !picked.type.startsWith('video/')) {
      toast.error('Please select an image or a video file')
      e.target.value = ''
      return
    }

    setFile(picked)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    // manual validation (native `required` can't focus inputs inside a hidden tab)
    const badLang = LANGS.find(({ lang }) => isLangIncomplete(texts, lang))
    if (badLang) {
      setActiveLang(badLang.lang)
      toast.error(`Please complete all fields in the ${badLang.label} tab (min ${MIN_LENGTH} characters)`)
      return
    }

    if (!file && !item?.media) {
      toast.error('Please upload an image or a video')
      return
    }

    try {
      const data = new FormData()

      FIELDS.forEach(({ name }) => {
        data.append(`${name}[en]`, texts[name].en.trim())
        data.append(`${name}[ar]`, texts[name].ar.trim())
      })

      // only a new file is sent; the backend keeps the saved media otherwise
      if (file) data.append('media', file)

      await saveSeo({ page, data }).unwrap()
      toast.success(`${pageLabel} SEO ${item ? 'updated' : 'created'} successfully`)
      setSubmitted(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ============================================
  // RENDER
  // ============================================

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Failed to load SEO</div>

  const dir = activeLang === 'ar' ? 'rtl' : 'ltr'
  const langName = activeLang === 'ar' ? 'Arabic' : 'English'

  return (
    <Row>
      {/* PAGE LIST */}
      <Col lg={4} xl={3}>
        <Card>
          <CardHeader>
            <CardTitle as="h4" className="mb-0">
              Pages
            </CardTitle>
          </CardHeader>

          <ListGroup variant="flush">
            {SEO_PAGES.map(({ slug, label }) => {
              const done = list.some((s) => s.page === slug)

              return (
                <ListGroup.Item
                  key={slug}
                  action
                  active={slug === page}
                  onClick={() => setPage(slug)}
                  className="d-flex justify-content-between align-items-center">
                  {label}
                  <Badge bg={done ? 'success' : 'secondary'}>{done ? 'Set' : 'Not set'}</Badge>
                </ListGroup.Item>
              )
            })}
          </ListGroup>
        </Card>
      </Col>

      {/* FORM */}
      <Col lg={8} xl={9}>
        <form onSubmit={handleSubmit} noValidate>
          <Card>
            <CardHeader>
              <CardTitle as="h4" className="mb-0">
                SEO: {pageLabel}
              </CardTitle>
            </CardHeader>

            <CardBody>
              {/* LANGUAGE TABS */}
              <ul className="nav nav-tabs mb-3">
                {LANGS.map(({ lang, label }) => (
                  <li className="nav-item" key={lang}>
                    <button
                      type="button"
                      className={`nav-link d-flex align-items-center gap-2 ${activeLang === lang ? 'active' : ''}`}
                      onClick={() => setActiveLang(lang)}>
                      {label}
                      {submitted && isLangIncomplete(texts, lang) && <span className="badge bg-danger">!</span>}
                    </button>
                  </li>
                ))}
              </ul>

              {/* TITLE / SUB TITLE (open language) */}
              {FIELDS.map(({ name, label, hint, area }) => {
                const invalid = submitted && tooShort(texts[name][activeLang])

                const common = {
                  dir,
                  className: `form-control ${invalid ? 'is-invalid' : ''}`,
                  value: texts[name][activeLang],
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setText(name, activeLang, e.target.value),
                  disabled: saving,
                }

                return (
                  <div className="mb-3" key={name}>
                    <label className="form-label">
                      {label} ({langName})*
                    </label>
                    {area ? <textarea rows={3} {...common} /> : <input type="text" {...common} />}
                    <small className="text-muted">{hint}</small>
                    {invalid && <div className="invalid-feedback d-block">Enter at least {MIN_LENGTH} characters.</div>}
                  </div>
                )
              })}

              {/* SHARED MEDIA */}
              <hr />
              <p className="text-muted small">The image or video is shared by both languages.</p>

              <div className="mb-3">
                <label className="form-label">Image / Video*</label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  className={`form-control ${submitted && !preview ? 'is-invalid' : ''}`}
                  onChange={handleFile}
                  disabled={saving}
                />

                {preview && (
                  <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 360 }}>
                    {previewType === 'video' ? (
                      <video key={preview} src={preview} controls muted preload="metadata" style={{ width: '100%', maxHeight: 200 }} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={preview} alt="SEO media" style={{ width: '100%', height: 200, objectFit: 'contain' }} />
                    )}
                    <small className="text-muted d-block mt-1">{file ? 'New file selected' : 'Current file'}</small>
                  </div>
                )}
              </div>

              <button type="submit" className="btn btn-primary w-100 mt-2" disabled={saving}>
                {saving ? 'Please wait...' : item ? 'Update' : 'Create'}
              </button>
            </CardBody>
          </Card>
        </form>
      </Col>
    </Row>
  )
}

export default SeoPages
