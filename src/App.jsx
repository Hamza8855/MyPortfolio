import React, { useCallback, useEffect, useRef, useState } from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
];

const SECTION_IDS = ['home', 'skills', 'projects', 'about', 'contact'];

// Formspree se free endpoint le kar yahan paste karein (e.g. https://formspree.io/f/abcdwxyz)
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mpprjyrd';

function App() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [formStatus, setFormStatus] = useState('idle'); // 'idle' | 'sending' | 'sent' | 'error'
  const [showMoreAbout, setShowMoreAbout] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window === 'undefined') return 'home';
    const hash = window.location.hash.replace('#', '');
    return SECTION_IDS.includes(hash) ? hash : 'home';
  });

  // Dynamic navbar underline measurement
  const navContainerRef = useRef(null);
  const navLinksRowRef = useRef(null);
  const linkRefs = useRef({});
  const scrollAnimRef = useRef(null);
  const isProgrammaticScrollRef = useRef(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: true });

  // Pagination & scrollbar view for GitHub projects
  const [currentPage, setCurrentPage] = useState(1);
  const [viewMode, setViewMode] = useState('paginated'); // 'paginated' | 'scroll'
  const projectsPerPage = 3;

  // Staggered focus observers for Skills and GitHub Projects
  const skillsGridRef = useRef(null);
  const [skillsVisible, setSkillsVisible] = useState(false);

  const githubGridRef = useRef(null);
  const [githubVisible, setGithubVisible] = useState(false);

  const yourName = 'Hamza Farooq';
  const githubUrl = 'https://github.com/Hamza8855';
  const linkedinUrl = 'https://www.linkedin.com/in/hamza-farooq-63a1b1371';
  const liveProjectUrl = 'https://anime-web-c.vercel.app/';

  // Send message in the background to email (no public email exposure)
  const handleEmailSend = async (e) => {
    e.preventDefault();
    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();
    if (!name || !email || !message) return;

    setFormStatus('sending');

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          message,
          _subject: `Portfolio Message from ${name}`,
        }),
      });

      if (response.ok) {
        setFormStatus('sent');
        setFormData({ name: '', email: '', message: '' });
      } else {
        setFormStatus('error');
      }
    } catch {
      setFormStatus('error');
    }
  };

  const syncHash = useCallback((sectionId) => {
    const nextHash = `#${sectionId}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, []);

  // Slow-in / fast-out smooth scroll + URL hash update
  const scrollToSection = useCallback(
    (sectionId) => {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
      }

      const headerOffset = 72;
      const startY = window.scrollY;
      const targetY = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY - headerOffset
      );
      const distance = targetY - startY;
      const duration = Math.min(950, Math.max(420, Math.abs(distance) * 0.38));
      const startTime = performance.now();

      setActiveSection(sectionId);
      syncHash(sectionId);

      if (Math.abs(distance) < 2) {
        window.scrollTo(0, targetY);
        return;
      }

      isProgrammaticScrollRef.current = true;
      const slowInFastOut = (t) => t * t * t;

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);
        const eased = slowInFastOut(progress);

        window.scrollTo(0, startY + distance * eased);

        if (progress < 1) {
          scrollAnimRef.current = requestAnimationFrame(step);
        } else {
          scrollAnimRef.current = null;
          isProgrammaticScrollRef.current = false;
        }
      };

      scrollAnimRef.current = requestAnimationFrame(step);
    },
    [syncHash]
  );

  const handleNavClick = (e, sectionId) => {
    e.preventDefault();
    setMenuOpen(false);
    scrollToSection(sectionId);
  };

  const skillCategories = [
    {
      title: 'Frontend Architecture',
      subtitle: 'Component-driven interfaces with responsive layouts and keyboard focus states.',
      skills: ['React.js', 'JavaScript (ES6+)', 'Tailwind CSS', 'HTML5', 'CSS3'],
    },
    {
      title: 'Backend & Persistence',
      subtitle: 'API routing, request validation, and document schemas for full-stack apps.',
      skills: ['Node.js', 'Express.js', 'MongoDB', 'REST APIs'],
    },
    {
      title: 'Testing, Containers & CS',
      subtitle: 'Endpoint verification, containerized workflows, and core CS fundamentals.',
      skills: ['Postman', 'Docker', 'Git & GitHub', 'C++', 'OOP', 'DSA', 'Vite'],
    },
  ];

  const githubProjects = [
    {
      title: 'Developer Portfolio',
      description:
        'Single-page MERN portfolio built with React and Tailwind CSS, featuring section tracking, background email contact, and adaptable project views.',
      tech: 'React • Tailwind CSS • Vite',
      repoUrl: `${githubUrl}/portfolio`,
    },
    {
      title: 'E-Commerce Store',
      description:
        'Full-stack storefront with catalog filtering, cart state persistence, and Express/MongoDB endpoints tested in Postman.',
      tech: 'MongoDB • Express • React • Node',
      repoUrl: `${githubUrl}/ecommerce-store`,
    },
    {
      title: 'Task Manager App',
      description:
        'Coursework and sprint tracker supporting task creation, filtering, completion states, and local storage persistence.',
      tech: 'JavaScript • React • LocalStorage',
      repoUrl: `${githubUrl}/task-manager`,
    },
    {
      title: 'Containerized API Service',
      description:
        'Node.js and Express service packaged with Docker for consistent local development and environment-isolated builds.',
      tech: 'Node.js • Express • Docker',
      repoUrl: `${githubUrl}/dockerized-api`,
    },
    {
      title: 'Notes Workspace',
      description:
        'Lightweight note-taking interface with tag filtering, responsive drawers, and clean focus transitions.',
      tech: 'React • REST API • Tailwind CSS',
      repoUrl: `${githubUrl}/notes-workspace`,
    },
  ];

  const totalPages = Math.max(1, Math.ceil(githubProjects.length / projectsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const displayedProjects =
    viewMode === 'scroll'
      ? githubProjects
      : githubProjects.slice(
          (safePage - 1) * projectsPerPage,
          safePage * projectsPerPage
        );

  // Close mobile sidebar on outside click or Escape
  useEffect(() => {
    if (!menuOpen) return;

    const handlePointerDown = (event) => {
      if (navContainerRef.current && !navContainerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  // Sync with browser back/forward hashchange
  useEffect(() => {
    const onHashChange = () => {
      const id = window.location.hash.replace('#', '');
      if (SECTION_IDS.includes(id)) {
        scrollToSection(id);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [scrollToSection]);

  // Reliable scroll section tracking + URL hash sync
  useEffect(() => {
    const updateActiveFromScroll = () => {
      if (isProgrammaticScrollRef.current) return;

      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      let current = 'home';

      if (docHeight - scrollBottom < 40) {
        current = 'contact';
      } else {
        const probeY = window.scrollY + 150;
        for (const id of SECTION_IDS) {
          const el = document.getElementById(id);
          if (!el) continue;
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (probeY >= top) {
            current = id;
          }
        }
      }

      setActiveSection((prev) => {
        if (prev !== current) {
          syncHash(current);
        }
        return current;
      });
    };

    updateActiveFromScroll();
    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    window.addEventListener('resize', updateActiveFromScroll);
    return () => {
      window.removeEventListener('scroll', updateActiveFromScroll);
      window.removeEventListener('resize', updateActiveFromScroll);
    };
  }, [syncHash]);

  // Exact desktop underline measurement relative to navLinksRowRef
  const measureIndicator = useCallback(() => {
    const rowEl = navLinksRowRef.current;
    const activeEl = linkRefs.current[activeSection];

    if (!rowEl || !activeEl) {
      setIndicator((prev) => ({ ...prev, visible: false }));
      return;
    }

    const rowRect = rowEl.getBoundingClientRect();
    const linkRect = activeEl.getBoundingClientRect();

    setIndicator({
      left: linkRect.left - rowRect.left,
      width: linkRect.width,
      visible: true,
    });
  }, [activeSection]);

  useEffect(() => {
    measureIndicator();
    const raf = requestAnimationFrame(measureIndicator);
    window.addEventListener('resize', measureIndicator);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measureIndicator);
    };
  }, [measureIndicator]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
      }
    };
  }, []);

  // Staggered focus reveal for Skills
  useEffect(() => {
    const node = skillsGridRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSkillsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Staggered focus reveal for GitHub Projects
  useEffect(() => {
    const node = githubGridRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setGithubVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [viewMode, safePage]);

  return (
    <div className="min-h-screen bg-[#0c0c0c] text-[#f4f4f5] font-sans antialiased select-none">
      {/* Navigation */}
      <nav
        ref={navContainerRef}
        className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-[#0c0c0c]/85 backdrop-blur-md"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            className="text-lg font-semibold tracking-tight text-white"
          >
            {yourName}
            <span className="text-amber-500">.</span>
          </a>

          {/* Desktop Links with Exact Follow-Through Underline */}
          <div className="hidden md:flex items-center gap-7 text-sm">
            <div ref={navLinksRowRef} className="relative flex items-center gap-6">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    ref={(el) => {
                      linkRefs.current[item.id] = el;
                    }}
                    href={`#${item.id}`}
                    onClick={(e) => handleNavClick(e, item.id)}
                    className={`py-1 transition-colors duration-300 ${
                      isActive ? 'text-white font-medium' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}

              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1.5 left-0 h-0.5 rounded-full bg-amber-500 transition-all duration-500 ease-in-out"
                style={{
                  transform: `translateX(${indicator.left}px)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.visible ? 1 : 0,
                }}
              />
            </div>

            <a
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition"
            >
              GitHub
            </a>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition"
            >
              LinkedIn
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact')}
              className={`px-4 py-2 rounded-md font-semibold transition ${
                activeSection === 'contact'
                  ? 'bg-amber-400 text-black ring-2 ring-amber-500/50'
                  : 'bg-amber-500 text-black hover:bg-amber-400'
              }`}
            >
              Contact
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 text-zinc-300 hover:text-white focus:outline-none"
            aria-expanded={menuOpen}
            aria-label="Toggle Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#0c0c0c] px-5 py-4 space-y-3 text-sm shadow-2xl">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`block py-1 ${
                  activeSection === item.id ? 'text-amber-400 font-medium' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="flex gap-5 pt-2 border-t border-white/10">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="text-zinc-300 hover:text-amber-400"
              >
                GitHub
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMenuOpen(false)}
                className="text-zinc-300 hover:text-amber-400"
              >
                LinkedIn
              </a>
            </div>
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact')}
              className="block text-amber-400 font-semibold pt-1"
            >
              Send an Email
            </a>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <header
        id="home"
        className="relative min-h-screen flex items-center overflow-hidden px-5 sm:px-6 lg:px-8 pt-24 pb-16"
      >
        <video
          autoPlay
          loop
          muted
          playsInline
          poster="https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1920&q=80"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        >
          <source src="/bg-video.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0c0c0c]/80 via-[#0c0c0c]/65 to-[#0c0c0c]" />

        <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left order-2 lg:order-1">
            <p className="text-xs sm:text-sm uppercase tracking-[0.2em] text-amber-500 font-medium mb-4">
              Full-Stack Developer • MERN Stack
            </p>
            <h1 className="text-3xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-tight mb-5">
              Practical full-stack web apps built for real users.
            </h1>
            <p className="text-sm sm:text-base lg:text-lg text-zinc-300 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
              I build web applications with MongoDB, Express.js, React, and Node.js, backed by
              Postman API testing and Docker workflows.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 mb-7">
              <a
                href="#projects"
                onClick={(e) => handleNavClick(e, 'projects')}
                className="group w-full sm:w-auto px-7 py-3 rounded-md bg-amber-500 text-black font-semibold text-sm hover:bg-amber-400 transition text-center"
              >
                Explore Projects <span className="arrow-glide">→</span>
              </a>
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, 'contact')}
                className="w-full sm:w-auto px-7 py-3 rounded-md border border-white/20 text-white font-medium text-sm hover:bg-white/10 transition text-center"
              >
                Contact via Email
              </a>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-3">
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-white/15 bg-white/5 text-zinc-200 text-sm hover:border-amber-500/60 hover:text-white transition"
              >
                GitHub
              </a>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-white/15 bg-white/5 text-zinc-200 text-sm hover:border-amber-500/60 hover:text-white transition"
              >
                LinkedIn
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[340px] aspect-[4/5] rounded-2xl border border-white/15 bg-zinc-900/70 overflow-hidden shadow-2xl">
              <img
                src="/Hamza.jpeg"
                alt={yourName}
                className="w-full h-full object-cover object-top"
              />
              <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-amber-500/20" />
            </div>
          </div>
        </div>
      </header>

      {/* Skills Section with Staggered Focus Animation */}
      <section
        id="skills"
        className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/10 scroll-mt-20"
      >
        <div className="mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-medium mb-2">
            Technical Stack
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Skills &amp; MERN Stack Expertise
          </h2>
        </div>

        <div ref={skillsGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {skillCategories.map((category, index) => (
            <div
              key={category.title}
              tabIndex={0}
              style={{
                transitionDelay: skillsVisible ? `${index * 120}ms` : '0ms',
              }}
              className={`group p-6 rounded-xl border border-white/10 bg-zinc-900/40 outline-none transition-all duration-700 ease-in-out hover:-translate-y-1.5 hover:border-amber-500/60 focus-visible:-translate-y-1.5 focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/40 ${
                skillsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <h3 className="text-lg font-semibold text-white mb-1.5 group-hover:text-amber-300 transition-colors">
                {category.title}
              </h3>
              <p className="text-sm text-zinc-400 mb-5">{category.subtitle}</p>
              <div className="flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-xs font-medium text-zinc-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Projects Section */}
      <section
        id="projects"
        className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/10 scroll-mt-20"
      >
        <div className="mb-12">
          <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-medium mb-2">
            Selected Work
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Projects &amp; Deployments
          </h2>
        </div>

        {/* Live Website */}
        <div className="mb-12 p-6 sm:p-8 rounded-xl border border-amber-500/40 bg-zinc-900/60">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400 mb-3">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Live Website
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                Anime Web App
              </h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed mb-4">
                Responsive web deployment on Vercel designed for quick browsing across phones,
                tablets, and desktops.
              </p>
              <p className="text-xs font-medium text-amber-500">
                React • Tailwind CSS • Vercel
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={liveProjectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group px-6 py-3 rounded-md bg-amber-500 text-black font-semibold text-sm hover:bg-amber-400 transition text-center"
              >
                Visit Live Site <span className="arrow-glide-diag">↗</span>
              </a>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3 rounded-md border border-white/15 text-white font-medium text-sm hover:bg-white/10 transition text-center"
              >
                Source Code
              </a>
            </div>
          </div>
        </div>

        {/* GitHub Projects Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-semibold text-white">GitHub Projects</h3>
            <p className="text-xs text-zinc-400">
              {githubProjects.length} repositories — toggle pages or compact horizontal scroll.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-white/10 bg-zinc-900/70 p-1 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('paginated')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                viewMode === 'paginated'
                  ? 'bg-amber-500 text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Pagination
            </button>
            <button
              type="button"
              onClick={() => setViewMode('scroll')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                viewMode === 'scroll'
                  ? 'bg-amber-500 text-black font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Scroll Strip
            </button>
          </div>
        </div>

        {/* Staggered Focus Cards */}
        <div
          ref={githubGridRef}
          className={
            viewMode === 'scroll'
              ? 'portfolio-scrollbar flex gap-4 sm:gap-5 overflow-x-auto pb-3 snap-x snap-mandatory'
              : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6'
          }
        >
          {displayedProjects.map((project, index) => (
            <article
              key={project.title}
              tabIndex={0}
              style={{
                transitionDelay: githubVisible ? `${index * 110}ms` : '0ms',
              }}
              className={`group flex flex-col justify-between p-5 sm:p-6 rounded-lg border border-white/10 bg-zinc-900/40 outline-none transition-all duration-700 ease-in-out hover:-translate-y-1.5 hover:border-amber-500/60 focus-visible:-translate-y-1.5 focus-visible:border-amber-500 focus-visible:ring-2 focus-visible:ring-amber-500/40 ${
                viewMode === 'scroll' ? 'w-[82vw] sm:w-[330px] snap-start shrink-0' : ''
              } ${
                githubVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
              }`}
            >
              <div>
                <h4 className="text-lg font-semibold text-white mb-2 group-hover:text-amber-300 transition-colors">
                  {project.title}
                </h4>
                <p className="text-sm text-zinc-400 leading-relaxed mb-5">
                  {project.description}
                </p>
              </div>
              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs font-medium text-amber-500">{project.tech}</span>
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-zinc-300 hover:text-white underline underline-offset-4 shrink-0"
                >
                  GitHub <span className="arrow-glide">→</span>
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination Controls */}
        {viewMode === 'paginated' && totalPages > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs text-zinc-400">
              Page {safePage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-md border border-white/15 text-xs font-medium text-zinc-200 hover:border-amber-500/60 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
              >
                ← Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  type="button"
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded-md text-xs font-semibold transition cursor-pointer ${
                    page === safePage
                      ? 'bg-amber-500 text-black'
                      : 'border border-white/15 text-zinc-300 hover:border-amber-500/50'
                  }`}
                >
                  {page}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="group px-4 py-2 rounded-md border border-white/15 text-xs font-medium text-zinc-200 hover:border-amber-500/60 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
              >
                Next <span className="arrow-glide">→</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* About Section with Read More / Show Less */}
      <section
        id="about"
        className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/10 scroll-mt-20"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12 items-start">
          <div className="md:col-span-5">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-medium mb-2">
              About Me
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-4">
              {yourName}
            </h2>
            <div className="space-y-2 text-sm text-zinc-400 border-l-2 border-amber-500 pl-4">
              <p className="text-zinc-200 font-medium">BS Computer Science</p>
              <p>6th Semester • Batch 2024–2028</p>
            </div>
          </div>

          <div className="md:col-span-7 space-y-4 text-sm sm:text-base text-zinc-400 leading-relaxed">
            <p>
              I am a 6th-semester Bachelor of Science in Computer Science student (Batch{' '}
              <span className="text-zinc-200 font-medium">2024–2028</span>) and a MERN Stack
              Developer focused on building reliable, clean, and responsive full-stack web
              applications.
            </p>
            <p>
              I enjoy turning practical ideas into fast, maintainable products — pairing modern
              React and Tailwind CSS interfaces with structured Node.js, Express.js, and MongoDB
              backends.
            </p>

            {/* Expandable Read More Content */}
            <div
              className={`grid transition-all duration-500 ease-in-out ${
                showMoreAbout ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden space-y-4">
                <p>
                  On the backend and DevOps side, I test and document REST APIs using{' '}
                  <span className="text-zinc-200 font-medium">Postman</span> and containerize
                  development environments with{' '}
                  <span className="text-zinc-200 font-medium">Docker</span> so projects run
                  consistently across machines.
                </p>
                <p>
                  Alongside full-stack development, I actively strengthen my Computer Science
                  foundations in <span className="text-zinc-200 font-medium">C++</span>,{' '}
                  <span className="text-zinc-200 font-medium">Object-Oriented Programming</span>,
                  and <span className="text-zinc-200 font-medium">Data Structures &amp; Algorithms</span>,
                  while shipping projects and collaborating through Git and GitHub.
                </p>
                <p>
                  I am open to freelance work, internships, and remote full-stack collaborations
                  with teams and clients worldwide.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMoreAbout((prev) => !prev)}
              className="group inline-flex items-center gap-1.5 pt-2 text-sm font-medium text-amber-400 hover:text-amber-300 transition cursor-pointer"
            >
              {showMoreAbout ? 'Show Less' : 'Read More'}
              <span
                className={`inline-block transition-transform duration-300 ${
                  showMoreAbout ? 'rotate-180' : ''
                }`}
              >
                ↓
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Contact Section (Background Email Submission) */}
      <section
        id="contact"
        className="max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 py-16 sm:py-24 border-t border-white/10 scroll-mt-20"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-12">
          <div className="md:col-span-5">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-500 font-medium mb-2">
              Get in Touch
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">
              Start a conversation.
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
              Send a message directly to my inbox. Whether you are local or international, I will
              get back to you via email.
            </p>
          </div>

          <div className="md:col-span-7">
            <form onSubmit={handleEmailSend} className="space-y-4">
              <div>
                <label htmlFor="visitor-name" className="block text-xs text-zinc-400 mb-1.5">
                  Your Name
                </label>
                <input
                  id="visitor-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-md bg-zinc-900 border border-white/10 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>
              <div>
                <label htmlFor="visitor-email" className="block text-xs text-zinc-400 mb-1.5">
                  Your Email
                </label>
                <input
                  id="visitor-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-md bg-zinc-900 border border-white/10 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>
              <div>
                <label htmlFor="visitor-message" className="block text-xs text-zinc-400 mb-1.5">
                  Message
                </label>
                <textarea
                  id="visitor-message"
                  name="message"
                  rows="4"
                  placeholder="Write your message here..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                  className="w-full px-4 py-3 rounded-md bg-zinc-900 border border-white/10 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={formStatus === 'sending'}
                  className="group w-full sm:w-auto px-8 py-3 rounded-md bg-amber-500 text-black font-semibold text-sm hover:bg-amber-400 disabled:opacity-60 disabled:cursor-not-allowed transition cursor-pointer"
                >
                  {formStatus === 'sending' ? 'Sending...' : 'Send Message'}{' '}
                  {formStatus !== 'sending' && <span className="arrow-glide">→</span>}
                </button>

                {formStatus === 'sent' && (
                  <p className="text-xs sm:text-sm text-emerald-400 font-medium">
                    Message sent! I will reply to your email soon.
                  </p>
                )}
                {formStatus === 'error' && (
                  <p className="text-xs sm:text-sm text-red-400 font-medium">
                    Something went wrong. Please try again.
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 px-5 text-center text-xs text-zinc-500">
        © {new Date().getFullYear()} {yourName}. BS Computer Science (2024–2028).
      </footer>
    </div>
  );
}

export default App;