// script.js

// ============================================
// INITIALIZATION AND DOM ELEMENTS
// ============================================

// DOM Elements - Global scope for access by window functions
let fileInput;
let uploadArea;
let inputFormat;
let outputFormat;
let qualityRange;
let qualityValue;
let loadingSection;
let resultSection;
let convertedImages;
let progressFill;
let progressText;
let convertButton;
let mobileToggle;
let navMenu;
let navAuth;
let navBackdrop;
const BODY_LOCK_CLASS = 'nav-lock';

// State Variables - Global scope
let selectedFiles = [];
let convertedFiles = [];
let isConverting = false;
let activeNavItem = null;
let hoverTimeout;

document.addEventListener('DOMContentLoaded', function() {
    // Ensure scroll-to-top behavior is available sitewide
    if (!window.__scrollToTopScriptAdded) {
        window.__scrollToTopScriptAdded = true;
        const candidates = [
            '/scroll-to-top.js',
            '../scroll-to-top.js',
            '../../scroll-to-top.js'
        ];
        const loadNext = (i) => {
            if (i >= candidates.length) return;
            const scrollScript = document.createElement('script');
            scrollScript.src = candidates[i];
            scrollScript.defer = true;
            scrollScript.onload = () => { scrollScript.onload = scrollScript.onerror = null; };
            scrollScript.onerror = () => loadNext(i + 1);
            document.head.appendChild(scrollScript);
        };
        loadNext(0);

        // Inline fallback if external script path fails (file:// or new folders)
        setTimeout(() => {
            if (window.__scrollToTopInitialized) return;

            const ensureStyles = () => {
                if (document.getElementById('scroll-to-top-styles')) return;
                const style = document.createElement('style');
                style.id = 'scroll-to-top-styles';
                style.textContent = `
                    .scroll-to-top { position: fixed; right: 20px; bottom: 24px; width: 48px; height: 48px; border-radius: 24px; background: var(--primary-color, #2563eb); color: #fff; border: none; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 20px rgba(0,0,0,0.18); cursor: pointer; opacity: 0; pointer-events: none; transform: translateY(10px); transition: opacity 0.2s ease, transform 0.2s ease; z-index: 1200; }
                    .scroll-to-top.show { opacity: 1; pointer-events: auto; transform: translateY(0); }
                    .scroll-to-top:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
                `;
                document.head.appendChild(style);
            };

            const initBtn = () => {
                if (window.__scrollToTopInitialized) return;
                ensureStyles();
                let btn = document.getElementById('scrollToTop');
                if (!btn) {
                    btn = document.createElement('button');
                    btn.id = 'scrollToTop';
                    btn.className = 'scroll-to-top';
                    btn.type = 'button';
                    btn.setAttribute('aria-label', 'Back to top');
                    btn.innerHTML = '↑';
                    document.body.appendChild(btn);
                }
                window.__scrollToTopInitialized = true;
                window.addEventListener('scroll', () => {
                    if (window.pageYOffset > 300) {
                        btn.classList.add('show');
                    } else {
                        btn.classList.remove('show');
                    }
                });
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            };

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', initBtn, { once: true });
            } else {
                initBtn();
            }
        }, 600);
    }

    // Ensure unified notification system is available
    if (!window.__notifyScriptAdded) {
        window.__notifyScriptAdded = true;
        const notifyCandidates = [
            '/shared/js/notify.js',
            'shared/js/notify.js',
            '../shared/js/notify.js'
        ];

        const loadNotify = (i) => {
            if (i >= notifyCandidates.length) return;
            const ns = document.createElement('script');
            ns.src = notifyCandidates[i];
            ns.defer = true;
            ns.onload = () => { ns.onload = ns.onerror = null; };
            ns.onerror = () => loadNotify(i + 1);
            document.head.appendChild(ns);
        };

        loadNotify(0);
    }

    // Initialize DOM Elements
    fileInput = document.getElementById('fileInput');
    uploadArea = document.querySelector('.upload-area');
    inputFormat = document.getElementById('inputFormat');
    outputFormat = document.getElementById('outputFormat');
    qualityRange = document.getElementById('qualityRange');
    qualityValue = document.getElementById('qualityValue');
    loadingSection = document.getElementById('loadingSection');
    resultSection = document.getElementById('resultSection');
    convertedImages = document.getElementById('convertedImages');
    progressFill = document.getElementById('progressFill');
    progressText = document.getElementById('progressText');
    convertButton = document.querySelector('.btn-convert');
    mobileToggle = document.querySelector('.mobile-toggle');
    navMenu = document.querySelector('.nav-menu');
    navAuth = document.querySelector('.nav-auth');

    // If nav-auth exists outside navMenu, move it inside navMenu for mobile panel
    if (navAuth && navMenu && !navMenu.contains(navAuth)) {
        // preserve original order by appending at end of navMenu
        navMenu.appendChild(navAuth);
    }
    
    // Search Elements - DISABLED (search functionality removed)
    // const searchContainer = document.querySelector('.search-container');
    // const searchInput = document.querySelector('.search-input');
    // const searchResults = document.querySelector('.search-results');

    // Tools Database for Search
    // Now uses TOOLS_DATABASE from tools-database.js (centralized source)
    // Defensive fallback to avoid breaking main tool if DB script fails
    const DB = (typeof TOOLS_DATABASE !== 'undefined' && TOOLS_DATABASE) ||
        (typeof toolsDatabase !== 'undefined' && toolsDatabase) ||
        (typeof window !== 'undefined' && (window.toolsDatabase || window.TOOLS_DATABASE)) || [];

    // Initialize Application
    init();

    // ============================================
    // CATEGORY FILTER FUNCTIONALITY
    // ============================================
    
    function initializeCategoryFilter() {
        const categoryTabs = document.querySelectorAll('.category-tab');
        const toolsContainer = document.getElementById('toolsContainer');
        
        // Only initialize if we have the tools container and tabs
        if (!toolsContainer || !categoryTabs.length) return;
        
        let currentCategory = 'All';
        
        function renderTools(category) {
            // Clear current content
            toolsContainer.innerHTML = '';
            
            // Filter tools based on category
            let filteredTools = DB;
            if (category !== 'All') {
                filteredTools = DB.filter(tool => tool.category === category);
            }
            
            // Create tool cards
            filteredTools.forEach(tool => {
                const toolCard = document.createElement('a');
                toolCard.className = 'tool-card-item';
                toolCard.href = tool.url;
                toolCard.innerHTML = `
                    <div class="tool-icon">
                        ${tool.icon || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1"></circle></svg>'}
                    </div>
                    <h4>${tool.name}</h4>
                    <p>${tool.description || 'Powerful tool for your workflow'}</p>
                `;
                toolsContainer.appendChild(toolCard);
            });
        }
        
        // Add click listeners to category tabs
        categoryTabs.forEach(tab => {
            tab.addEventListener('click', function() {
                // Remove active class from all tabs
                categoryTabs.forEach(t => t.classList.remove('active'));
                
                // Add active class to clicked tab
                this.classList.add('active');
                
                // Update current category and render
                currentCategory = this.getAttribute('data-category');
                renderTools(currentCategory);
            });
        });
        
        // Initial render with 'All' category
        renderTools('All');
    }

    // Initialize Application

    // ============================================
    // INITIALIZATION FUNCTION
    // ============================================

    function init() {
        setupEventListeners();
        updateConvertButton();
        
        // Add click outside listener for navigation
        document.addEventListener('click', handleClickOutside);
        
        // Initialize category filter on homepage
        initializeCategoryFilter();
        
        // Initialize search with all tools - DISABLED
        // updateSearchResults(DB);
        
        // Set up Intersection Observer for animations
        setupIntersectionObserver();
        // Mobile menu initialization now handled by navbar-loader.js
    }

    // ============================================
    // EVENT LISTENERS SETUP
    // ============================================

    function setupEventListeners() {
        // Mobile menu and navigation dropdown functionality now handled by navbar-loader.js

        // Search functionality - DISABLED
        // setupSearch();

        // File handling
        setupFileHandling();

        // Format selectors
        setupFormatSelectors();

        // Quality slider
        if (qualityRange && qualityValue) {
            qualityRange.addEventListener('input', updateQualityValue);
        }

        // Window resize
        window.addEventListener('resize', handleWindowResize);

        // Keyboard shortcuts
        setupKeyboardShortcuts();

        // Smooth scrolling for anchor links
        setupSmoothScrolling();

        // Auth buttons redirect to the dedicated sign-in page
        setupAuthButtonRedirects();
    }

    function setupAuthButtonRedirects() {
        const authButtons = document.querySelectorAll('.btn-login, .btn-signup');
        if (!authButtons.length) return;
        authButtons.forEach((button) => {
            button.addEventListener('click', (event) => {
                event.preventDefault();
                if (!window.location.pathname.endsWith('/signin.html') && !window.location.pathname.endsWith('signin.html')) {
                    window.location.href = 'signin.html';
                }
            });
        });
    }

    // ============================================
    // NAVIGATION FUNCTIONS
    // ============================================
    // All navigation functionality (mobile menu, dropdowns, etc.) is now handled by navbar-loader.js

    // ============================================
    // SEARCH FUNCTIONS
    // ============================================

    function setupSearch() {
        if (!searchContainer || !searchInput) return;

        // Show search dropdown on focus
        searchInput.addEventListener('focus', function() {
            searchContainer.classList.add('active');
            // Show all tools when search is focused
            updateSearchResults(DB);
            // Mobile menu closing now handled by navbar-loader.js
        });

        // Handle search input
        searchInput.addEventListener('input', function() {
            const searchTerm = this.value.trim().toLowerCase();
            
            if (searchTerm.length === 0) {
                updateSearchResults(DB);
                return;
            }

            const filteredTools = DB.filter(tool => {
                return tool.name.toLowerCase().includes(searchTerm) ||
                       tool.category.toLowerCase().includes(searchTerm);
            });

            updateSearchResults(filteredTools);
        });

        // Handle search submission
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                const searchTerm = this.value.trim();
                if (searchTerm) {
                    performSearch(searchTerm);
                }
            }
        });

        // Close search on escape key
        searchInput.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                searchContainer.classList.remove('active');
                this.value = '';
                updateSearchResults(DB);
            }
        });

        // Close search dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!searchContainer.contains(e.target)) {
                searchContainer.classList.remove('active');
            }
        });

    }

    function updateSearchResults(tools) {
        if (!searchResults) return;

        // Clear existing results safely
        while (searchResults.firstChild) {
            searchResults.removeChild(searchResults.firstChild);
        }

        if (tools.length === 0) {
            // Create "No tools found" message safely
            const resultItem = document.createElement('div');
            resultItem.className = 'search-result-item';
            
            const iconDiv = document.createElement('div');
            iconDiv.className = 'search-result-icon';
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', 'currentColor');
            svg.setAttribute('stroke-width', '2');
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '11');
            circle.setAttribute('cy', '11');
            circle.setAttribute('r', '8');
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', 'M21 21l-4.35-4.35');
            svg.appendChild(circle);
            svg.appendChild(path);
            iconDiv.appendChild(svg);
            
            const contentDiv = document.createElement('div');
            const titleDiv = document.createElement('div');
            titleDiv.className = 'search-result-title';
            titleDiv.textContent = 'No tools found';
            const categoryDiv = document.createElement('div');
            categoryDiv.className = 'search-result-category';
            categoryDiv.textContent = 'Try different keywords';
            contentDiv.appendChild(titleDiv);
            contentDiv.appendChild(categoryDiv);
            
            resultItem.appendChild(iconDiv);
            resultItem.appendChild(contentDiv);
            searchResults.appendChild(resultItem);
            return;
        }

        // Group tools by category
        const toolsByCategory = {};
        tools.forEach(tool => {
            if (!toolsByCategory[tool.category]) {
                toolsByCategory[tool.category] = [];
            }
            toolsByCategory[tool.category].push(tool);
        });

        // Build results safely using DOM
        let isFirstCategory = true;
        Object.keys(toolsByCategory).forEach(category => {
            if (!isFirstCategory) {
                const divider = document.createElement('div');
                divider.className = 'search-result-divider';
                searchResults.appendChild(divider);
            }
            isFirstCategory = false;
            
            const categoryTitle = document.createElement('div');
            categoryTitle.className = 'search-result-category-title';
            categoryTitle.textContent = category;
            searchResults.appendChild(categoryTitle);
            
            toolsByCategory[category].forEach(tool => {
                const link = document.createElement('a');
                link.href = tool.url;
                link.className = 'search-result-item';
                link.setAttribute('data-tool', tool.name);
                
                const iconDiv = document.createElement('div');
                iconDiv.className = 'search-result-icon';
                iconDiv.textContent = tool.icon;
                
                const contentDiv = document.createElement('div');
                const titleDiv = document.createElement('div');
                titleDiv.className = 'search-result-title';
                titleDiv.textContent = tool.name;
                const categoryDiv = document.createElement('div');
                categoryDiv.className = 'search-result-category';
                categoryDiv.textContent = category;
                contentDiv.appendChild(titleDiv);
                contentDiv.appendChild(categoryDiv);
                
                link.appendChild(iconDiv);
                link.appendChild(contentDiv);
                searchResults.appendChild(link);
            });
        });
    }

    function performSearch(searchTerm) {
        const searchUrl = `search.html?q=${encodeURIComponent(searchTerm)}`;
        window.location.href = searchUrl;
    }

    // ============================================
    // FILE HANDLING FUNCTIONS
    // ============================================

    function setupFileHandling() {
        if (!fileInput) return;
        // File input change
        fileInput.addEventListener('change', function(e) {
            handleFiles(Array.from(e.target.files));
            updateConvertButton();
        });

        // Drag and drop
        if (uploadArea) {
            uploadArea.addEventListener('dragover', handleDragOver);
            uploadArea.addEventListener('dragleave', handleDragLeave);
            uploadArea.addEventListener('drop', handleDrop);
            uploadArea.addEventListener('click', handleUploadAreaClick);
        }
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        uploadArea.style.borderColor = 'var(--primary-color)';
        uploadArea.style.backgroundColor = 'rgba(99, 102, 241, 0.05)';
    }

    function handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        if (!uploadArea.contains(e.relatedTarget)) {
            resetUploadAreaStyle();
        }
    }

    function handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        resetUploadAreaStyle();
        
        const files = Array.from(e.dataTransfer.files);
        handleFiles(files);
        updateConvertButton();
    }

    function handleUploadAreaClick(e) {
        if (!fileInput) return;
        if (e.target !== fileInput && !e.target.closest('.upload-label')) {
            fileInput.click();
        }
    }

    function resetUploadAreaStyle() {
        if (!uploadArea) return;
        uploadArea.style.borderColor = 'var(--border-color)';
        uploadArea.style.backgroundColor = 'var(--background-alt)';
    }

    function handleFiles(files) {
        if (files.length === 0) return;

        const validFiles = files.filter(file => {
            const isValidImage = file.type.startsWith('image/');
            if (!isValidImage) {
                showNotification(`Skipped ${file.name}: Not an image file`, 'error');
                return false;
            }
            
            // Check file size (limit to 500MB)
            const maxSize = 500 * 1024 * 1024; // 500MB
            if (file.size > maxSize) {
                showNotification(`Skipped ${file.name}: File too large (max 500MB)`, 'error');
                return false;
            }
            
            return true;
        });

        if (validFiles.length === 0) {
            showNotification('Please select valid JPG/JPEG files (max 500MB each)', 'error');
            return;
        }

        selectedFiles = [...selectedFiles, ...validFiles];
        
        // Auto-detect format from first file
        if (validFiles.length > 0 && selectedFiles.length === validFiles.length) {
            const firstFile = validFiles[0];
            const extension = firstFile.name.split('.').pop().toLowerCase();
            detectAndSetFormat(extension);
        }

        displaySelectedFiles();
        showNotification(`Added ${validFiles.length} file(s)`, 'success');
    }

    function displaySelectedFiles() {
        if (!uploadArea) return;
        const existingDisplay = document.querySelector('.selected-files');
        if (existingDisplay) {
            existingDisplay.remove();
        }

        if (selectedFiles.length === 0) return;

        const selectedFilesDiv = document.createElement('div');
        selectedFilesDiv.className = 'selected-files';
        selectedFilesDiv.innerHTML = `
            <h4>Selected Files (${selectedFiles.length})</h4>
            <div class="file-list">
                ${selectedFiles.map((file, index) => `
                    <div class="file-item">
                        <span class="file-name">${file.name}</span>
                        <span class="file-size">${formatFileSize(file.size)}</span>
                        <button class="btn-remove" data-index="${index}">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </button>
                    </div>
                `).join('')}
            </div>
        `;

        uploadArea.parentElement.insertBefore(selectedFilesDiv, uploadArea.nextSibling);

        // Add remove button handlers
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.getAttribute('data-index'));
                removeFile(index);
            });
        });
    }

    function removeFile(index) {
        const removedFile = selectedFiles[index];
        selectedFiles.splice(index, 1);
        displaySelectedFiles();
        updateConvertButton();
        showNotification(`Removed: ${removedFile.name}`, 'info');
    }

    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
    }

    // ============================================
    // FORMAT SELECTOR FUNCTIONS
    // ============================================

    function setupFormatSelectors() {
        if (!inputFormat || !outputFormat) return;
        inputFormat.addEventListener('change', handleInputFormatChange);
        outputFormat.addEventListener('change', handleOutputFormatChange);
    }

    function handleInputFormatChange() {
        const inputFormatValue = this.value;
        const currentOutputFormat = outputFormat.value;
        
        if (inputFormatValue === currentOutputFormat) {
            outputFormat.value = getDefaultOutputFormat(inputFormatValue);
        }
    }

    function handleOutputFormatChange() {
        const outputFormatValue = this.value;
        const currentInputFormat = inputFormat.value;
        
        if (outputFormatValue === currentInputFormat) {
            inputFormat.value = getDefaultOutputFormat(outputFormatValue);
        }
    }

    // ============================================
    // QUALITY SLIDER FUNCTIONS
    // ============================================

    function updateQualityValue() {
        if (!qualityValue) return;
        qualityValue.textContent = `${this.value}%`;
    }

    // ============================================
    // UTILITY FUNCTIONS (Inside DOMContentLoaded for now)
    // ============================================

    function detectAndSetFormat(extension) {
        if (!inputFormat || !outputFormat) return;
        const formatMap = {
            'png': 'png',
            'jpg': 'jpg',
            'jpeg': 'jpg',
            'webp': 'webp',
            'bmp': 'jpg',
            'gif': 'png',
            'svg': 'png'
        };

        const detectedFormat = formatMap[extension];
        
        if (detectedFormat) {
            inputFormat.value = detectedFormat;
            outputFormat.value = getDefaultOutputFormat(detectedFormat);
        }
    }

    function getDefaultOutputFormat(inputFormat) {
        const formatMap = {
            'png': 'jpg',
            'jpg': 'png',
            'webp': 'png'
        };
        return formatMap[inputFormat] || 'jpg';
    }

    // ============================================
    // EVENT HANDLERS
    // ============================================

    function handleClickOutside(e) {
        // Close mobile menu when clicking outside
        if (navMenu && navMenu.classList.contains('active') && 
            !e.target.closest('.navbar') && 
            !e.target.closest('.mobile-toggle')) {
            closeMobileMenu();
        }

        // Close dropdowns on mobile when clicking outside
        if (window.innerWidth <= 768) {
            const dropdowns = document.querySelectorAll('.dropdown');
            dropdowns.forEach(dropdown => {
                if (dropdown.classList.contains('active') && 
                    !e.target.closest('.dropdown')) {
                    dropdown.classList.remove('active');
                }
            });
        }

        // Close search when clicking outside - DISABLED
        /*
        if (searchContainer && searchContainer.classList.contains('active') && 
            !e.target.closest('.search-container') && 
            !e.target.closest('.search-toggle')) {
            searchContainer.classList.remove('active');
            if (searchInput) {
                searchInput.value = '';
                updateSearchResults(DB);
            }
        }
        */
    }

    function handleWindowResize() {
        // Close mobile menu on resize to desktop
        if (window.innerWidth > 768 && navMenu) {
            closeMobileMenu();
            
            // Dropdowns now handled by CSS hover - no JS needed
        }
    }

    function setupKeyboardShortcuts() {
        document.addEventListener('keydown', function(e) {
            // Ctrl/Cmd + K for search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                if (searchContainer && searchInput) {
                    searchContainer.classList.add('active');
                    searchInput.focus();
                }
            }
        });
    }

    function setupSmoothScrolling() {
        document.addEventListener('click', function(e) {
            if (e.target.tagName === 'A' && e.target.getAttribute('href')?.startsWith('#')) {
                e.preventDefault();
                const targetId = e.target.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                if (targetElement) {
                    targetElement.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'start' 
                    });
                }
            }
        });
    }

    // Global variable to store observer for cleanup
    let animationObserver = null;

    function setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        animationObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.feature-card, .step, .tool-card, .about-feature, .use-case').forEach(el => {
            animationObserver.observe(el);
        });
    }

    // Cleanup function to prevent memory leak
    function cleanupIntersectionObserver() {
        if (animationObserver) {
            animationObserver.disconnect();
            animationObserver = null;
        }
    }

    // Setup cleanup on page unload
    window.addEventListener('beforeunload', cleanupIntersectionObserver);
    window.addEventListener('unload', cleanupIntersectionObserver);

    // Also cleanup if user navigates away
    document.addEventListener('visibilitychange', function() {
        if (document.hidden && animationObserver) {
            animationObserver.disconnect();
        }
    });
}); // End of DOMContentLoaded

