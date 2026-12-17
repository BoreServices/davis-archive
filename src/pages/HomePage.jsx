import { useEffect } from 'react'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import CommunityStats from '../components/CommunityStats'
import SecuritySection from '../components/SecuritySection'
import Integrations from '../components/Integrations'
import BottomCTA from '../components/BottomCTA'
import Footer from '../components/Footer'

export default function HomePage() {
  /* Safety net for instant jumps (anchors, page restore): reveal anything the
     IntersectionObserver might have skipped over between two frames. */
  useEffect(() => {
    let frame = 0
    const sweep = () => {
      frame = 0
      const limit = window.innerHeight * 0.98
      document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => {
        if (el.getBoundingClientRect().top < limit) el.classList.add('is-visible')
      })
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(sweep)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <CommunityStats />
        <SecuritySection />
        <Integrations />
        <BottomCTA />
      </main>
      <Footer />
    </>
  )
}
