import { useEffect, useRef, useState } from 'react';
import { Menu, X, Phone, Mail, MapPin, Clock, Award, Sparkles, Users, ChevronDown, ArrowRight, Star, Send, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';
import { submitContactForm } from '../lib/supabase';

function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTheme, setCurrentTheme] = useState(0);
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canvasVisible, setCanvasVisible] = useState(true);
  const animationFrameRef = useRef<number | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', message: '' });
  const [formStatus, setFormStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [formError, setFormError] = useState<string>('');

  const themes = [
    { name: 'Dawn', bg: '#F2B7A9', accent: '#38BFB5', sun: '#FFB347' },
    { name: 'Morning', bg: '#E8D5C4', accent: '#4A90A4', sun: '#FFD700' },
    { name: 'Noon', bg: '#FAE5D3', accent: '#2C7A7B', sun: '#FFA500' },
    { name: 'Sunset', bg: '#D4A5A5', accent: '#8A5F8F', sun: '#FF6B6B' },
    { name: 'Dusk', bg: '#B8A0B8', accent: '#CC845C', sun: '#DA70D6' }
  ];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrollY(currentScrollY);
      const windowHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = (currentScrollY / windowHeight) * 100;
      setScrollProgress(progress);

      setCanvasVisible(currentScrollY < 800);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvasRef.current, alpha: true, antialias: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const hour = new Date().getHours();
    let sunColor = '#FFB347';
    if (hour < 6 || hour > 20) sunColor = '#DA70D6';
    else if (hour < 10) sunColor = '#FFD700';
    else if (hour < 16) sunColor = '#FFA500';
    else sunColor = '#FF6B6B';

    const mesaGeometry = new THREE.ConeGeometry(3, 2, 6);
    const mesaMaterial = new THREE.MeshPhongMaterial({
      color: '#CC845C',
      flatShading: true,
      shininess: 10
    });
    const mesa = new THREE.Mesh(mesaGeometry, mesaMaterial);
    mesa.position.set(-4, -1, -5);
    scene.add(mesa);

    const mesa2 = new THREE.Mesh(mesaGeometry, mesaMaterial);
    mesa2.position.set(5, -0.5, -8);
    mesa2.scale.set(1.5, 1.5, 1.5);
    scene.add(mesa2);

    const mesa3 = new THREE.Mesh(mesaGeometry, mesaMaterial);
    mesa3.position.set(-2, -0.8, -7);
    mesa3.scale.set(0.8, 1.2, 0.8);
    scene.add(mesa3);

    const sunGeometry = new THREE.SphereGeometry(1.5, 16, 16);
    const sunMaterial = new THREE.MeshBasicMaterial({ color: sunColor });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    sun.position.set(0, 4, -10);
    scene.add(sun);

    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 150;
    const positions = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 20;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.05,
      transparent: true,
      opacity: 0.6
    });
    const particles = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particles);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    camera.position.z = 5;
    camera.position.y = 1;

    let mouseX = 0;
    let mouseY = 0;

    const handleMouseMove = (event: MouseEvent) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      if (!canvasVisible) {
        animationFrameRef.current = null;
        return;
      }

      animationFrameRef.current = requestAnimationFrame(animate);

      camera.position.x += (mouseX * 0.5 - camera.position.x) * 0.05;
      camera.position.y += (mouseY * 0.3 + 1 - camera.position.y) * 0.05;
      camera.lookAt(scene.position);

      mesa.rotation.y += 0.001;
      mesa2.rotation.y -= 0.001;
      mesa3.rotation.y += 0.0015;
      particles.rotation.y += 0.0005;

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      renderer.dispose();
    };
  }, [canvasVisible]);

  const cycleTheme = () => {
    const nextTheme = (currentTheme + 1) % themes.length;
    setCurrentTheme(nextTheme);
    const theme = themes[nextTheme];

    document.documentElement.style.setProperty('--bg-primary', theme.bg);
    document.documentElement.style.setProperty('--accent-color', theme.accent);
    document.documentElement.style.setProperty('--sun-color', theme.sun);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormStatus('loading');
    setFormError('');

    try {
      await submitContactForm(formData);
      setFormStatus('success');
      setFormData({ name: '', email: '', phone: '', message: '' });
      setTimeout(() => setFormStatus('idle'), 5000);
    } catch (error) {
      setFormStatus('error');
      setFormError(error instanceof Error ? error.message : 'Failed to submit form. Please try again.');
      setTimeout(() => setFormStatus('idle'), 5000);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden transition-colors duration-1000" style={{ backgroundColor: 'var(--bg-primary, #F2B7A9)' }}>
      <div className="fixed top-0 left-0 w-full h-1 z-[100] bg-white/20">
        <div
          className="h-full bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare transition-all duration-300"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>
      <canvas
        ref={canvasRef}
        className="fixed top-0 left-0 w-full h-screen pointer-events-none z-0"
        style={{
          opacity: Math.max(0.3, 1 - scrollY / 800),
          transform: `translateY(${scrollY * 0.5}px) scale(${1 + scrollY * 0.0001})`
        }}
      />

      <nav className={`fixed top-0 left-0 right-0 z-50 px-4 md:px-8 lg:px-12 py-4 md:py-5 flex justify-between items-center transition-all duration-700 ${
        scrollY > 50 ? 'backdrop-blur-xl bg-white/80 shadow-2xl border-b-2 border-copper-flare/20' : 'backdrop-blur-md bg-white/30 shadow-lg'
      }`}>
        <div className="flex items-center space-x-3">
          <img
            src="/freepik__extract-and-modernize-that-logo-tweak-it-a-bit-to-__10881 copy.png"
            alt="505 Custom Framing"
            className={`w-auto transition-all duration-500 animate-glow-iridescent filter drop-shadow-lg ${scrollY > 50 ? 'h-12 md:h-14 lg:h-16' : 'h-14 md:h-16 lg:h-20'}`}
          />
        </div>

        <div className="hidden md:flex space-x-6 lg:space-x-10 text-mesa-charcoal font-semibold text-sm lg:text-base">
          <a href="#services" className="hover:text-copper-flare transition-all duration-500 hover:scale-105 relative group py-2 px-1">
            Services
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare bg-[length:200%] group-hover:w-full transition-all duration-700 rounded-full"></span>
            <span className="absolute inset-0 bg-gradient-to-r from-copper-flare/5 to-prism-turquoise/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></span>
          </a>
          <Link to="/gallery" className="hover:text-copper-flare transition-all duration-500 hover:scale-105 relative group py-2 px-1">
            Gallery
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare bg-[length:200%] group-hover:w-full transition-all duration-700 rounded-full"></span>
            <span className="absolute inset-0 bg-gradient-to-r from-copper-flare/5 to-prism-turquoise/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></span>
          </Link>
          <a href="#contact" className="hover:text-copper-flare transition-all duration-500 hover:scale-105 relative group py-2 px-1">
            Contact
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare bg-[length:200%] group-hover:w-full transition-all duration-700 rounded-full"></span>
            <span className="absolute inset-0 bg-gradient-to-r from-copper-flare/5 to-prism-turquoise/5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"></span>
          </a>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-mesa-charcoal hover:text-copper-flare transition-colors"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-gradient-to-br from-dawn-rose via-white/85 to-prism-turquoise/30 backdrop-blur-2xl flex flex-col items-center justify-center space-y-8 md:space-y-10 text-2xl md:text-3xl font-bold text-mesa-charcoal animate-fade-in">
          <button onClick={() => setMobileMenuOpen(false)} className="absolute top-5 right-5 md:top-6 md:right-6 hover:rotate-90 active:scale-90 transition-all duration-300 p-2">
            <X size={32} className="drop-shadow-lg" />
          </button>
          <a href="#services" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Services</a>
          <Link to="/gallery" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Gallery</Link>
          <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Contact</a>
        </div>
      )}

      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 md:px-8 lg:px-12 text-center pt-20 md:pt-24">
        <button
          className="cursor-pointer mb-10 md:mb-12 transition-all duration-700 hover:scale-125 active:scale-110 hover:rotate-180 animate-float group"
          onClick={cycleTheme}
          aria-label="Change color theme"
          title="Click to change theme"
        >
          <div
            className="w-24 h-24 md:w-32 md:h-32 rounded-full shadow-2xl border-3 md:border-4 border-white/50 backdrop-blur-sm transition-all duration-700 group-hover:border-white/80"
            style={{
              backgroundColor: 'var(--sun-color, #FFB347)',
              boxShadow: `0 0 60px var(--sun-color, #FFB347), 0 0 120px var(--sun-color, #FFB347), inset 0 0 40px rgba(255,255,255,0.3)`
            }}
          />
        </button>

        <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[7rem] 2xl:text-[8rem] font-extrabold text-black mb-4 md:mb-6 leading-[1.3] tracking-tighter animate-reveal-up px-4 pb-2" style={{
          animationDelay: '0.2s'
        }}>
          505 Custom Framing
        </h1>

        <div className="mb-6 md:mb-8 animate-reveal-up px-4" style={{ animationDelay: '0.4s' }}>
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-semibold text-black leading-[1.3] tracking-wide" style={{ fontFamily: "'Cormorant Garamond', Georgia, serif", letterSpacing: '0.02em' }}>
            Hand-Crafted Custom Frames
          </p>
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold italic mt-1 md:mt-2" style={{ color: '#007B8A', fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '-0.01em' }}>
            Museum Standards. Desert Roots.
          </p>
        </div>

        <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-black mb-10 md:mb-14 max-w-3xl leading-relaxed font-medium animate-reveal-up px-4" style={{ animationDelay: '0.6s', letterSpacing: '0.02em', fontFamily: "'Montserrat', sans-serif", fontWeight: 500 }}>
          Museum quality custom frames built with desert soul and artisan precision
        </p>

        <div className="flex flex-col sm:flex-row gap-4 md:gap-6 mb-16 md:mb-20 animate-reveal-up px-4" style={{ animationDelay: '0.8s' }}>
          <a
            href="#contact"
            className="button-text group relative px-8 md:px-12 py-4 md:py-6 bg-gradient-to-r from-copper-flare via-amber-600 to-copper-flare bg-[length:200%_100%] hover:bg-right text-white font-bold text-base md:text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-700 hover:scale-105 active:scale-95 overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              Get a Quote
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 shimmer-effect opacity-0 group-hover:opacity-100"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          </a>
          <Link
            to="/gallery"
            className="button-text group relative px-8 md:px-12 py-4 md:py-6 card-glass border-2 md:border-3 border-mesa-charcoal text-mesa-charcoal font-bold text-base md:text-lg rounded-2xl hover:bg-mesa-charcoal hover:text-white transition-all duration-700 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 overflow-hidden"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              View Gallery
              <Sparkles className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-copper-flare/0 via-copper-flare/10 to-copper-flare/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 md:gap-10 max-w-3xl animate-fade-in-up px-4" style={{ animationDelay: '0.4s' }}>
          <div className="text-center group hover:-translate-y-2 transition-all duration-500 cursor-pointer">
            <div className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 bg-gradient-to-br from-prism-turquoise to-prism-turquoise/60 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:scale-110 transition-all duration-300">
              <Award className="w-7 h-7 md:w-8 md:h-8 text-white" />
            </div>
            <p className="text-xs md:text-sm font-bold text-mesa-charcoal">Museum Quality</p>
          </div>
          <div className="text-center group hover:-translate-y-2 transition-all duration-500 cursor-pointer">
            <div className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 bg-gradient-to-br from-copper-flare to-copper-flare/60 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:scale-110 transition-all duration-300">
              <Sparkles className="w-7 h-7 md:w-8 md:h-8 text-white" />
            </div>
            <p className="text-xs md:text-sm font-bold text-mesa-charcoal">Custom Design</p>
          </div>
          <div className="text-center group hover:-translate-y-2 transition-all duration-500 cursor-pointer">
            <div className="w-14 h-14 md:w-16 md:h-16 mx-auto mb-3 md:mb-4 bg-gradient-to-br from-prism-turquoise to-prism-turquoise/60 rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:scale-110 transition-all duration-300">
              <Users className="w-7 h-7 md:w-8 md:h-8 text-white" />
            </div>
            <p className="text-xs md:text-sm font-bold text-mesa-charcoal">Expert Artisans</p>
          </div>
        </div>

        <a href="#services" className="absolute bottom-10 animate-bounce">
          <ChevronDown className="w-10 h-10 text-mesa-charcoal/40" />
        </a>
      </section>

      <section id="services" className="relative z-10 py-20 md:py-32 px-4 md:px-8 lg:px-12 bg-gradient-to-b from-white/40 via-white/20 to-transparent backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-24">
            <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-prism-turquoise/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-prism-turquoise/40 uppercase">
              What We Do
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight">Our Craftsmanship</h2>
            <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-copper-flare to-transparent mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg lg:text-xl text-black/90 max-w-3xl mx-auto leading-relaxed font-medium px-4">Every frame is a unique work of art, tailored to enhance and preserve your cherished pieces</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {[
              { title: 'Custom Wood Selection', desc: 'Choose from premium hardwoods sourced from sustainable suppliers, each piece selected for its unique grain and character', icon: '🌲', color: 'from-emerald-400 to-emerald-600' },
              { title: 'Hand-Built Quality', desc: 'Each frame constructed by skilled artisans using time-honored traditional techniques passed down through generations', icon: '🛠️', color: 'from-amber-400 to-amber-600' },
              { title: 'Museum Standards', desc: 'Archival materials and UV-protective glazing for lasting preservation that meets the highest conservation standards', icon: '🏛️', color: 'from-blue-400 to-blue-600' }
            ].map((service, i) => (
              <div key={i} className="group perspective-card relative p-10 md:p-12 card-glass rounded-3xl hover:shadow-2xl transition-all duration-700 overflow-hidden animate-reveal-up" style={{ animationDelay: `${i * 0.15}s` }}>
                <div className="card-inner transition-transform duration-700">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-stops))` }}></div>
                <div className="text-5xl md:text-6xl mb-6 md:mb-8 group-hover:scale-110 animate-magnetic transition-transform duration-700">{service.icon}</div>
                <h3 className="text-xl md:text-2xl font-extrabold text-black mb-3 md:mb-4 group-hover:text-copper-flare transition-all duration-500 tracking-tight">{service.title}</h3>
                <p className="text-black/90 leading-relaxed text-sm md:text-base font-medium">{service.desc}</p>
                <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-gradient-to-br from-prism-turquoise/10 via-copper-flare/5 to-transparent rounded-full blur-2xl group-hover:scale-150 group-hover:rotate-90 transition-all duration-1000 opacity-0 group-hover:opacity-100"></div>
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      <section id="gallery" className="relative z-10 py-20 md:py-32 px-4 md:px-8 lg:px-12 bg-gradient-to-b from-transparent via-white/20 to-white/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-24">
            <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-prism-turquoise/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-prism-turquoise/40 uppercase">
              Portfolio
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight">Gallery Preview</h2>
            <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-copper-flare to-transparent mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg lg:text-xl text-black/90 max-w-3xl mx-auto leading-relaxed font-medium px-4">A glimpse of our recent custom framing projects</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {[
              '/2024-02-18-220320_3305730455415595502.jpg',
              '/2025-01-15-053304_3545857574936099010.jpg',
              '/2025-01-18-032619_3547968109794550663.jpg',
              '/2025-03-24-002724_3594988480187450034.jpg',
              '/2025-04-17-145048_3612787460486424901.jpg',
              '/2024-02-18-220320_3305730455415595502.jpg'
            ].map((img, i) => (
              <div key={i} className="group perspective-card relative aspect-square card-glass rounded-2xl md:rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-700 border-4 md:border-8 border-white/70 cursor-pointer animate-reveal-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="card-inner w-full h-full transition-transform duration-700">
                <img src={img} alt={`Museum-quality custom wooden frame example ${i + 1} featuring premium hardwood and professional craftsmanship from 505 Custom Framing in Santa Fe`} loading="lazy" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 flex items-end p-6 md:p-8">
                  <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                    <p className="text-white font-bold text-xl md:text-2xl mb-2 text-gradient-premium" style={{ WebkitTextFillColor: 'white' }}>Custom Frame #{i + 1}</p>
                    <p className="text-white/90 text-xs md:text-sm">Hand-crafted with premium materials</p>
                  </div>
                </div>
                <div className="absolute top-4 right-4 w-10 h-10 md:w-12 md:h-12 bg-white/95 backdrop-blur-md rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-700 transform group-hover:rotate-180 shadow-xl">
                  <Sparkles className="w-5 h-5 md:w-6 md:h-6 text-copper-flare" />
                </div>
                <div className="absolute inset-0 border-2 border-white/0 group-hover:border-white/30 transition-all duration-700 rounded-2xl md:rounded-3xl"></div>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12 md:mt-16">
            <Link
              to="/gallery"
              className="button-text group relative inline-block px-8 md:px-12 py-4 md:py-6 card-glass border-2 md:border-3 border-mesa-charcoal text-mesa-charcoal font-bold text-base md:text-lg rounded-2xl hover:bg-mesa-charcoal hover:text-white transition-all duration-700 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                View Full Gallery
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform duration-500" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-copper-flare/0 via-copper-flare/10 to-copper-flare/0 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            </Link>
          </div>
        </div>
      </section>

      <section id="testimonials" className="relative z-10 py-20 md:py-32 px-4 md:px-8 lg:px-12 bg-gradient-to-b from-white/40 via-white/20 to-transparent backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 md:mb-24">
            <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-prism-turquoise/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-prism-turquoise/40 uppercase">
              Testimonials
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight">Client Stories</h2>
            <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-copper-flare to-transparent mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg lg:text-xl text-black/90 max-w-3xl mx-auto leading-relaxed font-medium px-4">See what our clients say about our craftsmanship</p>
          </div>

          <div className="grid sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {[
              {
                name: 'Jethro Ball',
                role: '4 reviews',
                text: 'Lauren was fantastic! I had a few pieces with high sentimental value. She helped me figure out cool ways to showcase them, which definitely add aesthetic value. 10/10 would recommend!',
                rating: 5
              },
              {
                name: 'Lia Presnell',
                role: '8 reviews',
                text: 'Was passing through town and happened to have a piece of art that needed some help with me. Walked into this place and the owner dropped everything to help get me all sorted. Folks are so nice, service was A+, my art looks STUNNING, and the job was affordable!! Highly recommend!!!',
                rating: 5
              },
              {
                name: 'Vanessa Baechtel',
                role: '4 reviews',
                text: 'Fantastic work, wonderful service, and great prices!! Owner was very friendly and accomodating of the changes I requested, and got them done very quickly!!',
                rating: 5
              }
            ].map((testimonial, i) => (
              <div
                key={i}
                className="group relative p-8 md:p-10 card-glass rounded-3xl border border-white/60 hover:shadow-2xl transition-all duration-700 animate-reveal-up hover-lift"
                style={{ animationDelay: `${i * 0.15}s` }}
              >
                <div className="flex gap-1 mb-6">
                  {[...Array(testimonial.rating)].map((_, idx) => (
                    <Star key={idx} className="w-5 h-5 md:w-6 md:h-6 text-copper-flare fill-copper-flare animate-particles-float" style={{ animationDelay: `${idx * 0.1}s` }} />
                  ))}
                </div>
                <p className="text-black text-sm md:text-base leading-relaxed mb-6 md:mb-8 italic font-medium">"{testimonial.text}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-gradient-to-br from-prism-turquoise to-copper-flare rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-500">
                    <User className="w-6 h-6 md:w-7 md:h-7 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-mesa-charcoal text-lg md:text-xl">{testimonial.name}</p>
                    <p className="text-mesa-charcoal/60 text-xs md:text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-gradient-to-br from-copper-flare/10 via-prism-turquoise/10 to-transparent rounded-full blur-3xl group-hover:scale-150 group-hover:rotate-45 transition-all duration-1000 opacity-0 group-hover:opacity-100"></div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-prism-turquoise/5 to-transparent rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="relative z-10 py-20 md:py-32 px-4 md:px-8 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-copper-flare/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-copper-flare/40 uppercase">
              Our Story
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight">About Us</h2>
            <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-prism-turquoise to-transparent mx-auto"></div>
          </div>

          <div className="bg-gradient-to-br from-white/70 to-white/50 backdrop-blur-2xl rounded-[2.5rem] p-12 md:p-16 shadow-2xl border-2 border-white/60">
            <div className="grid md:grid-cols-2 gap-12 items-center mb-12">
              <div>
                <h3 className="text-2xl md:text-3xl font-extrabold text-black mb-4 md:mb-6 tracking-tight">Crafting Frames In Santa Fe Since 2024</h3>
                <p className="text-black text-sm md:text-base leading-relaxed mb-4 md:mb-6 font-medium">
                  Located in the heart of Santa Fe's art district, 505 Custom Framing is dedicated to preserving and presenting artwork with care. Our skilled craftsmen combine traditional woodworking techniques with modern conservation standards.
                </p>
                <p className="text-black text-sm md:text-base leading-relaxed mb-4 md:mb-6 font-medium">
                  Every frame is hand-built in our studio using premium hardwoods and museum-quality materials. We take pride in creating pieces that not only protect your art but enhance its beauty for generations to come.
                </p>
                <div className="flex gap-6 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-copper-flare to-copper-flare/70 rounded-xl flex items-center justify-center">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-mesa-charcoal text-2xl">2+</p>
                      <p className="text-mesa-charcoal/60 text-sm">Years</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-prism-turquoise to-prism-turquoise/70 rounded-xl flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-mesa-charcoal text-2xl">500+</p>
                      <p className="text-mesa-charcoal/60 text-sm">Projects</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-6">
                <div className="group p-6 md:p-8 card-glass rounded-2xl shadow-xl border border-white/70 hover-lift transition-all duration-700">
                  <Award className="w-10 h-10 md:w-12 md:h-12 text-copper-flare mb-4 group-hover:scale-110 transition-transform duration-500" />
                  <h4 className="text-lg md:text-xl font-extrabold text-black mb-2 md:mb-3 group-hover:text-copper-flare transition-colors duration-500 tracking-tight">Trusted Professionals</h4>
                  <p className="text-black text-sm md:text-base font-medium">With over 15 years of experience our team of professional picture framers have extensive training in conservation and preservation techniques.</p>
                </div>
                <div className="group p-6 md:p-8 card-glass rounded-2xl shadow-xl border border-white/70 hover-lift transition-all duration-700">
                  <Sparkles className="w-10 h-10 md:w-12 md:h-12 text-prism-turquoise mb-4 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500" />
                  <h4 className="text-lg md:text-xl font-extrabold text-black mb-2 md:mb-3 group-hover:text-prism-turquoise transition-colors duration-500 tracking-tight">Museum Partners</h4>
                  <p className="text-black text-sm md:text-base font-medium">Trusted by local museums and galleries for their most valuable pieces and exhibitions.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="relative z-10 py-20 md:py-32 px-4 md:px-8 lg:px-12">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 md:mb-20">
            <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-copper-flare/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-copper-flare/40 uppercase">
              Get In Touch
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight">Visit Our Studio</h2>
            <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-prism-turquoise to-transparent mx-auto mb-6 md:mb-8"></div>
            <p className="text-base md:text-lg lg:text-xl text-black/90 max-w-3xl mx-auto leading-relaxed font-medium px-4">Experience the craftsmanship firsthand at our Santa Fe location</p>
          </div>

          <div className="card-glass smooth-edges p-10 md:p-16 shadow-2xl border-2 border-white/60 animate-reveal-up" style={{ animationDelay: '0.3s' }}>
            <div className="grid md:grid-cols-2 gap-8 md:gap-10 mb-10 md:mb-12">
              {[
                { icon: MapPin, title: 'Address', content: '1331 Cerrillos Rd\nSanta Fe, NM 87505', gradient: 'from-prism-turquoise to-prism-turquoise/70' },
                { icon: Clock, title: 'Hours', content: 'Monday - Friday: 10AM - 5PM', gradient: 'from-copper-flare to-copper-flare/70' },
                { icon: Phone, title: 'Phone', content: '505-982-2535', link: 'tel:505-982-2535', gradient: 'from-prism-turquoise to-prism-turquoise/70' },
                { icon: Mail, title: 'Email', content: 'customerservice@505customframing.com', link: 'mailto:customerservice@505customframing.com', gradient: 'from-copper-flare to-copper-flare/70' }
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <div key={i} className="flex gap-4 md:gap-6 group hover:-translate-y-2 transition-all duration-700 animate-reveal-up" style={{ animationDelay: `${i * 0.15}s` }}>
                    <div className="flex-shrink-0">
                      <div className={`w-14 h-14 md:w-16 md:h-16 bg-gradient-to-br ${item.gradient} rounded-2xl flex items-center justify-center shadow-xl group-hover:shadow-2xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 relative overflow-hidden`}>
                        <Icon size={28} className="text-white relative z-10 md:w-8 md:h-8" />
                        <div className="absolute inset-0 bg-white/20 shimmer-effect opacity-0 group-hover:opacity-100"></div>
                      </div>
                    </div>
                    <div>
                      <h3 className="font-extrabold text-black mb-2 md:mb-3 text-base md:text-lg group-hover:text-copper-flare transition-colors duration-500 tracking-tight">{item.title}</h3>
                      {item.link ? (
                        <a href={item.link} className="text-black hover:text-copper-flare transition-colors duration-500 text-sm md:text-base font-semibold break-all inline-block relative group-hover:translate-x-1 transition-transform">{item.content}</a>
                      ) : (
                        <p className="text-black text-sm md:text-base leading-relaxed whitespace-pre-line font-medium">{item.content}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="pt-10 md:pt-12 border-t-2 border-mesa-charcoal/10 space-y-6">
              <h3 className="text-2xl md:text-3xl font-extrabold text-black mb-6 text-center tracking-tight">Request a Quote</h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-mesa-charcoal font-semibold mb-2">Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-6 py-4 bg-white/80 backdrop-blur-md border-2 border-mesa-charcoal/20 rounded-xl focus:outline-none focus:border-copper-flare transition-all text-mesa-charcoal"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-mesa-charcoal font-semibold mb-2">Email *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-6 py-4 bg-white/80 backdrop-blur-md border-2 border-mesa-charcoal/20 rounded-xl focus:outline-none focus:border-copper-flare transition-all text-mesa-charcoal"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="phone" className="block text-mesa-charcoal font-semibold mb-2">Phone</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="w-full px-6 py-4 bg-white/80 backdrop-blur-md border-2 border-mesa-charcoal/20 rounded-xl focus:outline-none focus:border-copper-flare transition-all text-mesa-charcoal"
                  placeholder="(505) 123-4567"
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-mesa-charcoal font-semibold mb-2">Project Details *</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={5}
                  className="w-full px-6 py-4 bg-white/80 backdrop-blur-md border-2 border-mesa-charcoal/20 rounded-xl focus:outline-none focus:border-copper-flare transition-all text-mesa-charcoal resize-none"
                  placeholder="Tell us about your artwork and framing needs..."
                />
              </div>

              {formStatus === 'success' && (
                <div className="p-6 bg-emerald-100 border-2 border-emerald-500 rounded-xl text-emerald-800 font-semibold text-center">
                  Thank you! We'll be in touch soon to discuss your framing project.
                </div>
              )}

              {formStatus === 'error' && (
                <div className="p-6 bg-red-100 border-2 border-red-500 rounded-xl text-red-800 font-semibold text-center">
                  {formError || 'Something went wrong. Please try again or call us directly.'}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-4 md:gap-6 justify-center">
                <button
                  type="submit"
                  disabled={formStatus === 'loading'}
                  className="button-text group relative px-10 md:px-14 py-5 md:py-7 bg-gradient-to-r from-copper-flare via-amber-600 to-copper-flare bg-[length:200%_100%] hover:bg-right text-white font-bold text-lg md:text-xl rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 hover:scale-105 active:scale-95 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  <span className="relative z-10 flex items-center justify-center gap-2 md:gap-3" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                    <Send className="w-5 h-5 md:w-6 md:h-6" />
                    {formStatus === 'loading' ? 'Sending...' : 'Submit Request'}
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 shimmer-effect opacity-0 group-hover:opacity-100"></div>
                </button>
                <a
                  href="tel:505-982-2535"
                  className="button-text group inline-block px-10 md:px-14 py-5 md:py-7 bg-white/80 backdrop-blur-md border-2 md:border-3 border-mesa-charcoal text-mesa-charcoal font-bold text-lg md:text-xl rounded-2xl hover:bg-mesa-charcoal hover:text-white transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 text-center"
                >
                  <span className="flex items-center justify-center gap-2 md:gap-3">
                    <Phone className="w-5 h-5 md:w-6 md:h-6" />
                    Call Us Today
                  </span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="relative z-10 py-12 md:py-16 px-4 md:px-8 text-center card-glass border-t-2 border-white/40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10 pointer-events-none"></div>
        <div className="relative z-10">
          <img src="/freepik__extract-and-modernize-that-logo-tweak-it-a-bit-to-__10881.png" alt="505 Custom Framing" className="h-16 md:h-20 w-auto mx-auto mb-6 md:mb-8 hover:scale-110 animate-glow-iridescent transition-transform duration-700 cursor-pointer filter drop-shadow-lg" />
          <p className="text-black mb-2 text-sm md:text-base font-semibold">&copy; 2025 505 Custom Framing. Crafted with care in Santa Fe, New Mexico.</p>
          <p className="text-black/80 text-xs md:text-sm italic mb-6 font-medium">Where art meets craftsmanship</p>
          <div className="flex justify-center gap-6 md:gap-8 text-black text-xs md:text-sm font-bold">
            <a href="#services" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Services</a>
            <Link to="/gallery" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Gallery</Link>
            <a href="#contact" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Contact</a>
          </div>
        </div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-gradient-to-br from-copper-flare/10 to-transparent rounded-full blur-3xl animate-pulse-soft"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-gradient-to-br from-prism-turquoise/10 to-transparent rounded-full blur-3xl animate-pulse-soft" style={{ animationDelay: '1s' }}></div>
      </footer>

    </div>
  );
}

export default Home;
