import { Link } from 'react-router-dom'
import HeroSlider from '../components/HeroSlider.jsx'
import ContactLinks from '../components/ContactLinks.jsx'

const newest = (items = []) => [...items].sort((a, b) => b.date.localeCompare(a.date))

const Cards = ({ items = [] }) => (
  <div className="cards">
    {items.map((item, i) => (
      <article key={i}>
        {item.date && <time dateTime={item.date}>{item.date}</time>}
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </article>
    ))}
  </div>
)

const Page = ({ title, children }) => (
  <>
    <div className="page-title"><div className="container"><h1>{title}</h1></div></div>
    <div className="container section">{children}</div>
  </>
)

export const Home = ({ c }) => (
  <>
    <HeroSlider slides={c.slides} />

    <div className="container tiles">
      <Link to="/about">About Us <span>→</span></Link>
      <Link to="/updates">Latest Updates <span>→</span></Link>
      <Link to="/contact">Contact Us <span>→</span></Link>
    </div>

    <section className="container section">
      <h2>What we are trying to do</h2>
      <Cards items={c.activities} />
    </section>

    <section className="band">
      <div className="container">
        <h2>Our mission</h2>
        <p>{c.mission}</p>
      </div>
    </section>

    <section className="container section">
      <h2>Latest updates</h2>
      <Cards items={newest(c.updates).slice(0, 3)} />
      <Link to="/updates" className="button">View all updates</Link>
    </section>
  </>
)

export const About = ({ c }) => (
  <Page title={`About ${c.siteName}`}>
    <p>{c.about}</p>
    <h2>Our mission</h2>
    <p>{c.mission}</p>
  </Page>
)

export const Updates = ({ c }) => (
  <Page title="Updates">
    <Cards items={newest(c.updates)} />
  </Page>
)

export const Contact = ({ c }) => (
  <Page title="Contact">
    <ContactLinks contact={c.contact} />
  </Page>
)

export const NotFound = () => (
  <Page title="Page not found">
    <Link to="/" className="button">Back to home</Link>
  </Page>
)