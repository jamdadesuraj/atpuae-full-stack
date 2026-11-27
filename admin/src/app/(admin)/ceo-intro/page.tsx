import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import CEOIntro from './components/CEOIntro'

export const metadata: Metadata = { title: 'CEO Intro' }

const CEOIntroPage = () => {
  return (
    <>
      <PageTItle title="CEO Intro" />
      <CEOIntro />
    </>
  )
}

export default CEOIntroPage
