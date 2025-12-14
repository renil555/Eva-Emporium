// =========================
// preloader
// =========================

window.addEventListener("load", () => {
    const preloader = document.getElementById("preloader");
    const content = document.getElementById("content");

    setTimeout(() => {
        preloader.classList.add("fade-out");
        document.body.classList.add("loaded");
        content.style.display = "block";
    }, 1000);
});

// =========================
// DYNAMIC NAVBAR & FOOTER
// =========================
function includeHTML(selector, file) {
    fetch(file)
        .then(response => response.text())
        .then(data => {
            document.querySelector(selector).innerHTML = data;
            if (selector === 'header') initNavbar(); // init hamburger after navbar loads
        })
        .catch(err => console.error('Error loading component:', err));
}

// Initialize hamburger toggle
function initNavbar() {
    const hamburger = document.getElementById('hamburger');
    const navbar = document.getElementById('navbar');
    if (hamburger && navbar) {
        hamburger.addEventListener('click', () => {
            navbar.classList.toggle('active');
        });
    }
}

// Load navbar and footer
includeHTML('header', 'navbar.html');
includeHTML('footer', 'footer.html');

// =========================
// PARALLAX EFFECT / MOBILE REVEAL
// =========================
(function () {
    const sections = Array.from(document.querySelectorAll('.product-section'));

    // Helper to detect mobile
    function isMobile() {
        return window.matchMedia('(max-width: 768px)').matches;
    }

    // Lazy-load product section backgrounds
    sections.forEach(sec => {
        const bg = sec.querySelector('.product-bg');
        const image = sec.getAttribute('data-image');

        if (bg && image) {
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        // Preload the image before showing it
                        const imgUrl = image.replace(/url\(['"]?(.*?)['"]?\)/, '$1');
                        const img = new Image();
                        img.src = imgUrl;
                        img.onload = () => {
                            bg.style.backgroundImage = image;
                            bg.classList.add('loaded'); // fade in once loaded
                        };
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            observer.observe(sec);
        }

    });

    // Parallax effect (desktop)
    function initParallax() {
        const activeSections = new Set();

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting || entry.intersectionRatio > 0) {
                    activeSections.add(entry.target);
                } else {
                    activeSections.delete(entry.target);
                }
            });
        }, { root: null, rootMargin: '300px 0px 300px 0px', threshold: [0, 0.01, 0.25, 0.5, 0.75, 1] });

        sections.forEach(s => io.observe(s));

        let ticking = false;

        function onScroll() {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateParallax();
                    ticking = false;
                });
                ticking = true;
            }
        }

        function updateParallax() {
            const vwHeight = window.innerHeight;
            activeSections.forEach(section => {
                const rect = section.getBoundingClientRect();
                const bg = section.querySelector('.product-bg');
                const speed = parseFloat(section.getAttribute('data-speed')) || 0.25;

                const sectionCenter = rect.top + rect.height / 2;
                const viewportCenter = vwHeight / 2;
                const distanceFromCenter = sectionCenter - viewportCenter;
                const translateY = -distanceFromCenter * speed;

                if (bg) {
                    bg.style.transform = `translate3d(0, ${translateY}px, 0)`;
                }
            });
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        updateParallax();

        return () => {
            window.removeEventListener('scroll', onScroll);
            sections.forEach(s => {
                const bg = s.querySelector('.product-bg');
                if (bg) bg.style.transform = '';
            });
        };
    }

    // Reveal animations (mobile)
    function initRevealAnimations() {
        sections.forEach(section => {
            section.classList.add('reveal-init');
        });

        const revealObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    } else {
                        entry.target.classList.remove('visible');
                    }
                });
            },
            { threshold: 0.2 }
        );

        sections.forEach(section => revealObserver.observe(section));

        return () => {
            sections.forEach(s => {
                s.classList.remove('reveal-init', 'visible');
            });
            revealObserver.disconnect();
        };
    }

    // Mode switch based on screen size
    let cleanupFn = null;
    function handleMode() {
        if (cleanupFn) cleanupFn(); // cleanup previous mode

        if (isMobile()) {
            cleanupFn = initRevealAnimations();
        } else {
            cleanupFn = initParallax();
        }
    }

    handleMode();
    window.addEventListener('resize', () => {
        clearTimeout(window._parallaxResizeTimer);
        window._parallaxResizeTimer = setTimeout(handleMode, 300);
    });

})();

// =========================
// PRODUCTS PAGE JAVASCRIPT
// =========================

// Category Filtering
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.product-card');

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        // Remove active class from all buttons
        filterButtons.forEach(btn => btn.classList.remove('active'));

        // Add active class to clicked button
        button.classList.add('active');

        // Get selected category
        const category = button.getAttribute('data-category');

        // Filter products
        productCards.forEach(card => {
            const cardCategory = card.getAttribute('data-category');

            if (category === 'all' || cardCategory === category) {
                card.classList.remove('hidden');
                // Trigger AOS animation again
                card.setAttribute('data-aos', 'fade-up');
            } else {
                card.classList.add('hidden');
            }
        });

        // Refresh AOS to animate newly shown items
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    });
});

