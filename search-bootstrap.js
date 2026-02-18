// Search Bootstrap Script
// This file provides search functionality initialization
// Currently serving as a placeholder for compatibility

(function() {
    'use strict';

    // Ensure unified notification system is available on pages that load this bootstrap
    if (!window.__notifyScriptAdded) {
        window.__notifyScriptAdded = true;
        const candidates = [
            '/shared/js/notify.js',
            'shared/js/notify.js',
            '../shared/js/notify.js'
        ];

        const loadNotify = (i) => {
            if (i >= candidates.length) return;
            const s = document.createElement('script');
            s.src = candidates[i];
            s.defer = true;
            s.onload = () => { s.onload = s.onerror = null; };
            s.onerror = () => loadNotify(i + 1);
            document.head.appendChild(s);
        };

        loadNotify(0);
    }
    
    // Placeholder for search initialization
    // Search functionality is handled by main script.js
    
    console.log('Search bootstrap loaded');
})();
