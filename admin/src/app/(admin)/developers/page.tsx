import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Developers from './components/Developers'

export const metadata: Metadata = { title: ' Banner' }

const DevelopersPage = () => {
  return (
    <>
      <PageTItle title="Developers" />
      <Developers />
    </>
  )
}

export default DevelopersPage
