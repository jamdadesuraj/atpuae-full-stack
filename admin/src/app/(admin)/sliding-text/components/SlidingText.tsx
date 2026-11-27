'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import type { ILocalizedText } from '@/store/aboutUsApi'
import { useCreateSlidingTextMutation, useGetSlidingTextQuery, useUpdateSlidingTextMutation } from '@/store/slidingTextApi'

const MIN_LENGTH = 2

const emptyText = (): ILocalizedText => ({ en: '', ar: '' })
const toText = (x?: Partial<ILocalizedText>): ILocalizedText => ({ en: x?.en ?? '', ar: x?.ar ?? '' })

const tooShort = (v: string) => v.trim().length < MIN_LENGTH

// ============================================
// PAGE
// ============================================

const SlidingText = () => {
  const { data: list, isLoading } = useGetSlidingTextQuery()
  const [createItem, { isLoading: creating }] = useCreateSlidingTextMutation()
  const [updateItem, { isLoading: updating }] = useUpdateSlidingTextMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [submitted, setSubmitted] = useState(false)
  // one row per sliding text, each with both languages
  const [values, setValues] = useState<ILocalizedText[]>([emptyText()])

  // ============================================
  // LOAD EXISTING DATA
  // ============================================

  useEffect(() => {
    if (!item) return

    const saved = ((item as any).values ?? []).map(toText)
    setValues(saved.length > 0 ? saved : [emptyText()])
  }, [item])

  // ============================================
  // HANDLERS
  // ============================================

  const addValue = () => setValues((prev) => [...prev, emptyText()])
  const removeValue = (i: number) => setValues((prev) => prev.filter((_, idx) => idx !== i))
  const setValue = (i: number, lang: 'en' | 'ar', value: string) =>
    setValues((prev) => prev.map((v, idx) => (idx === i ? { ...v, [lang]: value } : v)))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    if (values.length === 0) {
      toast.error('Please add at least one value')
      return
    }

    if (values.some((v) => tooShort(v.en) || tooShort(v.ar))) {
      toast.error(`Please fill both English and Arabic for every value (min ${MIN_LENGTH} characters)`)
      return
    }

    try {
      const data = new FormData()

      values.forEach((v, i) => {
        data.append(`values[${i}][en]`, v.en.trim())
        data.append(`values[${i}][ar]`, v.ar.trim())
      })

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('Updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('Created successfully')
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

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader className="d-flex justify-content-between align-items-center">
          <CardTitle as="h4" className="mb-0">
            Sliding Text
          </CardTitle>

          <button type="button" className="btn btn-sm btn-outline-primary" onClick={addValue} disabled={busy}>
            + Add value
          </button>
        </CardHeader>

        <CardBody>
          {values.length === 0 && <p className="text-muted">No values added yet.</p>}

          {values.map((v, i) => (
            <div key={i} className="border rounded p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong>Value {String(i + 1).padStart(2, '0')}</strong>
                <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeValue(i)} disabled={busy}>
                  Remove
                </button>
              </div>

              <Row>
                <Col md={6}>
                  <div className="mb-2">
                    <label className="form-label">English*</label>
                    <input
                      type="text"
                      dir="ltr"
                      lang="en"
                      className={`form-control ${submitted && tooShort(v.en) ? 'is-invalid' : ''}`}
                      value={v.en}
                      onChange={(e) => setValue(i, 'en', e.target.value)}
                      disabled={busy}
                    />
                  </div>
                </Col>

                <Col md={6}>
                  <div className="mb-2">
                    <label className="form-label">Arabic*</label>
                    <input
                      type="text"
                      dir="rtl"
                      lang="ar"
                      className={`form-control ${submitted && tooShort(v.ar) ? 'is-invalid' : ''}`}
                      value={v.ar}
                      onChange={(e) => setValue(i, 'ar', e.target.value)}
                      disabled={busy}
                    />
                  </div>
                </Col>
              </Row>
            </div>
          ))}

          <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
            {busy ? 'Please wait...' : item?._id ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default SlidingText
