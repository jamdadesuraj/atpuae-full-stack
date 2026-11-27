'use client'

import React, { useEffect, useRef, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { useCreateServiceMutation } from '@/store/servicesApi'

type Lang = 'en' | 'ar'

type LocalizedText = {
  en: string
  ar: string
}

type TextKey = 'title' | 'subTitle' | 'shortDesc' | 'desc'

type FormState = {
  title: LocalizedText
  subTitle: LocalizedText
  shortDesc: LocalizedText
  desc: LocalizedText
  hangingImages: File[]
  sliderImages: File[]
  status: 'active' | 'inactive'
}

const MIN_LENGTH = 2

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

const TEXT_FIELDS: { key: TextKey; label: string; multiline: boolean }[] = [
  { key: 'title', label: 'Title', multiline: false },
  { key: 'subTitle', label: 'Sub-Title', multiline: false },
  { key: 'shortDesc', label: 'Short Description', multiline: true },
  { key: 'desc', label: 'Description', multiline: true },
]

const emptyText = (): LocalizedText => ({ en: '', ar: '' })

const getInitialState = (): FormState => ({
  title: emptyText(),
  subTitle: emptyText(),
  shortDesc: emptyText(),
  desc: emptyText(),
  hangingImages: [],
  sliderImages: [],
  status: 'active',
})

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

// Creates preview URLs inside the effect, so they are re-created after
// React Strict Mode's cleanup/re-run, and revokes them on change/unmount.
const useObjectUrls = (files: File[]) => {
  const [urls, setUrls] = useState<string[]>([])

  useEffect(() => {
    const next = files.map((f) => URL.createObjectURL(f))
    setUrls(next)
    return () => next.forEach((u) => URL.revokeObjectURL(u))
  }, [files])

  return urls
}

// ============================================
// MULTI IMAGE INPUT (add many, preview, remove one by one)
// ============================================

const MultiImageInput = ({
  label,
  files,
  onChange,
  disabled,
}: {
  label: string
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}) => {
  const inputRef = useRef<HTMLInputElement>(null)

  const urls = useObjectUrls(files)

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    e.target.value = '' // lets the same file be picked again later

    if (picked.length === 0) return

    const valid = picked.filter((f) => f.type.startsWith('image/'))
    if (valid.length !== picked.length) toast.error('Only image files are allowed')

    if (valid.length > 0) onChange([...files, ...valid])
  }

  return (
    <div className="mb-3">
      <label className="form-label fw-semibold">
        {label} {files.length > 0 && <span className="badge bg-secondary ms-1">{files.length}</span>}
      </label>

      <input ref={inputRef} type="file" accept="image/*" multiple className="form-control" onChange={handlePick} disabled={disabled} />
      <small className="text-muted">You can select several images at once, or add more later.</small>

      {files.length > 0 && (
        <div className="d-flex flex-wrap gap-2 mt-2">
          {files.map((file, i) => (
            <div key={`${file.name}-${file.size}-${i}`} className="position-relative border rounded bg-light" style={{ width: 88, height: 88 }}>
              {urls[i] && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urls[i]} alt={file.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }} />
              )}
              <button
                type="button"
                className="btn btn-sm btn-danger position-absolute rounded-circle d-flex align-items-center justify-content-center p-0"
                style={{ width: 22, height: 22, top: -8, right: -8, lineHeight: 1 }}
                onClick={() => onChange(files.filter((_, idx) => idx !== i))}
                disabled={disabled}
                aria-label={`Remove ${file.name}`}>
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ============================================
// DRAWER
// ============================================

const AddServicesDrawer = () => {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState<FormState>(getInitialState)

  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  const [createService, { isLoading }] = useCreateServiceMutation()

  const resetForm = () => {
    setFormData(getInitialState())
    setLang('en')
    setShowErrors(false)
  }

  const isTabIncomplete = (code: Lang) => TEXT_FIELDS.some(({ key }) => tooShort(formData[key][code]))

  const handleTextChange = (key: TextKey, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: { ...prev[key], [lang]: value } }))
  }

  const handleStatusToggle = () => {
    setFormData((prev) => ({ ...prev, status: prev.status === 'active' ? 'inactive' : 'active' }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setShowErrors(true)

    // Validate both languages; jump to the first tab that is incomplete.
    for (const { code, name } of LANGS) {
      for (const { key, label } of TEXT_FIELDS) {
        if (tooShort(formData[key][code])) {
          setLang(code)
          toast.error(`Please enter the ${name} ${label.toLowerCase()} (at least ${MIN_LENGTH} characters)`)
          return
        }
      }
    }

    try {
      const payload = new FormData()

      TEXT_FIELDS.forEach(({ key }) => {
        payload.append(`${key}[en]`, formData[key].en.trim())
        payload.append(`${key}[ar]`, formData[key].ar.trim())
      })

      payload.append('status', formData.status)

      // same field name repeated -> backend receives an array of files
      // (capitalised names match the API: HangingImages / SliderImages)
      formData.hangingImages.forEach((file) => payload.append('HangingImages', file))
      formData.sliderImages.forEach((file) => payload.append('SliderImages', file))

      await createService(payload).unwrap()

      toast.success('Service created successfully')
      setOpen(false)
      resetForm()
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isAr = lang === 'ar'
  const langName = isAr ? 'Arabic' : 'English'
  const dir = isAr ? 'rtl' : 'ltr'

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add Services
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{
            background: 'rgba(0,0,0,0.5)',
            zIndex: 1040,
          }}
          onClick={() => setOpen(false)}
        />
      )}

      {/* DRAWER */}
      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '520px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add Service</h5>

          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="p-3">
            {/* LANGUAGE TABS */}
            <ul className="nav nav-tabs mb-3" role="tablist">
              {LANGS.map(({ code, tab }) => {
                const flagged = showErrors && isTabIncomplete(code)

                return (
                  <li className="nav-item" key={code} role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={lang === code}
                      className={`nav-link d-flex align-items-center gap-2 ${lang === code ? 'active' : ''}`}
                      onClick={() => setLang(code)}>
                      {tab}

                      {flagged && (
                        <span
                          className="rounded-circle bg-danger d-inline-block"
                          style={{ width: 8, height: 8 }}
                          title="Missing required fields"
                          aria-label="Missing required fields"
                        />
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>

            <Row>
              {/* TEXT FIELDS FOR THE OPEN LANGUAGE */}
              {TEXT_FIELDS.map(({ key, label, multiline }) => {
                const value = formData[key][lang]
                const invalid = showErrors && tooShort(value)

                const common = {
                  id: `addService-${key}`,
                  className: `form-control ${invalid ? 'is-invalid' : ''}`,
                  value,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleTextChange(key, e.target.value),
                  dir,
                  lang,
                  disabled: isLoading,
                }

                return (
                  <Col md={12} key={key}>
                    <div className="mb-3">
                      <label htmlFor={common.id} className="form-label">
                        {label} ({langName})*
                      </label>

                      {multiline ? <textarea rows={4} {...common} /> : <input type="text" {...common} />}

                      {invalid && <div className="invalid-feedback d-block">Enter at least {MIN_LENGTH} characters.</div>}
                    </div>
                  </Col>
                )
              })}

              {/* SHARED FIELDS */}
              <Col md={12}>
                <hr />

                <p className="text-muted small mb-3">Images and status are shared by both languages.</p>

                <MultiImageInput
                  label="Hanging Images"
                  files={formData.hangingImages}
                  onChange={(files) => setFormData((prev) => ({ ...prev, hangingImages: files }))}
                  disabled={isLoading}
                />

                <MultiImageInput
                  label="Slider Images"
                  files={formData.sliderImages}
                  onChange={(files) => setFormData((prev) => ({ ...prev, sliderImages: files }))}
                  disabled={isLoading}
                />
              </Col>

              {/* Status */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor="addServiceStatus">
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="addServiceStatus"
                        checked={formData.status === 'active'}
                        onChange={handleStatusToggle}
                        disabled={isLoading}
                        style={{ width: 46, height: 24, cursor: 'pointer' }}
                      />
                    </div>

                    <span className={`badge ${formData.status === 'active' ? 'bg-success' : 'bg-danger'}`}>
                      {formData.status === 'active' ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </Col>
            </Row>
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={() => setOpen(false)} disabled={isLoading}>
              Cancel
            </button>

            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isLoading}>
              <IconifyIcon icon="solar:diskette-broken" />
              {isLoading ? 'Adding...' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default AddServicesDrawer
