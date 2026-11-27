'use client'

import React, { useRef, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { Col, Row } from 'react-bootstrap'
import { UnitStatus, useCreateProjectMutation } from '@/store/projectsApi'

type Lang = 'en' | 'ar'
type LocalizedText = { en: string; ar: string }

type TextKey = 'title' | 'subTitle' | 'brandName' | 'shortDesc' | 'desc'
type FileKey = 'img' | 'logo' | 'video'
// keys match the backend (PascalCase)
type UnitTextKey = 'Community' | 'PropertyName' | 'UnitType' | 'View' | 'Bedroom'

// the image is uploaded once and shared by both languages
type Amenity = { uid: string; name: LocalizedText; file: File | null; preview: string }
type UnitCount = { label: LocalizedText; count: string } // e.g. "1 BHK" -> 0
type AvailableUnit = {
  Community: LocalizedText
  PropertyName: LocalizedText
  UnitType: LocalizedText
  View: LocalizedText
  Bedroom: LocalizedText
  UnitCode: string
  Status: UnitStatus
}

type FormState = {
  title: LocalizedText
  subTitle: LocalizedText
  brandName: LocalizedText
  shortDesc: LocalizedText
  desc: LocalizedText
  tags: LocalizedText[]
  amenities: Amenity[]
  numberofUnits: UnitCount[]
  avalibleUnits: AvailableUnit[]
  status: 'active' | 'inactive'
  img: File | null
  logo: File | null
  video: File | null
}

const MIN_LENGTH = 2

const LANGS: { code: Lang; tab: string; name: string }[] = [
  { code: 'en', tab: 'English', name: 'English' },
  { code: 'ar', tab: 'العربية', name: 'Arabic' },
]

const TEXT_FIELDS: { key: TextKey; label: string; multiline: boolean }[] = [
  { key: 'title', label: 'Title', multiline: false },
  { key: 'subTitle', label: 'Sub-Title', multiline: false },
  { key: 'brandName', label: 'Brand Name', multiline: false },
  { key: 'shortDesc', label: 'Short Description', multiline: true },
  { key: 'desc', label: 'Description', multiline: true },
]

const FILE_FIELDS: { key: FileKey; label: string; accept: string }[] = [
  { key: 'img', label: 'Image', accept: 'image/*' },
  { key: 'logo', label: 'Logo', accept: 'image/*' },
  { key: 'video', label: 'Video', accept: 'video/*' },
]

const UNIT_TEXT_FIELDS: { key: UnitTextKey; label: string }[] = [
  { key: 'Community', label: 'Community' },
  { key: 'PropertyName', label: 'Property Name' },
  { key: 'UnitType', label: 'Unit Type' },
  { key: 'View', label: 'View' },
  { key: 'Bedroom', label: 'Bedroom' },
]

const UNIT_STATUSES: { value: UnitStatus; label: string }[] = [
  { value: 'Available', label: 'Available' },
  { value: 'Reserved', label: 'Reserved' },
  { value: 'Sold', label: 'Sold' },
]

const emptyText = (): LocalizedText => ({ en: '', ar: '' })
const uid = () => Math.random().toString(36).slice(2)

const emptyAmenity = (): Amenity => ({ uid: uid(), name: emptyText(), file: null, preview: '' })

const emptyAvailableUnit = (): AvailableUnit => ({
  Community: emptyText(),
  PropertyName: emptyText(),
  UnitType: emptyText(),
  View: emptyText(),
  Bedroom: emptyText(),
  UnitCode: '',
  Status: 'Available',
})

const getInitialState = (): FormState => ({
  title: emptyText(),
  subTitle: emptyText(),
  brandName: emptyText(),
  shortDesc: emptyText(),
  desc: emptyText(),
  tags: [],
  amenities: [],
  numberofUnits: [],
  avalibleUnits: [],
  status: 'active',
  img: null,
  logo: null,
  video: null,
})

const trimText = (t: LocalizedText): LocalizedText => ({ en: t.en.trim(), ar: t.ar.trim() })
const tooShort = (v: string) => v.trim().length < MIN_LENGTH
const badCount = (v: string) => v.trim() === '' || !Number.isInteger(Number(v)) || Number(v) < 0
const revokeIfBlob = (url?: string) => {
  if (url && url.startsWith('blob:')) URL.revokeObjectURL(url)
}

const SectionHeader = ({ title, addLabel, onAdd, disabled }: { title: string; addLabel: string; onAdd: () => void; disabled?: boolean }) => (
  <div className="d-flex justify-content-between align-items-center mb-2">
    <h6 className="fw-semibold mb-0">{title}</h6>
    <button type="button" className="btn btn-sm btn-outline-primary" onClick={onAdd} disabled={disabled}>
      {addLabel}
    </button>
  </div>
)

const AddProjectsDrawer = () => {
  const [open, setOpen] = useState(false)
  const [formData, setFormData] = useState<FormState>(getInitialState)
  const [formKey, setFormKey] = useState(0) // changing it clears every file input

  const [lang, setLang] = useState<Lang>('en')
  const [showErrors, setShowErrors] = useState(false)

  const [createProject, { isLoading }] = useCreateProjectMutation()

  // keep the latest amenities in a ref (handy for cleanup)
  const amenitiesRef = useRef(formData.amenities)
  amenitiesRef.current = formData.amenities

  const totalUnits = formData.numberofUnits.reduce((sum, u) => sum + (badCount(u.count) ? 0 : Number(u.count)), 0)

  const resetForm = () => {
    amenitiesRef.current.forEach((a) => revokeIfBlob(a.preview))
    setFormData(getInitialState())
    setLang('en')
    setShowErrors(false)
    setFormKey((k) => k + 1)
  }

  const isTabIncomplete = (code: Lang) =>
    TEXT_FIELDS.some(({ key }) => tooShort(formData[key][code])) ||
    formData.tags.some((tag) => tooShort(tag[code])) ||
    formData.amenities.some((a) => tooShort(a.name[code])) ||
    formData.numberofUnits.some((u) => tooShort(u.label[code])) ||
    formData.avalibleUnits.some((u) => UNIT_TEXT_FIELDS.some(({ key }) => tooShort(u[key][code])))

  const handleTextChange = (key: TextKey, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: { ...prev[key], [lang]: value } }))
  }

  // ---------- tags ----------
  const addTag = () => setFormData((prev) => ({ ...prev, tags: [...prev.tags, emptyText()] }))
  const removeTag = (i: number) => setFormData((prev) => ({ ...prev, tags: prev.tags.filter((_, idx) => idx !== i) }))
  const handleTagChange = (i: number, value: string) =>
    setFormData((prev) => ({ ...prev, tags: prev.tags.map((tag, idx) => (idx === i ? { ...tag, [lang]: value } : tag)) }))

  // ---------- amenities ----------
  const addAmenity = () => setFormData((prev) => ({ ...prev, amenities: [...prev.amenities, emptyAmenity()] }))

  const removeAmenity = (i: number) => {
    revokeIfBlob(formData.amenities[i]?.preview)
    setFormData((prev) => ({ ...prev, amenities: prev.amenities.filter((_, idx) => idx !== i) }))
  }

  const handleAmenityName = (i: number, value: string) =>
    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.map((a, idx) => (idx === i ? { ...a, name: { ...a.name, [lang]: value } } : a)),
    }))

  const handleAmenityFile = (i: number) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    revokeIfBlob(formData.amenities[i]?.preview)

    setFormData((prev) => ({
      ...prev,
      amenities: prev.amenities.map((a, idx) => (idx === i ? { ...a, file, preview: URL.createObjectURL(file) } : a)),
    }))
  }

  // ---------- number of units ----------
  const addUnitCount = () => setFormData((prev) => ({ ...prev, numberofUnits: [...prev.numberofUnits, { label: emptyText(), count: '' }] }))
  const removeUnitCount = (i: number) => setFormData((prev) => ({ ...prev, numberofUnits: prev.numberofUnits.filter((_, idx) => idx !== i) }))
  const handleUnitLabel = (i: number, value: string) =>
    setFormData((prev) => ({
      ...prev,
      numberofUnits: prev.numberofUnits.map((u, idx) => (idx === i ? { ...u, label: { ...u.label, [lang]: value } } : u)),
    }))
  const handleUnitCount = (i: number, value: string) =>
    setFormData((prev) => ({ ...prev, numberofUnits: prev.numberofUnits.map((u, idx) => (idx === i ? { ...u, count: value } : u)) }))

  // ---------- available units ----------
  const addAvailableUnit = () => setFormData((prev) => ({ ...prev, avalibleUnits: [...prev.avalibleUnits, emptyAvailableUnit()] }))
  const removeAvailableUnit = (i: number) => setFormData((prev) => ({ ...prev, avalibleUnits: prev.avalibleUnits.filter((_, idx) => idx !== i) }))
  const handleAvailableText = (i: number, key: UnitTextKey, value: string) =>
    setFormData((prev) => ({
      ...prev,
      avalibleUnits: prev.avalibleUnits.map((u, idx) => (idx === i ? { ...u, [key]: { ...u[key], [lang]: value } } : u)),
    }))
  const handleAvailableShared = (i: number, key: 'UnitCode' | 'Status', value: string) =>
    setFormData((prev) => ({
      ...prev,
      avalibleUnits: prev.avalibleUnits.map((u, idx) => (idx === i ? { ...u, [key]: key === 'Status' ? (value as UnitStatus) : value } : u)),
    }))

  // ---------- main files / status ----------
  const handleFile = (key: FileKey, accept: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null

    if (file) {
      const allowed = accept.split(',').map((a) => a.trim().replace('/*', '/'))
      if (!allowed.some((prefix) => file.type.startsWith(prefix))) {
        toast.error(accept.includes('video') ? 'Please select a video file' : 'Please select a valid image file')
        e.target.value = ''
        return
      }
    }

    setFormData((prev) => ({ ...prev, [key]: file }))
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

      if (isTabIncomplete(code)) {
        setLang(code)
        toast.error(`Please complete all tags, amenities, units and available units in the ${name} tab`)
        return
      }
    }

    // language-independent checks
    if (formData.amenities.some((a) => !a.file)) {
      toast.error('Amenities: an image is required for every amenity')
      return
    }
    if (formData.numberofUnits.some((u) => badCount(u.count))) {
      toast.error('Number of units: every count must be a whole number (0 or more)')
      return
    }
    if (formData.avalibleUnits.some((u) => !u.UnitCode.trim())) {
      toast.error('Available units: unit code is required for every row')
      return
    }

    // the backend requires all three files when creating
    if (!formData.img || !formData.logo || !formData.video) {
      toast.error('Image, logo and video are all required')
      return
    }

    try {
      const payload = new FormData()

      TEXT_FIELDS.forEach(({ key }) => {
        payload.append(`${key}[en]`, formData[key].en.trim())
        payload.append(`${key}[ar]`, formData[key].ar.trim())
      })

      // the backend reads these four fields as JSON strings
      payload.append('tags', JSON.stringify(formData.tags.map((tag) => ({ name: trimText(tag) }))))

      // amenity images are uploaded as files; fileIndex links each amenity to its file
      const amenityFiles: File[] = []
      const amenities = formData.amenities.map((a) => {
        amenityFiles.push(a.file as File)
        return { name: trimText(a.name), img: emptyText(), fileIndex: amenityFiles.length - 1 }
      })
      payload.append('amenities', JSON.stringify(amenities))
      amenityFiles.forEach((f) => payload.append('amenityImages', f))

      // count is localized in the API type -> same number for both languages
      payload.append(
        'numberofUnits',
        JSON.stringify(
          formData.numberofUnits.map((u) => {
            const count = String(Number(u.count))
            return { label: trimText(u.label), count: { en: count, ar: count } }
          }),
        ),
      )

      payload.append(
        'avalibleUnits',
        JSON.stringify(
          formData.avalibleUnits.map((u) => {
            const code = u.UnitCode.trim()
            return {
              Community: trimText(u.Community),
              PropertyName: trimText(u.PropertyName),
              UnitType: trimText(u.UnitType),
              View: trimText(u.View),
              Bedroom: trimText(u.Bedroom),
              UnitCode: { en: code, ar: code },
              Status: u.Status,
            }
          }),
        ),
      )

      payload.append('status', formData.status)

      FILE_FIELDS.forEach(({ key }) => {
        const file = formData[key]
        if (file) payload.append(key, file)
      })

      await createProject(payload).unwrap()

      toast.success('Project created successfully')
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
        Add Projects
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
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add Project</h5>

          <button
            type="button"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={() => setOpen(false)}
            aria-label="Close drawer">
            ✕
          </button>
        </div>

        <form key={formKey} onSubmit={handleSubmit} noValidate>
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
                  id: `addProject-${key}`,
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

              {/* TAGS */}
              <Col md={12}>
                <SectionHeader title={`Tags (${langName})`} addLabel="+ Add tag" onAdd={addTag} disabled={isLoading} />

                {formData.tags.length === 0 && <p className="text-muted small">No tags added yet.</p>}

                {formData.tags.map((tag, i) => (
                  <div key={i} className="d-flex gap-2 align-items-start mb-2">
                    <div className="flex-grow-1">
                      <input
                        type="text"
                        dir={dir}
                        lang={lang}
                        className={`form-control ${showErrors && tooShort(tag[lang]) ? 'is-invalid' : ''}`}
                        placeholder={`Tag ${i + 1} (${langName})*`}
                        value={tag[lang]}
                        onChange={(e) => handleTagChange(i, e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                    <button type="button" className="btn btn-soft-danger" onClick={() => removeTag(i)} disabled={isLoading}>
                      Remove
                    </button>
                  </div>
                ))}
              </Col>

              {/* AMENITIES */}
              <Col md={12} className="mt-3">
                <hr />
                <SectionHeader title={`Amenities (${langName})`} addLabel="+ Add amenity" onAdd={addAmenity} disabled={isLoading} />

                {formData.amenities.length === 0 && <p className="text-muted small">No amenities added yet.</p>}

                {formData.amenities.map((a, i) => (
                  <div key={a.uid} className="border rounded p-3 mb-2">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>Amenity {i + 1}</strong>
                      <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeAmenity(i)} disabled={isLoading}>
                        Remove
                      </button>
                    </div>

                    <div className="mb-2">
                      <label className="form-label">Name ({langName})*</label>
                      <input
                        type="text"
                        dir={dir}
                        lang={lang}
                        className={`form-control ${showErrors && tooShort(a.name[lang]) ? 'is-invalid' : ''}`}
                        value={a.name[lang]}
                        onChange={(e) => handleAmenityName(i, e.target.value)}
                        disabled={isLoading}
                      />
                    </div>

                    <div>
                      <label className="form-label">Image (shared by both languages)*</label>

                      {a.preview && (
                        <div className="border rounded p-2 bg-light mb-2 text-center">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={a.preview} alt="Amenity preview" style={{ height: 80, maxWidth: '100%', objectFit: 'contain' }} />
                        </div>
                      )}

                      <input
                        type="file"
                        accept="image/*"
                        className={`form-control ${showErrors && !a.preview ? 'is-invalid' : ''}`}
                        onChange={handleAmenityFile(i)}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                ))}
              </Col>

              {/* NUMBER OF UNITS */}
              <Col md={12} className="mt-3">
                <hr />
                <SectionHeader title="Number of Units" addLabel="+ Add unit type" onAdd={addUnitCount} disabled={isLoading} />

                {formData.numberofUnits.length === 0 && <p className="text-muted small">No unit types added yet (e.g. 1 BHK, 2 BHK).</p>}

                {formData.numberofUnits.map((u, i) => (
                  <div key={i} className="d-flex gap-2 align-items-start mb-2">
                    <div className="flex-grow-1">
                      <input
                        type="text"
                        dir={dir}
                        lang={lang}
                        className={`form-control ${showErrors && tooShort(u.label[lang]) ? 'is-invalid' : ''}`}
                        placeholder={`Label, e.g. 1 BHK (${langName})*`}
                        value={u.label[lang]}
                        onChange={(e) => handleUnitLabel(i, e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                    <div style={{ width: 110 }}>
                      <input
                        type="number"
                        min={0}
                        className={`form-control ${showErrors && badCount(u.count) ? 'is-invalid' : ''}`}
                        placeholder="Count*"
                        value={u.count}
                        onChange={(e) => handleUnitCount(i, e.target.value)}
                        disabled={isLoading}
                      />
                    </div>
                    <button type="button" className="btn btn-soft-danger" onClick={() => removeUnitCount(i)} disabled={isLoading}>
                      Remove
                    </button>
                  </div>
                ))}

                <div className="d-flex justify-content-between align-items-center bg-light rounded px-3 py-2 mt-2">
                  <span className="fw-semibold">Total Units (auto)</span>
                  <span className="badge bg-dark fs-6">{totalUnits}</span>
                </div>
              </Col>

              {/* AVAILABLE UNITS */}
              <Col md={12} className="mt-3">
                <hr />
                <SectionHeader title={`Available Units (${langName})`} addLabel="+ Add unit" onAdd={addAvailableUnit} disabled={isLoading} />

                {formData.avalibleUnits.length === 0 && <p className="text-muted small">No available units added yet.</p>}

                {formData.avalibleUnits.map((u, i) => (
                  <div key={i} className="border rounded p-3 mb-2">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>Unit {i + 1}</strong>
                      <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeAvailableUnit(i)} disabled={isLoading}>
                        Remove
                      </button>
                    </div>

                    <Row>
                      {UNIT_TEXT_FIELDS.map(({ key, label }) => (
                        <Col md={6} key={key}>
                          <div className="mb-2">
                            <label className="form-label">
                              {label} ({langName})*
                            </label>
                            <input
                              type="text"
                              dir={dir}
                              lang={lang}
                              className={`form-control ${showErrors && tooShort(u[key][lang]) ? 'is-invalid' : ''}`}
                              value={u[key][lang]}
                              onChange={(e) => handleAvailableText(i, key, e.target.value)}
                              disabled={isLoading}
                            />
                          </div>
                        </Col>
                      ))}

                      <Col md={6}>
                        <div className="mb-2">
                          <label className="form-label">Unit Code (shared)*</label>
                          <input
                            type="text"
                            className={`form-control ${showErrors && !u.UnitCode.trim() ? 'is-invalid' : ''}`}
                            value={u.UnitCode}
                            onChange={(e) => handleAvailableShared(i, 'UnitCode', e.target.value)}
                            disabled={isLoading}
                          />
                        </div>
                      </Col>

                      <Col md={6}>
                        <label className="form-label">Status (shared)</label>
                        <select
                          className="form-select"
                          value={u.Status}
                          onChange={(e) => handleAvailableShared(i, 'Status', e.target.value)}
                          disabled={isLoading}>
                          {UNIT_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </Col>
                    </Row>
                  </div>
                ))}
              </Col>

              {/* SHARED FILES */}
              <Col md={12} className="mt-3">
                <hr />

                <p className="text-muted small mb-3">Files and status are shared by both languages.</p>
              </Col>

              {FILE_FIELDS.map(({ key, label, accept }) => (
                <Col md={12} key={key}>
                  <div className="mb-3">
                    <label className="form-label" htmlFor={`addProject-file-${key}`}>
                      {label}*
                    </label>

                    <input
                      id={`addProject-file-${key}`}
                      type="file"
                      accept={accept}
                      className="form-control"
                      onChange={handleFile(key, accept)}
                      disabled={isLoading}
                    />
                  </div>
                </Col>
              ))}

              {/* Status */}
              <Col md={12}>
                <div className="mb-3">
                  <label className="form-label d-block fw-semibold" htmlFor="addProjectStatus">
                    Status
                  </label>

                  <div className="d-flex align-items-center gap-3">
                    <div className="form-check form-switch mb-0">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        role="switch"
                        id="addProjectStatus"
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

export default AddProjectsDrawer
