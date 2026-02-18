// ============================================
// SCROLL-TO-TOP FUNCTIONALITY
// ============================================
// This script injects a scroll-to-top button with styles and behavior.
// Self contained: safe to include multiple times; will no-op after first run.

function initScrollToTop() {
    if (window.__scrollToTopInitialized) return;
    window.__scrollToTopInitialized = true;

    // Inject minimal styles once
    const existing = document.getElementById('scroll-to-top-styles');
    if (!existing) {
        const style = document.createElement('style');
        style.id = 'scroll-to-top-styles';
        style.textContent = `
            .scroll-to-top {
                position: fixed;
                right: 20px;
                bottom: 24px;
                width: 48px;
                height: 48px;
                border-radius: 24px;
                background: var(--primary-color, #2563eb);
                color: #fff;
                border: none;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 8px 20px rgba(0,0,0,0.18);
                cursor: pointer;
                opacity: 0;
                pointer-events: none;
                transform: translateY(10px);
                transition: opacity 0.2s ease, transform 0.2s ease;
                z-index: 1200;
            }
            .scroll-to-top.show {
                opacity: 1;
                pointer-events: auto;
                transform: translateY(0);
            }
            .scroll-to-top:focus-visible {
                outline: 2px solid #fff;
                outline-offset: 2px;
            }
        `;
        document.head.appendChild(style);
    }

    // Create the button if it doesn't exist
    let scrollToTopBtn = document.getElementById('scrollToTop');
    if (!scrollToTopBtn) {
        scrollToTopBtn = document.createElement('button');
        scrollToTopBtn.id = 'scrollToTop';
        scrollToTopBtn.className = 'scroll-to-top';
        scrollToTopBtn.type = 'button';
        scrollToTopBtn.setAttribute('aria-label', 'Back to top');
        scrollToTopBtn.innerHTML = '↑';
        document.body.appendChild(scrollToTopBtn);
    }

    // Show/hide button on scroll
    window.addEventListener('scroll', function() {
        if (window.pageYOffset > 300) {
            scrollToTopBtn.classList.add('show');
        } else {
            scrollToTopBtn.classList.remove('show');
        }
    });

    // Smooth scroll to top on button click
    scrollToTopBtn.addEventListener('click', function(e) {
        e.preventDefault();
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollToTop);
} else {
    initScrollToTop();
}
