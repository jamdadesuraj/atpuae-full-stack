'use client'

import React, { useState } from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Nav, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import type { ILocalizedText } from '@/store/testimonialsApi'
import { useDeleteTestimonialMutation, useGetTestimonialsQuery } from '@/store/testimonialsApi'
import AddTestimonialDrawer from './AddTestimonialsDrawer'
import EditTestimonialDrawer from './EditTestimonialDrawer'

const COLUMN_COUNT = 8

type Lang = 'en' | 'ar'

const LANG_TABS: { key: Lang; label: string }[] = [
  { key: 'en', label: 'English' },
  { key: 'ar', label: 'العربية (Arabic)' },
]

// Shows the text for the selected language only (RTL for Arabic)
const LocalizedCell = ({ value, lang }: { value?: ILocalizedText; lang: Lang }) => (
  <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className={lang === 'ar' ? 'text-end' : ''}>
    {value?.[lang] || '-'}
  </div>
)

const TestimonialsPage = () => {
  const [lang, setLang] = useState<Lang>('en')
  // no argument: the admin panel sees active and inactive testimonials
  const { data: testimonials = [], isLoading, isError } = useGetTestimonialsQuery()
  const [deleteTestimonial] = useDeleteTestimonialMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this testimonial?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteTestimonial(id).unwrap()
      toast.success('Testimonial deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Failed to load testimonials</div>

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">All Testimonials List</CardTitle>

            <AddTestimonialDrawer />
          </div>

          <CardBody>
            {/* Language tabs */}
            <Nav variant="tabs" activeKey={lang} onSelect={(k) => k && setLang(k as Lang)} className="mb-3">
              {LANG_TABS.map((tab) => (
                <Nav.Item key={tab.key}>
                  <Nav.Link eventKey={tab.key} as="button" type="button">
                    {tab.label}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>

            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Sr No.</th>
                    <th>Full Name</th>
                    <th>Designation</th>
                    <th>Message</th>
                    <th>Rating</th>
                    <th>Image</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {testimonials.length ? (
                    testimonials.map((item, idx) => {
                      const rating = Math.max(0, Math.min(5, Number(item.rating) || 0))

                      return (
                        <tr key={item._id}>
                          <td>{idx + 1}</td>
                          <td>
                            <LocalizedCell value={item.clientName} lang={lang} />
                          </td>
                          <td>
                            <LocalizedCell value={item.designation} lang={lang} />
                          </td>
                          <td>
                            <LocalizedCell value={item.message} lang={lang} />
                          </td>
                          <td className="text-nowrap text-warning" title={`${rating} / 5`}>
                            {'★'.repeat(rating)}
                            <span className="text-muted">{'★'.repeat(5 - rating)}</span>
                          </td>
                          <td>
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.image} alt="Testimonial" width={60} height={60} className="rounded-circle object-fit-cover" />
                            ) : (
                              <span>No Image</span>
                            )}
                          </td>
                          <td>
                            <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                              {item.status}
                            </Badge>
                          </td>
                          <td>
                            <div className="d-flex gap-2">
                              <EditTestimonialDrawer item={item} />
                              <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => handleDelete(item._id)}>
                                <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center">
                        No data found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default TestimonialsPage