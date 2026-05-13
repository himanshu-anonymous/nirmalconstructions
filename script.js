document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky/Scrolled Header logic
    const header = document.querySelector('.header');
    
    function handleScroll() {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    }
    
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // run initially once in case page was refreshed mid-way

    // 2. Scroll Reveal Animations via IntersectionObserver
    const revealElements = document.querySelectorAll('.reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // once revealed, we can optionally stop observing if we want a 1-shot anim
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15, // reveal when 15% of item visible
        rootMargin: '0px 0px -50px 0px' // trigger slightly before it hits viewport
    });
    
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 3. Mobile Menu Toggle
    const menuToggle = document.querySelector('.menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('mobile-active');
            
            // Optional: Animate the burger bars
            const spans = menuToggle.querySelectorAll('span');
            if (navLinks.classList.contains('mobile-active')) {
                spans[0].style.transform = 'rotate(45deg) translate(6px, 6px)';
                spans[1].style.opacity = '0';
                spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
            } else {
                spans[0].style.transform = 'none';
                spans[1].style.opacity = '1';
                spans[2].style.transform = 'none';
            }
        });
    }

    // 4. Active Link highlighting based on URL
    const currentPath = window.location.pathname;
    const pageName = currentPath.split("/").pop();
    
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href === pageName || (pageName === '' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // 5. Image Comparison Slider Logic
    const sliders = document.querySelectorAll('.slider-root');
    sliders.forEach(slider => {
        const beforeImage = slider.querySelector('.slider-image-before');
        const handleLine = slider.querySelector('.slider-handle-line');
        const handleCircle = slider.querySelector('.slider-handle-circle');
        
        if (!beforeImage || !handleLine || !handleCircle) return;

        function setSliderPosition(percentage) {
            percentage = Math.max(0, Math.min(100, percentage));
            beforeImage.style.clipPath = `inset(0 ${100 - percentage}% 0 0)`;
            handleLine.style.left = `${percentage}%`;
            handleCircle.style.left = `${percentage}%`;
        }
        
        function handleMove(e) {
            const rect = slider.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const x = clientX - rect.left;
            const percentage = (x / rect.width) * 100;
            
            requestAnimationFrame(() => {
                setSliderPosition(percentage);
            });
        }
        
        let isDragging = false;

        function startDragging(e) {
            isDragging = true;
            handleMove(e);
        }

        function stopDragging() {
            isDragging = false;
        }

        // Drag events for mouse
        slider.addEventListener('mousedown', startDragging);
        window.addEventListener('mousemove', (e) => {
            if (isDragging) handleMove(e);
        });
        window.addEventListener('mouseup', stopDragging);
        
        // Move on general hover without click (framer feel)
        slider.addEventListener('mousemove', (e) => {
            if (!isDragging) handleMove(e);
        });

        // Touch support
        slider.addEventListener('touchstart', startDragging, {passive: true});
        window.addEventListener('touchmove', (e) => {
            if (isDragging) handleMove(e);
        }, {passive: true});
        window.addEventListener('touchend', stopDragging);
    });

    // 6. Framer style SSR Reveal Observer
    const ssrElements = document.querySelectorAll('.ssr-reveal');
    const ssrObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('ssr-active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.10,
        rootMargin: '0px 0px -40px 0px'
    });
    ssrElements.forEach(el => {
        ssrObserver.observe(el);
    });

    // 7. Glide Reveal Observer (for Testimonial Masonry Cards)
    const glideElements = document.querySelectorAll('.glide-reveal');
    const glideObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('glide-active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.10,
        rootMargin: '0px 0px -20px 0px'
    });
    
    glideElements.forEach(el => {
        glideObserver.observe(el);
    });

    // 8. Testimonial Load More Mechanism
    const loadMoreBtn = document.getElementById('load-more-reviews');
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            
            const hiddenCards = document.querySelectorAll('.testimonial-card[data-hidden="true"]');
            hiddenCards.forEach((card, index) => {
                // Reveal with staggered timeout delay
                setTimeout(() => {
                    card.style.display = 'block';
                    // trigger layout reflow then observe for glide
                    card.offsetHeight; 
                    glideObserver.observe(card);
                }, index * 100);
            });
            
            // Remove or hide the load more button
            const parent = loadMoreBtn.closest('.load-more-container');
            if (parent) {
                parent.style.opacity = '0';
                setTimeout(() => parent.remove(), 500);
            }
        });
    }
});

