import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useContent } from '../../hooks/useContent';

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [vetContactOpen, setVetContactOpen] = useState(false);
  const previousFocusRef = useRef(null);
  const mobileMenuToggleRef = useRef(null);

  const location = useLocation();
  const { services: dbServices, settings } = useContent();
  const emergencyPhone =
    settings?.emergencyPhone ||
    settings?.hotlinePhone ||
    settings?.primaryPhone ||
    '+254 700 264 432';
  const callPhone = emergencyPhone.replace(/[^\d+]/g, '');
  const whatsappPhone = emergencyPhone.replace(/\D/g, '');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHome = location.pathname === '/';
  const isServicesActive =
    location.pathname.startsWith('/services') ||
    location.pathname.startsWith('/products') ||
    location.pathname.startsWith('/animal-insurance') ||
    location.pathname.startsWith('/collaborations');
  const isTeam = location.pathname === '/our-team';
  const isContact = location.pathname === '/contact-us';

  // Live published Clinical Services from MongoDB
  const publishedServices = Array.isArray(dbServices)
    ? dbServices.filter((s) => s.isPublished !== false)
    : [];

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
    setMobileServicesOpen(false);
  };

  const openVetContact = () => {
    previousFocusRef.current = document.activeElement;
    setVetContactOpen(true);
    closeMobileMenu();
  };

  useEffect(() => {
    if (!vetContactOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setVetContactOpen(false);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      } else {
        mobileMenuToggleRef.current?.focus();
      }
    };
  }, [vetContactOpen]);

  return (
    <>
      <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-surface-clinical/95 backdrop-blur-md shadow-md shadow-emerald-950/5 border-b border-border-hairline'
          : 'bg-surface-clinical/90 backdrop-blur-sm border-b border-border-hairline/60'
      }`}
    >
      {/* Main Navigation Bar */}
      <div className="h-20 md:h-24 xl:h-20 max-w-[1360px] mx-auto px-margin-mobile lg:px-margin flex flex-wrap md:content-center md:gap-y-0 items-center justify-between gap-space-md xl:flex-nowrap">
        {/* Brand Logo */}
        <div className="order-1 flex items-center gap-3 md:order-1 xl:order-none">
          <Link className="flex items-center gap-3 focus:outline-none" to="/" onClick={closeMobileMenu}>
            <img
              alt="AniHeal Logo"
              className="h-8 w-auto object-contain"
              src="/logo.png"
            />
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm tracking-tight text-primary leading-none font-bold">
                AniHeal
              </span>
              <span className="font-label-sm text-label-sm text-secondary tracking-wider uppercase mt-0.5 font-semibold">
                Veterinary Solutions
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="order-3 hidden w-full items-center justify-center gap-1.5 md:flex md:order-3 md:mt-0 md:justify-center md:gap-1 xl:order-none xl:mt-0 xl:w-auto xl:justify-start xl:gap-1.5">
          {/* Home */}
          <Link
            className={`px-2 py-2 font-label-lg text-label-lg transition-colors rounded-lg md:text-xs xl:px-3.5 xl:text-label-lg ${isHome
              ? 'bg-primary-container text-on-primary-container font-semibold'
              : 'text-on-surface-variant hover:text-primary'
              }`}
            to="/"
          >
            Home
          </Link>

          {/* Clean Dropdown: Services & Solutions */}
          <div className="relative group">
            <Link
              to="/services"
              className={`flex items-center gap-1 px-2 py-2 font-label-lg text-label-lg transition-colors rounded-lg md:text-xs xl:px-3.5 xl:text-label-lg ${isServicesActive
                ? 'bg-surface-tinted text-primary font-semibold'
                : 'text-on-surface-variant hover:text-primary'
                }`}
            >
              <span>Services &amp; Solutions</span>
              <span className="material-symbols-outlined text-[18px] text-outline transition-transform duration-200 group-hover:rotate-180 md:text-[16px] xl:text-[18px]">
                expand_more
              </span>
            </Link>

            {/* Simple Clean Dropdown Panel */}
            <div className="absolute top-full left-0 w-[480px] xl:w-[560px] bg-surface-clinical rounded-2xl shadow-[0_16px_36px_rgba(20,83,45,0.12)] border border-border-hairline opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 p-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Column 1: Clinical Services (Level 3 Items) */}
                <div>
                  <div className="pb-2 mb-3 border-b border-border-hairline flex items-center justify-between">
                    <span className="font-label-sm text-xs text-primary uppercase font-bold tracking-wider">
                      Clinical Services
                    </span>
                    <Link
                      to="/services"
                      onClick={closeMobileMenu}
                      className="text-xs text-on-surface-variant hover:text-primary transition-colors font-medium"
                    >
                      View All
                    </Link>
                  </div>
                  <div className="space-y-1">
                    {publishedServices.length > 0 ? (
                      publishedServices.slice(0, 7).map((service, idx) => (
                        <Link
                          key={service._id || idx}
                          to={`/services/${service.slug || service._id}`}
                          onClick={closeMobileMenu}
                          className="block py-1.5 px-2 rounded-lg text-sm text-on-surface-variant hover:text-primary hover:bg-surface-tinted transition-colors font-medium truncate"
                        >
                          {service.title || service.name}
                        </Link>
                      ))
                    ) : (
                      <p className="text-xs text-outline py-2 px-2">No clinical services published</p>
                    )}
                  </div>
                </div>

                {/* Column 2: Solutions & Programs */}
                <div>
                  <div className="pb-2 mb-3 border-b border-border-hairline">
                    <span className="font-label-sm text-xs text-primary uppercase font-bold tracking-wider">
                      Solutions &amp; Programs
                    </span>
                  </div>
                  <div className="space-y-1">
                    <Link
                      to="/animal-insurance"
                      onClick={closeMobileMenu}
                      className="block py-1.5 px-2 rounded-lg text-sm text-on-surface-variant hover:text-primary hover:bg-surface-tinted transition-colors font-medium"
                    >
                      Animal Insurance &amp; Health Plans
                    </Link>
                    <Link
                      to="/products"
                      onClick={closeMobileMenu}
                      className="block py-1.5 px-2 rounded-lg text-sm text-on-surface-variant hover:text-primary hover:bg-surface-tinted transition-colors font-medium"
                    >
                      Products &amp; Agro-Vet Supplies
                    </Link>
                    <Link
                      to="/collaborations"
                      onClick={closeMobileMenu}
                      className="block py-1.5 px-2 rounded-lg text-sm text-on-surface-variant hover:text-primary hover:bg-surface-tinted transition-colors font-medium"
                    >
                      Collaborations &amp; Initiatives
                    </Link>
                    <Link
                      to="/appointment-booking"
                      onClick={closeMobileMenu}
                      className="block py-1.5 px-2 rounded-lg text-sm text-on-surface-variant hover:text-primary hover:bg-surface-tinted transition-colors font-medium"
                    >
                      Schedule Farm Visit
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Our Team */}
          <Link
            className={`px-2 py-2 font-label-lg text-label-lg transition-colors rounded-lg md:text-xs xl:px-3.5 xl:text-label-lg ${isTeam
              ? 'bg-surface-tinted text-primary font-semibold'
              : 'text-on-surface-variant hover:text-primary'
              }`}
            to="/our-team"
          >
            Our Team
          </Link>

          {/* Contact Us */}
          <Link
            className={`px-2 py-2 font-label-lg text-label-lg transition-colors rounded-lg md:text-xs xl:px-3.5 xl:text-label-lg ${isContact
              ? 'bg-surface-tinted text-primary font-semibold'
              : 'text-on-surface-variant hover:text-primary'
              }`}
            to="/contact-us"
          >
            Contact Us
          </Link>
        </nav>

        {/* Action Buttons */}
        <div className="order-2 flex items-center gap-2 sm:gap-3 md:order-2 xl:order-none">
          <button
            type="button"
            onClick={openVetContact}
            className="hidden sm:inline-flex items-center justify-center h-8 px-2.5 xl:h-9 xl:px-3 rounded-full bg-error text-on-error font-label-md text-xs xl:text-sm hover:bg-error/90 transition-all shadow-sm hover:-translate-y-0.5 font-bold whitespace-nowrap cursor-pointer motion-safe:animate-pulse"
          >
            Talk to Vet
          </button>
          <Link
            className="hidden sm:inline-flex items-center justify-center h-8 px-2.5 xl:h-9 xl:px-3 rounded-full bg-primary-container text-on-primary font-label-md text-xs xl:text-sm hover:bg-primary transition-all shadow-[0_2px_4px_rgba(20,83,45,0.12)] hover:-translate-y-0.5 font-bold whitespace-nowrap"
            to="/appointment-booking"
          >
            Book Appointment
          </Link>

          {/* Mobile Menu Toggle */}
          <button
            ref={mobileMenuToggleRef}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-on-surface hover:bg-surface-tinted cursor-pointer"
            aria-label="Toggle Navigation Menu"
          >
            <span className="material-symbols-outlined text-[24px]">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-clinical border-t border-border-hairline px-margin-mobile py-4 shadow-lg flex flex-col gap-2 max-h-[85vh] overflow-y-auto animate-fade-in">
          {/* Home */}
          <Link
            to="/"
            onClick={closeMobileMenu}
            className={`px-4 py-2 rounded-lg font-label-lg ${isHome ? 'bg-primary-container text-on-primary-container font-semibold' : 'hover:bg-surface-tinted text-on-surface'
              }`}
          >
            Home
          </Link>

          {/* Services & Solutions Accordion */}
          <div className="border border-border-hairline rounded-xl overflow-hidden bg-surface-subtle/50">
            <button
              onClick={() => setMobileServicesOpen(!mobileServicesOpen)}
              className={`w-full flex items-center justify-between px-4 py-2.5 font-label-lg font-bold transition-colors cursor-pointer ${isServicesActive ? 'bg-surface-tinted text-primary' : 'text-on-surface'
                }`}
            >
              <span>Services &amp; Solutions</span>
              <span
                className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${mobileServicesOpen ? 'rotate-180' : ''
                  }`}
              >
                expand_more
              </span>
            </button>

            {mobileServicesOpen && (
              <div className="p-3 space-y-3 border-t border-border-hairline bg-surface-clinical">
                <div>
                  <span className="text-[11px] uppercase font-bold text-primary block mb-1">
                    Clinical Services
                  </span>
                  <div className="space-y-1 pl-2 border-l border-border-hairline">
                    {publishedServices.length > 0 ? (
                      publishedServices.slice(0, 6).map((service, idx) => (
                        <Link
                          key={service._id || idx}
                          to={`/services/${service.slug || service._id}`}
                          onClick={closeMobileMenu}
                          className="block py-1 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors truncate"
                        >
                          {service.title || service.name}
                        </Link>
                      ))
                    ) : (
                      <p className="text-[11px] text-outline py-1">No clinical services published</p>
                    )}
                    <Link
                      to="/services"
                      onClick={closeMobileMenu}
                      className="block py-1 text-xs font-bold text-primary hover:underline transition-colors pt-1"
                    >
                      View All Services &rarr;
                    </Link>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] uppercase font-bold text-primary block mb-1">
                    Solutions &amp; Programs
                  </span>
                  <div className="space-y-1 pl-2 border-l border-border-hairline">
                    <Link
                      to="/animal-insurance"
                      onClick={closeMobileMenu}
                      className="block py-1 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
                    >
                      Animal Insurance &amp; Health Plans
                    </Link>
                    <Link
                      to="/products"
                      onClick={closeMobileMenu}
                      className="block py-1 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
                    >
                      Products &amp; Agro-Vet Supplies
                    </Link>
                    <Link
                      to="/collaborations"
                      onClick={closeMobileMenu}
                      className="block py-1 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
                    >
                      Collaborations &amp; Initiatives
                    </Link>
                    <Link
                      to="/appointment-booking"
                      onClick={closeMobileMenu}
                      className="block py-1 text-xs font-medium text-on-surface-variant hover:text-primary transition-colors"
                    >
                      Schedule Farm Visit / Triage
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Our Team */}
          <Link
            to="/our-team"
            onClick={closeMobileMenu}
            className={`px-4 py-2 rounded-lg font-label-lg ${isTeam ? 'bg-surface-tinted text-primary font-semibold' : 'hover:bg-surface-tinted text-on-surface'
              }`}
          >
            Our Team
          </Link>

          {/* Contact Us */}
          <Link
            to="/contact-us"
            onClick={closeMobileMenu}
            className={`px-4 py-2 rounded-lg font-label-lg ${isContact ? 'bg-surface-tinted text-primary font-semibold' : 'hover:bg-surface-tinted text-on-surface'
              }`}
          >
            Contact Us
          </Link>

          {/* Mobile navigation actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={openVetContact}
              className="flex h-10 min-w-0 items-center justify-center rounded-lg px-2 font-label-md text-label-md bg-error text-on-error font-bold whitespace-nowrap shadow-sm cursor-pointer motion-safe:animate-pulse"
            >
              <span>Talk to Vet</span>
            </button>
            <Link
              to="/appointment-booking"
              onClick={closeMobileMenu}
              className="flex h-10 min-w-0 items-center justify-center rounded-lg px-2 font-label-md text-label-md bg-primary-container text-on-primary font-bold whitespace-nowrap shadow-sm"
            >
              <span>Book Appointment</span>
            </Link>
          </div>

          {/* 24/7 Field Hotline */}
          <a
            href={`tel:${callPhone}`}
            className="mt-2 flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-error text-on-error font-bold text-label-md shadow-sm"
          >
            <span className="material-symbols-outlined text-[18px]">phone_forwarded</span>
            24/7 Field Hotline: {emergencyPhone}
          </a>
        </div>
      )}
    </header>
      {vetContactOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-md animate-in fade-in duration-200"
          onClick={(event) => {
            if (event.target === event.currentTarget) setVetContactOpen(false);
          }}
          role="presentation"
        >
          <section
            className="relative w-full max-w-md rounded-2xl border border-border-hairline bg-surface-clinical p-6 sm:p-8 text-center shadow-2xl animate-in zoom-in-95 duration-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vet-contact-title"
            aria-describedby="vet-contact-description"
          >
            <button
              type="button"
              onClick={() => setVetContactOpen(false)}
              className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-tinted hover:text-primary cursor-pointer"
              aria-label="Close contact options"
              autoFocus
            >
              <span className="material-symbols-outlined">close</span>
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <span className="material-symbols-outlined text-[30px]">medical_services</span>
            </div>
            <h2
              id="vet-contact-title"
              className="font-headline-lg text-headline-lg font-bold text-on-surface"
            >
              Talk to a Vet
            </h2>
            <p
              id="vet-contact-description"
              className="mt-2 font-body-md text-body-md leading-relaxed text-on-surface-variant"
            >
              Call or chat with our veterinary team using the 24/7 hotline.
            </p>
            <p className="mt-4 font-label-lg text-label-lg font-bold text-on-surface">
              {emergencyPhone}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href={`tel:${callPhone}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-label-md text-label-md font-bold text-on-primary transition-colors hover:bg-primary/90"
              >
                <span className="material-symbols-outlined text-[20px]">call</span>
                Call Vet
              </a>
              <a
                href={`https://wa.me/${whatsappPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#128C7E] px-4 py-3 font-label-md text-label-md font-bold text-white transition-colors hover:bg-[#0f766e]"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                WhatsApp
              </a>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

