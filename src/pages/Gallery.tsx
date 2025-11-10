import { useEffect, useRef, useState } from 'react';
import { Sparkles, ArrowLeft, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as THREE from 'three';

function Gallery() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentTheme, setCurrentTheme] = useState(0);
  const [canvasVisible, setCanvasVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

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

  const galleryImages = [
    '/1000005707.jpg',
    '/1000005714.jpg',
    '/1000005766.jpg',
    '/1000005932.jpg',
    '/1000005971.jpg',
  ];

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
        <Link to="/" className="flex items-center space-x-3">
          <img
            src="/freepik__extract-and-modernize-that-logo-tweak-it-a-bit-to-__10881 copy.png"
            alt="505 Custom Framing"
            className={`w-auto transition-all duration-500 animate-glow-iridescent filter drop-shadow-lg ${scrollY > 50 ? 'h-12 md:h-14 lg:h-16' : 'h-14 md:h-16 lg:h-20'}`}
          />
        </Link>

        <div className="hidden md:flex items-center gap-6 lg:gap-8">
          <Link to="/#services" className="text-mesa-charcoal font-semibold text-sm lg:text-base hover:text-copper-flare transition-all duration-500 hover:scale-105 relative group py-2 px-1">
            Services
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare bg-[length:200%] group-hover:w-full transition-all duration-700 rounded-full"></span>
          </Link>
          <Link to="/#contact" className="text-mesa-charcoal font-semibold text-sm lg:text-base hover:text-copper-flare transition-all duration-500 hover:scale-105 relative group py-2 px-1">
            Contact
            <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-copper-flare via-prism-turquoise to-copper-flare bg-[length:200%] group-hover:w-full transition-all duration-700 rounded-full"></span>
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 text-mesa-charcoal font-semibold text-sm lg:text-base hover:text-copper-flare transition-all duration-500 hover:scale-105 group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform duration-300" />
            Home
          </Link>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-mesa-charcoal hover:text-copper-flare transition-colors"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </nav>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-gradient-to-br from-dawn-rose via-white/85 to-prism-turquoise/30 backdrop-blur-2xl flex flex-col items-center justify-center space-y-8 md:space-y-10 text-2xl md:text-3xl font-bold text-mesa-charcoal animate-fade-in">
          <button onClick={() => setMobileMenuOpen(false)} className="absolute top-5 right-5 md:top-6 md:right-6 hover:rotate-90 active:scale-90 transition-all duration-300 p-2">
            <X size={32} className="drop-shadow-lg" />
          </button>
          <Link to="/#services" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Services</Link>
          <Link to="/gallery" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Gallery</Link>
          <Link to="/#contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Contact</Link>
          <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-copper-flare active:scale-95 hover:scale-110 transition-all duration-300 drop-shadow-md">Home</Link>
        </div>
      )}

      <section className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 md:px-8 lg:px-12 text-center pt-20 md:pt-24 pb-20 md:pb-32">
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

        <div className="text-center mb-16 md:mb-20">
          <span className="inline-block px-5 md:px-7 py-1.5 md:py-2.5 bg-prism-turquoise/20 backdrop-blur-xl rounded-full text-[10px] md:text-xs font-bold text-black mb-4 md:mb-6 tracking-widest border border-prism-turquoise/40 uppercase animate-reveal-up">
            Our Work
          </span>
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-black mb-6 md:mb-8 px-4 tracking-tight leading-[1.1] animate-reveal-up" style={{ animationDelay: '0.2s' }}>
            Gallery
          </h1>
          <div className="w-20 md:w-24 h-1 bg-gradient-to-r from-transparent via-copper-flare to-transparent mx-auto mb-6 md:mb-8 animate-reveal-up" style={{ animationDelay: '0.3s' }}></div>
          <p className="text-base md:text-lg lg:text-xl text-black/90 max-w-3xl mx-auto leading-relaxed font-medium px-4 animate-reveal-up" style={{ animationDelay: '0.4s' }}>
            Browse our collection of custom framing projects showcasing museum-quality craftsmanship and attention to detail
          </p>
        </div>
      </section>

      <section className="relative z-10 py-10 md:py-20 px-4 md:px-8 lg:px-12 bg-gradient-to-b from-white/40 via-white/20 to-transparent backdrop-blur-xl">
        <div className="max-w-7xl mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
            {galleryImages.map((img, i) => (
              <div
                key={i}
                className="group perspective-card relative aspect-square card-glass rounded-2xl md:rounded-3xl overflow-hidden hover:shadow-2xl transition-all duration-700 border-4 md:border-8 border-white/70 cursor-pointer animate-reveal-up"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="card-inner w-full h-full transition-transform duration-700">
                  <img
                    src={img}
                    alt={`Museum-quality custom wooden frame example ${i + 1} featuring premium hardwood and professional craftsmanship from 505 Custom Framing in Santa Fe`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-700 flex items-end p-6 md:p-8">
                    <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-700">
                      <p className="text-white font-bold text-xl md:text-2xl mb-2 text-gradient-premium" style={{ WebkitTextFillColor: 'white' }}>
                        Custom Frame #{i + 1}
                      </p>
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

          <div className="mt-16 md:mt-24 text-center">
            <Link
              to="/#contact"
              className="button-text group relative inline-block px-8 md:px-12 py-4 md:py-6 bg-gradient-to-r from-copper-flare via-amber-600 to-copper-flare bg-[length:200%_100%] hover:bg-right text-white font-bold text-base md:text-lg rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-700 hover:scale-105 active:scale-95 overflow-hidden"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                Get Your Custom Frame
                <Sparkles className="w-5 h-5 group-hover:rotate-180 transition-transform duration-700" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/30 to-white/0 shimmer-effect opacity-0 group-hover:opacity-100"></div>
            </Link>
          </div>
        </div>
      </section>

      <footer className="relative z-10 py-12 md:py-16 px-4 md:px-8 text-center card-glass border-t-2 border-white/40 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/10 pointer-events-none"></div>
        <div className="relative z-10">
          <Link to="/">
            <img
              src="/freepik__extract-and-modernize-that-logo-tweak-it-a-bit-to-__10881.png"
              alt="505 Custom Framing"
              className="h-16 md:h-20 w-auto mx-auto mb-6 md:mb-8 hover:scale-110 animate-glow-iridescent transition-transform duration-700 cursor-pointer filter drop-shadow-lg"
            />
          </Link>
          <p className="text-black mb-2 text-sm md:text-base font-semibold">&copy; 2025 505 Custom Framing. Crafted with care in Santa Fe, New Mexico.</p>
          <p className="text-black/80 text-xs md:text-sm italic mb-6 font-medium">Where art meets craftsmanship</p>
          <div className="flex justify-center gap-6 md:gap-8 text-black text-xs md:text-sm font-bold">
            <Link to="/#services" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Services</Link>
            <Link to="/gallery" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Gallery</Link>
            <Link to="/#contact" className="hover:text-copper-flare transition-colors duration-500 hover:scale-105 inline-block">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Gallery;
