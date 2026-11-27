import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Developers from './components/Projects'
import Projects from './components/Projects'

export const metadata: Metadata = { title: ' Projects' }

const ProjectsPage = () => {
  return (
    <>
      <PageTItle title="Projects" />
      <Projects />
    </>
  )
}

export default ProjectsPage
