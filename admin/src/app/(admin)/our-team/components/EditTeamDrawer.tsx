'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import type { ILocalizedText, IOurTeam } from '@/store/ourTeamApi'
import { useUpdateOurTeamMutation } from '@/store/ourTeamApi'

type Lang = 'en' | 'ar'

// keys must match the backend schema exactly
type TextKey = 'name' | 'designation' | 'shortDesc'

type FormState = {
  name: ILocalizedText
  designation: ILocalizedText
  shortDesc: ILocalizedText
  img: File | null
}

const MIN_LENGTH = 2

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

const TEXT_FIELDS: { key: TextKey; label: string; multiline: boolean }[] = [
  { key: 'name', label: 'Full Name', multiline: false },
  { key: 'designation', label: 'Designation', multiline: false },
  { key: 'shortDesc', label: 'Short Description', multiline: true },
]

const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const buildFormState = (item: IOurTeam): FormState => ({
  name: toText(item.name),
  designation: toText(item.designation),
  shortDesc: toText(item.shortDesc),
  img: null,
})

const EditTeamDrawer = ({ item }: { item: IOurTeam }) => {
  const [open, setOpen] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [updateTeam, { isLoading }] = useUpdateOurTeamMutation()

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

    setPreview(item.img ?? '')
  }

  // Always start from the latest saved values when the drawer opens
  // (also discards anything typed before a cancelled edit)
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

  // ============================================
  // FILE CHANGE + PREVIEW
  // ============================================

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    setFormData((prev) => ({ ...prev, img: file }))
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

      // bracket keys -> backend receives { name: { en, ar } }
      TEXT_FIELDS.forEach(({ key }) => {
        data.append(`${key}[en]`, formData[key].en.trim())
        data.append(`${key}[ar]`, formData[key].ar.trim())
      })

      // only send an image when a new one was picked; otherwise the server keeps the old one
      if (formData.img) {
        data.append('img', formData.img)
      }

      await updateTeam({ id: item._id, data }).unwrap()

      toast.success('Team member updated successfully')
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
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit team member">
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
          <h5 className="mb-0 fw-bold">Edit Team</h5>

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
                  id: `editTeam-${key}-${item._id}`,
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

              {/* SHARED IMAGE */}
              <Col md={12}>
                <hr />

                <p className="text-muted small mb-3">The image is shared by both languages.</p>
              </Col>

              {/* IMAGE PREVIEW */}
              {preview && (
                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">{formData.img ? 'New Preview' : 'Current Image'}</label>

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
                        alt="Team member preview"
                        style={{ width: '100%', height: '220px', objectFit: 'contain', borderRadius: '8px' }}
                      />
                    </div>
                  </div>
                </Col>
              )}

              {/* FILE INPUT */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label" htmlFor={`editTeamImage-${item._id}`}>
                    Image (optional)
                  </label>

                  <input
                    id={`editTeamImage-${item._id}`}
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

export default EditTeamDrawer
