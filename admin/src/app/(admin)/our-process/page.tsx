import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import OurProcess from './components/OurProcess'

export const metadata: Metadata = { title: 'Our Process' }

const OurProcessPage = () => {
  return (
    <>
      <PageTItle title="Our Process" />
      <OurProcess />
    </>
  )
}

export default OurProcessPage
