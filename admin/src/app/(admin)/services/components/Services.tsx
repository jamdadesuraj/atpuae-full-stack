'use client'

import React, { useState } from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Nav, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import AddServicesDrawer from './AddServicesDrawer'
import EditServicesDrawer from './EditServicesDrawer'
import { ILocalizedText, useDeleteServiceMutation, useGetServicesQuery } from '@/store/servicesApi'

const COLUMN_COUNT = 7
const PAGE_SIZE = 20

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

const Services = () => {
  const [lang, setLang] = useState<Lang>('en')
  const [page, setPage] = useState(1)

  // don't pass `lang` to the API here: the table needs the full { en, ar } objects
  const { data, isLoading, isError } = useGetServicesQuery({ page, limit: PAGE_SIZE })
  const [deleteService] = useDeleteServiceMutation()

  const services = data?.data ?? []
  const meta = data?.meta

  // SINGLE DELETE
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this service?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteService(id).unwrap()
      toast.success('Service deleted successfully')

      // if the last item on a page was deleted, step back one page
      if (services.length === 1 && page > 1) setPage((p) => p - 1)
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Failed to load services</div>

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">All Services List</CardTitle>

            <AddServicesDrawer />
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
                    <th>Title</th>
                    <th>Sub Title</th>
                    <th>Short Desc</th>
                    <th>Images</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {services.length ? (
                    services.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{(page - 1) * PAGE_SIZE + idx + 1}</td>
                        <td>
                          <LocalizedCell value={item.title} lang={lang} />
                        </td>
                        <td>
                          <LocalizedCell value={item.subTitle} lang={lang} />
                        </td>
                        <td>
                          <LocalizedCell value={item.shortDesc} lang={lang} />
                        </td>
                        <td>
                          {item.HangingImages?.length ? (
                            <div className="d-flex align-items-center gap-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={item.HangingImages[0]} alt="Service" width={80} height={60} className="rounded object-fit-cover" />
                              <small className="text-muted">
                                {item.HangingImages.length} hanging / {item.SliderImages?.length ?? 0} slider
                              </small>
                            </div>
                          ) : (
                            <span>No Media</span>
                          )}
                        </td>
                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <EditServicesDrawer item={item} />
                            <button type="button" className="btn btn-soft-danger btn-sm" onClick={() => handleDelete(item._id)}>
                              <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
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

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="d-flex justify-content-between align-items-center mt-3">
                <small className="text-muted">
                  Page {meta.page} of {meta.totalPages} ({meta.total} services)
                </small>
                <div className="d-flex gap-2">
                  <button type="button" className="btn btn-outline-secondary btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    disabled={page >= meta.totalPages}
                    onClick={() => setPage((p) => p + 1)}>
                    Next
                  </button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default Services
