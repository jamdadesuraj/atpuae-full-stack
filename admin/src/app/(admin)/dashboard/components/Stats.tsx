'use client'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useGetContactQuery } from '@/store/contactApi'
import { useGetProjectsQuery } from '@/store/projectsApi'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import { useGetServicesQuery } from '@/store/servicesApi'
import { useGetOurTeamQuery } from '@/store/ourTeamApi'

type StatCardProps = {
  name: string
  icon: string
  bg: string
  amount: string
}

const StatsCard = ({ amount, icon, name, bg }: StatCardProps) => (
  <Col xs={12} sm={6} xl={3}>
    <Card className="overflow-hidden border-1" style={{ backgroundColor: bg }}>
      <CardBody>
        <Row className="align-items-center">
          <Col xs={5}>
            <div className="avatar-md bg-white bg-opacity-75 rounded flex-centered">
              <IconifyIcon icon={icon} className="fs-24" />
            </div>
          </Col>
          <Col xs={7} className="text-end">
            <p className="text-dark mb-1 text-truncate">{name}</p>
            <h4 className="text-dark mt-1 mb-0">{amount}</h4>
          </Col>
        </Row>
      </CardBody>
    </Card>
  </Col>
)

// number -> itself, array -> length, { data | items | ... : [] } -> that array's length
const countOf = (src: any): number => {
  if (typeof src === 'number') return src
  if (Array.isArray(src)) return src.length
  for (const k of ['data', 'items', 'results', 'products', 'enquiries', 'contacts', 'projects', 'team', 'members', 'services']) {
    if (Array.isArray(src?.[k])) return src[k].length
  }
  return 0
}

const format = (loading: boolean, value: number) => (loading ? '...' : value.toLocaleString())

const Stats = () => {
  const { data: contacts, isLoading: loadingContacts } = useGetContactQuery()
  const { data: projects, isLoading: loadingProjects } = useGetProjectsQuery()
  const { data: team, isLoading: loadingTeam } = useGetOurTeamQuery()
  const { data: services, isLoading: loadingServices } = useGetServicesQuery()

  const cards: StatCardProps[] = [
    {
      name: 'Total Enquiries',
      icon: 'solar:chat-round-dots-bold-duotone',
      bg: '#e7f1ff',
      amount: format(loadingContacts, countOf(contacts)),
    },
    {
      name: 'Total Projects',
      icon: 'solar:folder-with-files-bold-duotone',
      bg: '#e6f8ef',
      amount: format(loadingProjects, countOf(projects)),
    },
    {
      name: 'Total Team',
      icon: 'solar:users-group-rounded-bold-duotone',
      bg: '#fff4e0',
      amount: format(loadingTeam, countOf(team)),
    },
    {
      name: 'Total Services',
      icon: 'solar:settings-bold-duotone',
      bg: '#fdeaea',
      amount: format(loadingServices, countOf(services)),
    },
  ]

  return (
    <Col xxl={12}>
      <Row>
        <Col xs={12}>
          <div className="alert alert-primary text-truncate mb-3" role="alert">
            👋 Welcome to the Dashboard
          </div>
        </Col>
        {cards.map((item) => (
          <StatsCard key={item.name} {...item} />
        ))}
      </Row>
    </Col>
  )
}

export default Stats
