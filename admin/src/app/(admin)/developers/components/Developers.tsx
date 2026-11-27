'use client'

import React, { useState } from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Nav, Row } from 'react-bootstrap'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import AddDeveloperDrawer from './AddDeveloperDrawer'
import EditDeveloperDrawer from './EditDeveloperDrawer'
import { ILocalizedText, useDeleteDeveloperMutation, useGetDevelopersQuery } from '@/store/developersAPI'

const COLUMN_COUNT = 6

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

const Developers = () => {
  const [lang, setLang] = useState<Lang>('en')
  const { data: developers = [], isLoading, isError } = useGetDevelopersQuery()
  const [deleteDeveloper] = useDeleteDeveloperMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this developer?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteDeveloper(id).unwrap()
      toast.success('Developer deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>
  if (isError) return <div>Failed to load developers</div>

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">All Developers List</CardTitle>
            <AddDeveloperDrawer />
          </div>

          <CardBody>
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
                    <th>Image</th>
                    <th>Developer Name</th>
                    <th>Short Desc</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {developers.length ? (
                    developers.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{idx + 1}</td>
                        <td>
                          {item.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.img} alt="Developer" width={120} height={70} className="rounded object-fit-cover" />
                          ) : (
                            <span>No Image</span>
                          )}
                        </td>
                        <td>
                          <LocalizedCell value={item.developerName} lang={lang} />
                        </td>
                        <td>
                          <LocalizedCell value={item.shortDesc} lang={lang} />
                        </td>
                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            <EditDeveloperDrawer item={item} />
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
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default Developers
