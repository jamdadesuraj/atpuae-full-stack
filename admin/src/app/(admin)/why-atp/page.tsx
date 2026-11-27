import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import AboutUs from './components/WhyAtp'
import WhyAtp from './components/WhyAtp'

export const metadata: Metadata = { title: 'Why ATP' }

const WhyAtpPage = () => {
  return (
    <>
      <PageTItle title="Why ATP" />
      <WhyAtp />
    </>
  )
}

export default WhyAtpPage
