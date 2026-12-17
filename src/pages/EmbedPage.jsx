import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import EmbedBuilder from '../components/embed/EmbedBuilder'
import '../styles/embed-builder.css'

export default function EmbedPage() {
  return (
    <div className="embed-route">
      <Navbar />
      <EmbedBuilder />
      <Footer />
    </div>
  )
}
