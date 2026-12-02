import { MotionConfig } from 'motion/react'
import { AboutSection } from './components/AboutSection'
import { ContactSection } from './components/ContactSection'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { HeroSection } from './components/HeroSection'
import { ScrollProgress } from './components/MotionPrimitives'
import { ProjectsSection } from './components/ProjectsSection'
import { StackSection } from './components/StackSection'
import { useLenis } from './hooks/useLenis'

export default function App() {
  useLenis()

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-[100svh] bg-[#0A0A0B] text-[#EDEDEA]">
        <a href="#conteudo" className="skip-link">
          Pular para o conteúdo
        </a>
        <ScrollProgress />
        <Header />

        <main id="conteudo">
          <HeroSection />
          <AboutSection />
          <ProjectsSection />
          <StackSection />
          <ContactSection />
        </main>

        <Footer />
      </div>
    </MotionConfig>
  )
}
