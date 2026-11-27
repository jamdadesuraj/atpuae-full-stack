'use client'

import React, { useEffect, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { IServices, useUpdateServiceMutation } from '@/store/servicesApi'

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
  hangingExisting: string[] // saved images that are kept
  hangingNew: File[] // newly added images
  sliderExisting: string[]
  sliderNew: File[]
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

const toText = (x?: Partial<LocalizedText>): LocalizedText => ({ en: x?.en || '', ar: x?.ar || '' })

const buildFormState = (item: IServices): FormState => ({
  title: toText(item.title),
  subTitle: toText(item.subTitle),
  shortDesc: toText(item.shortDesc),
  desc: toText(item.desc),
  hangingExisting: item.HangingImages ?? [],
  hangingNew: [],
  sliderExisting: item.SliderImages ?? [],
  sliderNew: [],
  status: item.status || 'active',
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
// MULTI IMAGE EDITOR (saved images + newly added images)
// ============================================

const Thumb = ({ src, alt, badge, onRemove, disabled }: { src?: string; alt: string; badge?: string; onRemove: () => void; disabled?: boolean }) => (
  <div className="position-relative border rounded bg-light" style={{ width: 88, height: 88 }}>
    {src && (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 6 }} />
    )}
    {badge && (
      <span className="badge bg-success position-absolute" style={{ bottom: 2, left: 2, fontSize: 10 }}>
        {badge}
      </span>
    )}
    <button
      type="button"
      className="btn btn-sm btn-danger position-absolute rounded-circle d-flex align-items-center justify-content-center p-0"
      style={{ width: 22, height: 22, top: -8, right: -8, lineHeight: 1 }}
      onClick={onRemove}
      disabled={disabled}
      aria-label={`Remove ${alt}`}>
      ✕
    </button>
  </div>
)

const MultiImageEditor = ({
  label,
  existing,
  newFiles,
  onExistingChange,
  onNewChange,
  disabled,
}: {
  label: string
  existing: string[]
  newFiles: File[]
  onExistingChange: (urls: string[]) => void
  onNewChange: (files: File[]) => void
  disabled?: boolean
}) => {
  const urls = useObjectUrls(newFiles)

  const handlePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? [])
    e.target.value = '' // lets the same file be picked again later

    if (picked.length === 0) return

    const valid = picked.filter((f) => f.type.startsWith('image/'))
    if (valid.length !== picked.length) toast.error('Only image files are allowed')

    if (valid.length > 0) onNewChange([...newFiles, ...valid])
  }

  const total = existing.length + newFiles.length

  return (
    <div className="mb-3">
      <label className="form-label fw-semibold">
        {label} {total > 0 && <span className="badge bg-secondary ms-1">{total}</span>}
      </label>

      {total > 0 && (
        <div className="d-flex flex-wrap gap-2 mb-2">
          {existing.map((url, i) => (
            <Thumb
              key={`old-${url}-${i}`}
              src={url}
              alt={`${label} ${i + 1}`}
              onRemove={() => onExistingChange(existing.filter((_, idx) => idx !== i))}
              disabled={disabled}
            />
          ))}

          {newFiles.map((file, i) => (
            <Thumb
              key={`new-${file.name}-${file.size}-${i}`}
              src={urls[i]}
              alt={file.name}
              badge="New"
              onRemove={() => onNewChange(newFiles.filter((_, idx) => idx !== i))}
              disabled={disabled}
            />
          ))}
        </div>
      )}

      <input type="file" accept="image/*" multiple className="form-control" onChange={handlePick} disabled={disabled} />
      <small className="text-muted">Remove saved images with ✕, or select several new images to add.</small>
    </div>
  )
}

// ============================================
// DRAWER
// ============================================

const EditServicesDrawer = ({ item }: { item: IServices }) => {
  const [open, setOpen] = useState(false)

  const [updateService, { isLoading }] = useUpdateServiceMutation()

  const [formData, setFormData] = useState<FormState>(() => buildFormState(item))

  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    setFormData(buildFormState(item))
    setLang('en')
    setShowErrors(false)
    setOpen(true)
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
      const data = new FormData()

      TEXT_FIELDS.forEach(({ key }) => {
        data.append(`${key}[en]`, formData[key].en.trim())
        data.append(`${key}[ar]`, formData[key].ar.trim())
      })

      data.append('status', formData.status)

      // saved images that are kept (always sent, so removing every image also works)
      // NOTE: the backend must read these two field names
      data.append('existingHangingImages', JSON.stringify(formData.hangingExisting))
      data.append('existingSliderImages', JSON.stringify(formData.sliderExisting))

      // newly added images (capitalised names match the API)
      formData.hangingNew.forEach((file) => data.append('HangingImages', file))
      formData.sliderNew.forEach((file) => data.append('SliderImages', file))

      await updateService({ id: item._id, data }).unwrap()

      toast.success('Service updated successfully')
      setOpen(false)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isAr = lang === 'ar'
  const langName = isAr ? 'Arabic' : 'English'
  const dir = isAr ? 'rtl' : 'ltr'

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit service">
        <IconifyIcon icon="solar:pen-2-broken" />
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
          <h5 className="mb-0 fw-bold">Edit Service</h5>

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
                  id: `editService-${key}-${item._id}`,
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

                <MultiImageEditor
                  label="Hanging Images"
                  existing={formData.hangingExisting}
                  newFiles={formData.hangingNew}
                  onExistingChange={(urls) => setFormData((prev) => ({ ...prev, hangingExisting: urls }))}
                  onNewChange={(files) => setFormData((prev) => ({ ...prev, hangingNew: files }))}
                  disabled={isLoading}
                />

                <MultiImageEditor
                  label="Slider Images"
                  existing={formData.sliderExisting}
                  newFiles={formData.sliderNew}
                  onExistingChange={(urls) => setFormData((prev) => ({ ...prev, sliderExisting: urls }))}
                  onNewChange={(files) => setFormData((prev) => ({ ...prev, sliderNew: files }))}
                  disabled={isLoading}
                />
              </Col>

              {/* Status */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor={`editServiceStatus-${item._id}`}>
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id={`editServiceStatus-${item._id}`}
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
              {isLoading ? 'Updating...' : 'Update'}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default EditServicesDrawer
