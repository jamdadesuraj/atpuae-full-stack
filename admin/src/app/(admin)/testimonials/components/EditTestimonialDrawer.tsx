'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import type { ILocalizedText, ITestimonials } from '@/store/testimonialsApi'
import { useUpdateTestimonialMutation } from '@/store/testimonialsApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'clientName' | 'designation' | 'message'

type FormState = {
  clientName: ILocalizedText
  designation: ILocalizedText
  message: ILocalizedText
  rating: number
  status: 'active' | 'inactive'
  image: File | null
}

const MIN_LENGTH = 2

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

const TEXT_FIELDS: { key: TextKey; label: string; multiline: boolean }[] = [
  { key: 'clientName', label: 'Full Name', multiline: false },
  { key: 'designation', label: 'Designation', multiline: false },
  { key: 'message', label: 'Testimonial Message', multiline: true },
]

const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const buildFormState = (item: ITestimonials): FormState => ({
  clientName: toText(item.clientName),
  designation: toText(item.designation),
  message: toText(item.message),
  rating: Number(item.rating) || 5,
  status: item.status || 'active',
  image: null,
})

const EditTestimonialDrawer = ({ item }: { item: ITestimonials }) => {
  const [open, setOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [updateTestimonial, { isLoading }] = useUpdateTestimonialMutation()

  const [formData, setFormData] = useState<FormState>(() => buildFormState(item))

  // Active language tab, and whether to flag incomplete tabs (after a submit attempt)
  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  const [preview, setPreview] = useState<string>('')

  // ============================================
  // LOAD EXISTING DATA (from the list row, no extra request)
  // ============================================

  const resetFromItem = () => {
    setFormData(buildFormState(item))
    setLang('en')
    setShowErrors(false)

    if (fileInputRef.current) fileInputRef.current.value = ''

    setPreview(item.image ?? '')
  }

  // Always start from the latest saved values when the drawer opens
  const openDrawer = () => {
    resetFromItem()
    setOpen(true)
  }

  // ============================================
  // CLEANUP OBJECT URL
  // ============================================

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) {
        URL.revokeObjectURL(preview)
      }
    }
  }, [preview])

  // ============================================
  // INPUT CHANGE
  // ============================================

  const isTabIncomplete = (code: Lang) => TEXT_FIELDS.some(({ key }) => formData[key][code].trim().length < MIN_LENGTH)

  const handleTextChange = (key: TextKey, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [key]: { ...prev[key], [lang]: value },
    }))
  }

  const handleStatusToggle = () => {
    setFormData((prev) => ({
      ...prev,
      status: prev.status === 'active' ? 'inactive' : 'active',
    }))
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    setFormData((prev) => ({ ...prev, image: file }))
    setPreview(URL.createObjectURL(file)) // old blob is revoked by the cleanup effect
  }

  // ============================================
  // SUBMIT
  // ============================================

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setShowErrors(true)

    // Validate both languages; jump to the first tab that is incomplete.
    for (const { code, name } of LANGS) {
      for (const { key, label } of TEXT_FIELDS) {
        if (formData[key][code].trim().length < MIN_LENGTH) {
          setLang(code)
          toast.error(`Please enter the ${name} ${label.toLowerCase()} (at least ${MIN_LENGTH} characters)`)
          return
        }
      }
    }

    try {
      const data = new FormData()

      // bracket keys -> backend receives { clientName: { en, ar } }
      TEXT_FIELDS.forEach(({ key }) => {
        data.append(`${key}[en]`, formData[key].en.trim())
        data.append(`${key}[ar]`, formData[key].ar.trim())
      })
      data.append('rating', String(formData.rating))
      data.append('status', formData.status)

      // only send an image when a new one was picked; otherwise the server keeps the old one
      if (formData.image) {
        data.append('image', formData.image)
      }

      await updateTestimonial({ id: item._id, data }).unwrap()

      toast.success('Testimonial updated successfully')
      setOpen(false)
      // list refetches automatically (tags); drawer re-syncs on next open
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isAr = lang === 'ar'
  const langName = isAr ? 'Arabic' : 'English'

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit testimonial">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      {/* OVERLAY */}
      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100"
          style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }}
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
          <h5 className="mb-0 fw-bold">Edit Testimonial</h5>

          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        {/* noValidate: our own validation switches to the tab that needs attention */}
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
              {/* FIELDS FOR THE OPEN LANGUAGE */}
              {TEXT_FIELDS.map(({ key, label, multiline }) => {
                const value = formData[key][lang]
                const invalid = showErrors && value.trim().length < MIN_LENGTH

                const common = {
                  id: `editTestimonial-${key}-${item._id}`,
                  className: `form-control ${invalid ? 'is-invalid' : ''}`,
                  value,
                  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleTextChange(key, e.target.value),
                  dir: isAr ? 'rtl' : 'ltr',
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

                <p className="text-muted small mb-3">Rating, image and status are shared by both languages.</p>

                {/* Rating */}
                <div className="mb-3">
                  <label className="form-label" htmlFor={`editTestimonialRating-${item._id}`}>
                    Rating*
                  </label>

                  <select
                    id={`editTestimonialRating-${item._id}`}
                    className="form-select"
                    value={formData.rating}
                    onChange={(e) => setFormData((prev) => ({ ...prev, rating: Number(e.target.value) }))}
                    disabled={isLoading}>
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {'★'.repeat(n)} ({n})
                      </option>
                    ))}
                  </select>
                </div>
              </Col>

              {/* IMAGE PREVIEW */}
              {preview && (
                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">{formData.image ? 'New Preview' : 'Current Image'}</label>

                    <div
                      className="border rounded p-2 bg-light"
                      style={{
                        width: '100%',
                        minHeight: '200px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}>
                      {/* plain <img>: works with blob: URLs and any Cloudinary domain */}
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={preview}
                        alt="Testimonial preview"
                        style={{ width: '100%', height: '220px', objectFit: 'contain', borderRadius: '8px' }}
                      />
                    </div>
                  </div>
                </Col>
              )}

              {/* FILE INPUT */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label" htmlFor={`editTestimonialImage-${item._id}`}>
                    Image (optional)
                  </label>

                  <input
                    id={`editTestimonialImage-${item._id}`}
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleFile}
                    disabled={isLoading}
                  />

                  <small className="text-muted">Select an image to replace the current one.</small>
                </div>
              </Col>

              {/* Status */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor={`editTestimonialStatus-${item._id}`}>
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id={`editTestimonialStatus-${item._id}`}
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

export default EditTestimonialDrawer