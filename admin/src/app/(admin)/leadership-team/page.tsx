import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import LeadershipTeam from './components/LeadershipTeam'

export const metadata: Metadata = { title: 'Leadership Team' }

const LeadershipTeamPage = () => {
  return (
    <>
      <PageTItle title="Leadership Team" />
      <LeadershipTeam />
    </>
  )
}

export default LeadershipTeamPage
