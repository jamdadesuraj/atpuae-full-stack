import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import SeoPages from './components/SeoPages'

export const metadata: Metadata = { title: 'SEO Pages' }

const SeoPagesPage = () => {
  return (
    <>
      <PageTItle title="SEO Pages" />
      <SeoPages />
    </>
  )
}

export default SeoPagesPage
