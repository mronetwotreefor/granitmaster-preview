(() => {
    'use strict';

    function animatePromoBadge() {
        const badge = document.querySelector('#offers .offer-featured .offer-type, .price-promo-tag');
        if (!badge || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const appear = () => badge.classList.add('promo-badge-arrival');
        if (!('IntersectionObserver' in window)) {
            appear();
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            appear();
            observer.disconnect();
        }, { threshold: 0.5 });
        observer.observe(badge);
    }

    if (document.readyState === 'complete') animatePromoBadge();
    else window.addEventListener('load', animatePromoBadge, { once: true });
})();