// Search Functionality
const searchInput = document.getElementById('productSearch');

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase().trim();

        productCards.forEach(card => {
            const productName = card.querySelector('.product-name').textContent.toLowerCase();
            const productTitle = card.querySelector('.product-title').textContent.toLowerCase();
            const productDesc = card.querySelector('.product-description').textContent.toLowerCase();

            // Check if search term matches product name, title, or description
            if (
                productName.includes(searchTerm) ||
                productTitle.includes(searchTerm) ||
                productDesc.includes(searchTerm)
            ) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });

        // If search is empty, show all or apply current filter
        if (searchTerm === '') {
            const activeFilter = document.querySelector('.filter-btn.active');
            const activeCategory = activeFilter ? activeFilter.getAttribute('data-category') : 'all';

            productCards.forEach(card => {
                const cardCategory = card.getAttribute('data-category');

                if (activeCategory === 'all' || cardCategory === activeCategory) {
                    card.classList.remove('hidden');
                } else {
                    card.classList.add('hidden');
                }
            });
        }

        // Refresh AOS
        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }
    });
}

// Video Fallback - If video fails to load, show background image
const heroVideo = document.querySelector('.hero-video');
if (heroVideo) {
    heroVideo.addEventListener('error', () => {
        const productHero = document.querySelector('.product-hero');
        productHero.style.backgroundImage = "url('/assets/img/about-hero.png')";
        productHero.style.backgroundSize = "cover";
        productHero.style.backgroundPosition = "center";
        heroVideo.style.display = 'none';
    });
}

// Smooth scroll to products when search is used
searchInput?.addEventListener('focus', () => {
    // Optional: Scroll to products section when user starts searching
    // Uncomment if you want this behavior
    // const productsGrid = document.getElementById('productsGrid');
    // if (productsGrid && window.scrollY < 500) {
    //     productsGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // }
});

// Product button click handler (customize as needed)
const productButtons = document.querySelectorAll('.product-btn');
productButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const productCard = e.target.closest('.product-card');
        const productName = productCard.querySelector('.product-name').textContent;

        // You can customize this to open a modal, navigate to detail page, etc.
        console.log(`Explore ${productName}`);

        // Example: Navigate to a product detail page
        // window.location.href = `/product-detail.html?product=${encodeURIComponent(productName)}`;

        // Or open a modal, add to cart, etc.
    });
});

// No results message
function showNoResultsMessage() {
    const visibleCards = Array.from(productCards).filter(card => !card.classList.contains('hidden'));

    let noResultsMsg = document.querySelector('.no-results-message');

    if (visibleCards.length === 0) {
        if (!noResultsMsg) {
            noResultsMsg = document.createElement('div');
            noResultsMsg.className = 'no-results-message';
            noResultsMsg.innerHTML = `
                <div style="text-align: center; padding: 4rem 2rem; color: var(--color-primary-light);">
                    <i class="bi bi-search" style="font-size: 3rem; margin-bottom: 1rem; display: block;"></i>
                    <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">No products found</h3>
                    <p>Try adjusting your search or filter</p>
                </div>
            `;
            document.getElementById('productsGrid').appendChild(noResultsMsg);
        }
        noResultsMsg.style.display = 'block';
    } else {
        if (noResultsMsg) {
            noResultsMsg.style.display = 'none';
        }
    }
}

// Add observer to check for no results
searchInput?.addEventListener('input', () => {
    setTimeout(showNoResultsMessage, 100);
});

filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        setTimeout(showNoResultsMessage, 100);
    });
});

// =========================
// AOS INIT
// =========================
AOS.init({
    duration: 1000,
    easing: 'ease-in-out',
    once: true,
    offset: 100
});

window.addEventListener('load', () => {
    const hero = document.querySelector('.hero');
    if (hero) hero.classList.add('visible');
});

// =========================
// CUSTOM CURSOR
// =========================

// Only initialize custom cursor on desktop devices with mouse support
if (window.innerWidth > 1024 && matchMedia('(hover: hover)').matches) {
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorTrail = document.querySelector('.cursor-trail');

    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    document.addEventListener('mousemove', e => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        if (cursorDot) cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    function animate() {
        trailX += (mouseX - trailX) * 0.2;
        trailY += (mouseY - trailY) * 0.2;
        if (cursorTrail) cursorTrail.style.transform = `translate(${trailX}px, ${trailY}px)`;
        requestAnimationFrame(animate);
    }
    animate();
}

// =========================
// CONTACT FORM SUBMISSION
// =========================

const form = document.querySelector('.contact-form');
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const response = await fetch(form.action, {
        method: form.method,
        body: formData,
        headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
        form.reset();
        alert('✅ Thank you! Your message has been sent successfully.');
    } else {
        alert('❌ Oops! Something went wrong. Please try again later.');
    }
});

// Handle hash navigation after page loads
window.addEventListener('load', function () {
    // Wait a bit for footer to load, then scroll
    setTimeout(() => {
        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }, 300); // Adjust delay if needed
});