import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Package, Truck, Building2, ShieldCheck } from "lucide-react";
function Home() {
  const categories = [
    { name: "Cement", description: "Cement for everyday construction needs.", icon: Package },
    { name: "Sand", description: "Sand for building and finishing work.", icon: Building2 },
    { name: "Bricks", description: "Bricks for walls and structures.", icon: Building2 },
    { name: "Gravel", description: "Aggregates for a range of projects.", icon: Truck },
  ];
  return <div className="home-page">
    <section className="home-hero"><div className="home-hero-content"><span className="eyebrow">PARMAR BUILDING MATERIAL · JALANDHAR, PUNJAB</span><h1>Build strong.<br/><span>Build with confidence.</span></h1><p>Your source for essential building materials, including cement, sand, bricks and gravel. Tell us what your project needs.</p><div className="hero-actions"><Link className="btn btn-primary" to="/products">Explore products <ArrowRight size={18}/></Link><Link className="btn btn-outline" to="/contact">Request an enquiry</Link></div><div className="hero-note"><CheckCircle2 size={17}/> Building material supply for your project</div></div><div className="hero-art"><div className="hero-art-main"><Building2 size={82}/><strong>From foundation<br/>to finish.</strong><span>Materials for your next project</span></div><div className="hero-art-float"><Truck size={22}/><div><b>Material supply</b><small>Get in touch for availability</small></div></div></div></section>
    <section className="public-section"><div className="section-heading"><div><span className="eyebrow">WHAT WE SUPPLY</span><h2>Explore material categories</h2><p>Browse our main building material categories.</p></div><Link className="text-link" to="/products">All products <ArrowRight size={17}/></Link></div><div className="category-grid">{categories.map(({name,description,icon:Icon})=><Link className="category-card" to="/products" key={name}><div className="category-icon"><Icon size={28}/></div><h3>{name}</h3><p>{description}</p><span>Explore <ArrowRight size={16}/></span></Link>)}</div></section>
    <section className="why-section"><div className="why-art"><ShieldCheck size={78}/><h3>Parmar Building Material</h3><p>Your construction material partner</p></div><div className="why-copy"><span className="eyebrow">WHY CHOOSE US</span><h2>Practical support for your material requirements</h2><p>Whether you are planning a home, renovation or commercial project, get in touch with us to discuss the materials you need.</p><ul><li><CheckCircle2/> Multiple material categories</li><li><CheckCircle2/> Local supply network</li><li><CheckCircle2/> Enquiry support for your project</li><li><CheckCircle2/> A single point of contact</li></ul><Link className="btn btn-primary" to="/about">About our business <ArrowRight size={18}/></Link></div></section>
    <section className="home-cta"><div><span>PLANNING A PROJECT?</span><h2>Let's discuss your building material needs.</h2><p>Contact Parmar Building Material for product enquiries.</p></div><Link className="btn btn-light" to="/contact">Contact us <ArrowRight size={18}/></Link></section>
  </div>;
}
export default Home;
