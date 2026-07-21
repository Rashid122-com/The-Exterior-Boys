/**
 * THE EXTERIOR BOYS - PREMIUM WEBSITE SCRIPT
 * Custom mouse glow, scroll-reveals, drag before/after, filterable gallery,
 * lightbox modal, swipeable testimonials, accordion height toggle, count-up stats,
 * and validated lead form submission.
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================
  // 1. STICKY NAV & MOBILE MENU
  // ==========================================
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const scrollProgressBar = document.getElementById('scroll-progress-bar');
  const backToTopBtn = document.getElementById('back-to-top');

  // Scroll Actions
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    
    // Sticky Nav transition
    if (scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }

    // Scroll Progress bar
    if (docHeight > 0) {
      const scrollPercent = (scrollY / docHeight) * 100;
      scrollProgressBar.style.width = `${scrollPercent}%`;
    }

    // Back to top visibility
    if (scrollY > 500) {
      backToTopBtn.classList.add('active');
    } else {
      backToTopBtn.classList.remove('active');
    }
  });

  // Mobile Menu Toggle
  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    // Prevent background scrolling when menu open
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
  });

  // Close Mobile Menu on link clicks
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      mobileMenu.classList.remove('active');
      document.body.style.overflow = '';
    });
  });

  // Back to Top Click
  backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });


  // ==========================================
  // 2. MOUSE GLOW TRAIL (Desktop)
  // ==========================================
  const mouseGlow = document.getElementById('mouse-glow');
  let cursorHasMoved = false;

  window.addEventListener('mousemove', (e) => {
    if (!cursorHasMoved) {
      mouseGlow.style.opacity = '1';
      cursorHasMoved = true;
    }
    
    // Updates custom cursor positions using transforms
    // Adding requestAnimationFrame for smooth hardware rendering
    requestAnimationFrame(() => {
      mouseGlow.style.left = `${e.clientX}px`;
      mouseGlow.style.top = `${e.clientY}px`;
    });
  });

  // Hide glow if mouse leaves window
  document.addEventListener('mouseleave', () => {
    mouseGlow.style.opacity = '0';
    cursorHasMoved = false;
  });


  // ==========================================
  // 3. INTERSECTION OBSERVER FOR SCROLL REVEAL & PROCESS TIMELINE
  // ==========================================
  const revealElements = document.querySelectorAll('.reveal-fade, .reveal-slide-left, .reveal-slide-right');
  const processSteps = document.querySelectorAll('.process-step');
  const timelineProgress = document.getElementById('timeline-progress');

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Trigger only once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Process timeline progression observer
  const stepObserver = new IntersectionObserver((entries) => {
    let lastActiveIndex = -1;
    
    processSteps.forEach((step, idx) => {
      const rect = step.getBoundingClientRect();
      // If the top of step is in upper half of viewport, mark active
      if (rect.top < window.innerHeight * 0.75) {
        step.classList.add('active');
        lastActiveIndex = idx;
      } else {
        step.classList.remove('active');
      }
    });

    // Update horizontal line fill based on active step count
    if (lastActiveIndex >= 0) {
      const percentage = (lastActiveIndex / (processSteps.length - 1)) * 100;
      timelineProgress.style.width = `${percentage}%`;
    } else {
      timelineProgress.style.width = '0%';
    }
  }, {
    threshold: 0.1,
    root: null
  });

  // Attach timeline scrolling listener
  window.addEventListener('scroll', () => {
    if (document.getElementById('process')) {
      stepObserver.observe(document.getElementById('process'));
    }
  });


  // ==========================================
  // 4. BEFORE & AFTER COMPARE SLIDER
  // ==========================================
  const slider = document.getElementById('before-after-slider');
  const beforeContainer = document.getElementById('before-image-container');
  const handle = document.getElementById('slider-handle');
  
  if (slider && beforeContainer && handle) {
    let isDragging = false;

    const moveSlider = (clientX) => {
      const rect = slider.getBoundingClientRect();
      const positionX = clientX - rect.left;
      let percentage = (positionX / rect.width) * 100;
      
      // Boundaries check
      if (percentage < 0) percentage = 0;
      if (percentage > 100) percentage = 100;
      
      beforeContainer.style.width = `${percentage}%`;
      handle.style.left = `${percentage}%`;
    };

    // Mouse Listeners
    handle.addEventListener('mousedown', () => isDragging = true);
    window.addEventListener('mouseup', () => isDragging = false);
    
    window.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      moveSlider(e.clientX);
    });

    // Touch Listeners (Mobile responsiveness)
    handle.addEventListener('touchstart', () => isDragging = true, { passive: true });
    window.addEventListener('touchend', () => isDragging = false);
    
    window.addEventListener('touchmove', (e) => {
      if (!isDragging) return;
      if (e.touches.length > 0) {
        moveSlider(e.touches[0].clientX);
      }
    }, { passive: true });

    // Click anywhere on slider container to move split
    slider.addEventListener('click', (e) => {
      if (e.target.closest('#slider-handle')) return; // handled by drag
      moveSlider(e.clientX);
    });
  }


  // ==========================================
  // 5. STATS ANIMATED COUNTER
  // ==========================================
  const statsElements = document.querySelectorAll('.stat-number');
  
  const animateStats = (el) => {
    const target = parseFloat(el.getAttribute('data-target'));
    const duration = 2000; // 2 seconds animation
    const stepTime = 20; // 50 frames per second
    const steps = duration / stepTime;
    const increment = target / steps;
    let current = 0;

    const counter = setInterval(() => {
      current += increment;
      if (current >= target) {
        el.textContent = Math.round(target);
        clearInterval(counter);
      } else {
        // Handle decimals for rating stars if target is smaller
        el.textContent = target % 1 !== 0 ? current.toFixed(1) : Math.round(current);
      }
    }, stepTime);
  };

  const statsObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateStats(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.5
  });

  statsElements.forEach(stat => statsObserver.observe(stat));


  // ==========================================
  // 6. FILTERABLE GALLERY & LIGHTBOX
  // ==========================================
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTag = document.getElementById('lightbox-tag');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let activeItems = [...galleryItems]; // Stores currently visible elements for slide nav
  let currentLightboxIdx = 0;

  // Filtering Logic
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      activeItems = [];

      galleryItems.forEach(item => {
        const category = item.getAttribute('data-category');
        
        if (filterValue === 'all' || category === filterValue) {
          item.classList.remove('hidden');
          activeItems.push(item);
          // Re-trigger reveal animations
          item.style.animation = 'none';
          item.offsetHeight; // Trigger reflow
          item.style.animation = 'fade-in 0.5s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });

  // Lightbox opening
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const img = item.querySelector('.gallery-img');
      const title = item.querySelector('h3').textContent;
      const category = item.querySelector('.gallery-category-lbl').textContent;
      
      currentLightboxIdx = activeItems.indexOf(item);
      
      updateLightbox(img.src, title, category);
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  const updateLightbox = (src, title, category) => {
    // High quality swap
    lightboxImg.src = src.replace('&w=800', '&w=1600');
    lightboxTitle.textContent = title;
    lightboxTag.textContent = category;
  };

  // Lightbox Navigation
  const slideLightbox = (direction) => {
    if (activeItems.length <= 1) return;
    
    currentLightboxIdx = (currentLightboxIdx + direction + activeItems.length) % activeItems.length;
    const nextItem = activeItems[currentLightboxIdx];
    
    const img = nextItem.querySelector('.gallery-img');
    const title = nextItem.querySelector('h3').textContent;
    const category = nextItem.querySelector('.gallery-category-lbl').textContent;
    
    updateLightbox(img.src, title, category);
  };

  lightboxClose.addEventListener('click', () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  });

  lightboxPrev.addEventListener('click', () => slideLightbox(-1));
  lightboxNext.addEventListener('click', () => slideLightbox(1));

  // Keyboard navigation for Lightbox
  window.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    } else if (e.key === 'ArrowLeft') {
      slideLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      slideLightbox(1);
    }
  });

  // Close lightbox clicking backdrop
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove('active');
      document.body.style.overflow = '';
    }
  });


  // ==========================================
  // 7. TESTIMONIALS CAROUSEL
  // ==========================================
  const carouselWrapper = document.getElementById('carousel-wrapper');
  const testimonialCards = document.querySelectorAll('.testimonial-card');
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dotsContainer = document.getElementById('carousel-dots');

  if (carouselWrapper && testimonialCards.length > 0) {
    let currentIndex = 0;
    let cardsVisible = getCardsVisibleCount();

    // Re-evaluate on window resize
    window.addEventListener('resize', () => {
      const newVisible = getCardsVisibleCount();
      if (newVisible !== cardsVisible) {
        cardsVisible = newVisible;
        currentIndex = 0;
        setupDots();
        slideCarousel();
      }
    });

    function getCardsVisibleCount() {
      if (window.innerWidth <= 768) return 1;
      if (window.innerWidth <= 992) return 2;
      return 3;
    }

    const totalSlides = () => testimonialCards.length - cardsVisible + 1;

    // Create dynamic navigation dots
    const setupDots = () => {
      dotsContainer.innerHTML = '';
      const slideCount = totalSlides();
      
      for (let i = 0; i < slideCount; i++) {
        const dot = document.createElement('div');
        dot.classList.add('carousel-dot');
        if (i === 0) dot.classList.add('active');
        
        dot.addEventListener('click', () => {
          currentIndex = i;
          slideCarousel();
        });
        dotsContainer.appendChild(dot);
      }
    };

    const slideCarousel = () => {
      if (currentIndex < 0) currentIndex = 0;
      const slidesMax = totalSlides() - 1;
      if (currentIndex > slidesMax) currentIndex = slidesMax;

      const cardWidth = testimonialCards[0].offsetWidth;
      const gap = parseFloat(window.getComputedStyle(carouselWrapper).gap) || 24;
      const translateAmount = currentIndex * (cardWidth + gap);
      
      carouselWrapper.style.transform = `translateX(-${translateAmount}px)`;
      
      // Update dot states
      const dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach((dot, idx) => {
        if (idx === currentIndex) {
          dot.classList.add('active');
        } else {
          dot.classList.remove('active');
        }
      });
    };

    nextBtn.addEventListener('click', () => {
      currentIndex++;
      if (currentIndex >= totalSlides()) currentIndex = 0; // loops back
      slideCarousel();
    });

    prevBtn.addEventListener('click', () => {
      currentIndex--;
      if (currentIndex < 0) currentIndex = totalSlides() - 1; // loops to end
      slideCarousel();
    });

    // Touch Swipe Controls
    let startX = 0;
    let endX = 0;

    carouselWrapper.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    carouselWrapper.addEventListener('touchmove', (e) => {
      endX = e.touches[0].clientX;
    }, { passive: true });

    carouselWrapper.addEventListener('touchend', () => {
      const swipeDistance = startX - endX;
      if (Math.abs(swipeDistance) > 50) {
        if (swipeDistance > 0) {
          currentIndex++;
          if (currentIndex >= totalSlides()) currentIndex = totalSlides() - 1;
        } else {
          currentIndex--;
          if (currentIndex < 0) currentIndex = 0;
        }
        slideCarousel();
      }
    });

    setupDots();
  }


  // ==========================================
  // 8. FAQ ACCORDION
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const trigger = item.querySelector('.faq-trigger');
    
    trigger.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all open items (Exclusive mode)
      faqItems.forEach(faq => {
        faq.classList.remove('active');
        faq.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      });
      
      if (!isActive) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });


  // ==========================================
  // 9. LEAD FORM VALIDATION
  // ==========================================
  const form = document.getElementById('lead-form');
  const nameInput = document.getElementById('form-name');
  const phoneInput = document.getElementById('form-phone');
  const emailInput = document.getElementById('form-email');
  const serviceInput = document.getElementById('form-service');
  const propertyInput = document.getElementById('form-property');
  const submitBtn = document.getElementById('submit-btn');
  const successCard = document.getElementById('form-success');
  const resetFormBtn = document.getElementById('reset-form-btn');

  // Input helper validations
  const setError = (el, isValid) => {
    const group = el.closest('.form-group');
    if (isValid) {
      group.classList.remove('invalid');
      group.classList.add('valid');
    } else {
      group.classList.remove('valid');
      group.classList.add('invalid');
    }
  };

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  const validatePhone = (phone) => {
    // Basic match: digits, brackets, dashes, plus sign, spaces (min 7 digits)
    const cleanPhone = phone.replace(/\D/g, '');
    return cleanPhone.length >= 7;
  };

  // Blur / Input Listeners for Real-time feedback
  nameInput.addEventListener('input', () => {
    setError(nameInput, nameInput.value.trim() !== '');
  });

  phoneInput.addEventListener('input', () => {
    setError(phoneInput, validatePhone(phoneInput.value));
  });

  emailInput.addEventListener('input', () => {
    setError(emailInput, validateEmail(emailInput.value));
  });

  serviceInput.addEventListener('change', () => {
    setError(serviceInput, serviceInput.value !== '');
  });

  propertyInput.addEventListener('change', () => {
    setError(propertyInput, propertyInput.value !== '');
  });

  // Submit Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const isNameValid = nameInput.value.trim() !== '';
    const isPhoneValid = validatePhone(phoneInput.value);
    const isEmailValid = validateEmail(emailInput.value);
    const isServiceValid = serviceInput.value !== '';
    const isPropertyValid = propertyInput.value !== '';

    setError(nameInput, isNameValid);
    setError(phoneInput, isPhoneValid);
    setError(emailInput, isEmailValid);
    setError(serviceInput, isServiceValid);
    setError(propertyInput, isPropertyValid);

    const isFormValid = isNameValid && isPhoneValid && isEmailValid && isServiceValid && isPropertyValid;

    if (isFormValid) {
      // Show loading spinner
      const btnText = submitBtn.querySelector('.btn-text');
      const spinner = submitBtn.querySelector('.spinner-icon');
      
      btnText.classList.add('hidden');
      spinner.classList.remove('hidden');
      submitBtn.disabled = true;

      // Mocking AJAX submission delay
      setTimeout(() => {
        // Reset button states
        btnText.classList.remove('hidden');
        spinner.classList.add('hidden');
        submitBtn.disabled = false;

        // Hide form and show success
        form.classList.add('hidden');
        successCard.classList.remove('hidden');
      }, 1500);
    }
  });

  // Reset form handler
  resetFormBtn.addEventListener('click', () => {
    form.reset();
    
    // Clear validation outlines
    const formGroups = form.querySelectorAll('.form-group');
    formGroups.forEach(group => group.classList.remove('valid', 'invalid'));
    
    successCard.classList.add('hidden');
    form.classList.remove('hidden');
  });

});
