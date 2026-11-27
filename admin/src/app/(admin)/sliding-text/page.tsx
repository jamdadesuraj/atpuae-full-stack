import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import SlidingText from './components/SlidingText'

export const metadata: Metadata = { title: 'Sliding Text' }

const SlidingTextPage = () => {
  return (
    <>
      <PageTItle title="Sliding Text" />
      <SlidingText />
    </>
  )
}

export default SlidingTextPage