// ============================================
// GLOBAL CONVERSION FUNCTIONS (Outside DOMContentLoaded)
// ============================================

window.convertImage = async function() {
    if (!outputFormat || !qualityRange || !loadingSection || !resultSection || !convertedImages || !progressFill || !progressText) {
        showNotification('Converter UI is not available on this page', 'error');
        return;
    }
    if (selectedFiles.length === 0) {
        showNotification('Please select at least one image file', 'error');
        return;
    }

    if (isConverting) {
        showNotification('Conversion in progress...', 'info');
        return;
    }

    // Reset and show loading
    isConverting = true;
    updateConvertButton();
    resultSection.style.display = 'none';
    loadingSection.style.display = 'block';
    convertedFiles = [];
    convertedImages.innerHTML = '';

    const quality = parseInt(qualityRange.value) / 100;
    const totalFiles = selectedFiles.length;

    showNotification(`Converting ${totalFiles} file(s)...`, 'info');

    try {
        for (let i = 0; i < totalFiles; i++) {
            const file = selectedFiles[i];
            
            // Update progress
            const progress = Math.round(((i + 1) / totalFiles) * 100);
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${progress}% Complete (${i + 1}/${totalFiles})`;

            try {
                const convertedData = await convertImageFile(file, quality);
                convertedFiles.push({
                    data: convertedData,
                    name: getConvertedFileName(file.name),
                    originalName: file.name
                });
            } catch (error) {
                console.error('Error converting file:', error);
                showNotification(`Error converting ${file.name}`, 'error');
            }
        }

        // Hide loading, show results
        loadingSection.style.display = 'none';
        
        if (convertedFiles.length > 0) {
            displayConvertedImages();
            resultSection.style.display = 'block';
            showNotification(`Successfully converted ${convertedFiles.length} file(s)`, 'success');
            
            // Scroll to results
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            showNotification('No files were converted successfully', 'error');
        }

    } catch (error) {
        console.error('Conversion error:', error);
        showNotification('An error occurred during conversion', 'error');
    } finally {
        isConverting = false;
        updateConvertButton();
    }
};

function convertImageFile(file, quality) {
    if (!outputFormat) {
        return Promise.reject(new Error('Output format selector not found'));
    }
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        reader.onload = function(e) {
            img.onload = function() {
                canvas.width = img.width;
                canvas.height = img.height;
                
                // Clear canvas and draw image
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                
                // If converting to JPG, fill background with white
                if (outputFormat.value === 'jpg') {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                }
                
                ctx.drawImage(img, 0, 0);

                // Get output format
                const outputFormatValue = outputFormat.value;
                let mimeType = 'image/jpeg';
                
                if (outputFormatValue === 'png') {
                    mimeType = 'image/png';
                } else if (outputFormatValue === 'webp') {
                    mimeType = 'image/webp';
                }

                // Convert to data URL
                const dataURL = canvas.toDataURL(mimeType, mimeType === 'image/png' ? undefined : quality);
                resolve(dataURL);
            };

            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = e.target.result;
        };

        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(file);
    });
}

function getConvertedFileName(originalName) {
    if (!outputFormat) return originalName;
    const outputFormatValue = outputFormat.value;
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
    const timestamp = new Date().getTime();
    return `${nameWithoutExt}_converted_${timestamp}.${outputFormatValue}`;
}

function displayConvertedImages() {
    if (!convertedImages) return;
    convertedImages.innerHTML = '';
    
    convertedFiles.forEach((file, index) => {
        const imageCard = document.createElement('div');
        imageCard.className = 'image-card';
        
        const img = document.createElement('img');
        img.className = 'image-preview';
        img.src = file.data;
        img.alt = file.name;
        img.loading = 'lazy';
        img.onload = function() {
            URL.revokeObjectURL(this.src);
        };
        
        const info = document.createElement('div');
        info.className = 'image-info';
        info.textContent = file.name;
        
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'btn-download';
        downloadBtn.textContent = 'Download';
        downloadBtn.onclick = () => downloadImage(file.data, file.name);
        
        imageCard.appendChild(img);
        imageCard.appendChild(info);
        imageCard.appendChild(downloadBtn);
        convertedImages.appendChild(imageCard);
    });
}

function downloadImage(dataUrl, fileName) {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showNotification(`Downloaded: ${fileName}`, 'success');
}

window.downloadAll = function() {
    if (convertedFiles.length === 0) {
        showNotification('No converted files to download', 'error');
        return;
    }

    showNotification(`Downloading ${convertedFiles.length} file(s)...`, 'info');
    
    // Create a temporary element for downloading
    const tempLink = document.createElement('a');
    tempLink.style.display = 'none';
    document.body.appendChild(tempLink);
    
    let downloadCount = 0;
    
    convertedFiles.forEach((file, index) => {
        setTimeout(() => {
            tempLink.href = file.data;
            tempLink.download = file.name;
            tempLink.click();
            downloadCount++;
            
            if (downloadCount === convertedFiles.length) {
                document.body.removeChild(tempLink);
                showNotification(`All files downloaded successfully`, 'success');
            }
        }, index * 300); // Stagger downloads
    });
};

function updateConvertButton() {
    if (convertButton) {
        if (selectedFiles.length > 0 && !isConverting) {
            convertButton.disabled = false;
            convertButton.textContent = `Convert ${selectedFiles.length} File(s)`;
        } else {
            convertButton.disabled = true;
            convertButton.textContent = 'Convert Now';
        }
    }
}

function showNotification(message, type = 'info') {
    if (window.ocNotify) return window.ocNotify(message, type);
    // Remove existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    
    // Create text wrapper for better text rendering
    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    textSpan.style.flex = '1';
    textSpan.style.lineHeight = '1.5';
    
    notification.appendChild(textSpan);

    // Add to body
    document.body.appendChild(notification);

    // Trigger animation
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Auto remove after 4 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 4000);
}

// ============================================
// DEBUG HELPER (Remove after fixing)
// ============================================
window.debugConverter = function() {
    console.log('=== CONVERTER DEBUG INFO ===');
    console.log('DOM Elements:');
    console.log('- fileInput:', fileInput);
    console.log('- outputFormat:', outputFormat);
    console.log('- qualityRange:', qualityRange);
    console.log('- loadingSection:', loadingSection);
    console.log('- resultSection:', resultSection);
    console.log('- convertedImages:', convertedImages);
    console.log('- progressFill:', progressFill);
    console.log('- progressText:', progressText);
    console.log('- convertButton:', convertButton);
    console.log('\nState Variables:');
    console.log('- selectedFiles:', selectedFiles);
    console.log('- convertedFiles:', convertedFiles);
    console.log('- isConverting:', isConverting);
    console.log('\nFunctions:');
    console.log('- convertImage:', typeof window.convertImage);
    console.log('- downloadAll:', typeof window.downloadAll);
    console.log('=========================');
    
    if (typeof window.convertImage !== 'function') {
        console.error('❌ convertImage function not found!');
    } else {
        console.log('✅ convertImage function exists');
    }
    
    if (!fileInput) {
        console.error('❌ fileInput element not found!');
    } else {
        console.log('✅ fileInput element found');
    }
};