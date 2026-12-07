(function () {
    'use strict';
    var STORAGE_KEY = 'theme';
    var COOKIE_NAME = 'comlib_theme';
    var COOKIE_MAX_AGE = 31536000;
    var THEME_IMAGE_FADE_MS = 160;
    function readTheme() {
        try {
            var t = localStorage.getItem(STORAGE_KEY);
            if (t === 'dark' || t === 'light' || t === 'green-dark' || t === 'green-light') return t;
        } catch (e) {}
        try {
            var m = document.cookie.match(new RegExp('(?:^|; )' + COOKIE_NAME + '=(dark|light|green-dark|green-light)(?:;|$)'));
            if (m) return m[1];
        } catch (e2) {}
        return 'dark';
    }
    function writeTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (e) {}
        try {
            document.cookie = COOKIE_NAME + '=' + theme + '; path=/; max-age=' + COOKIE_MAX_AGE + '; SameSite=Lax';
        } catch (e2) {}
    }
    function applyTheme(theme, animateImage) {
        var body = document.body;
        if (!body) return;
        var themeToggle = document.getElementById('theme-toggle');
        var greenToggle = document.getElementById('green-theme-toggle');
        var isDark = theme === 'dark' || theme === 'green-dark';
        var isGreen = theme === 'green-dark' || theme === 'green-light';
        if (isDark) body.classList.add('dark-theme');
        else body.classList.remove('dark-theme');
        body.classList.toggle('green-theme', isGreen);
        if (themeToggle) themeToggle.checked = isDark;
        if (greenToggle) greenToggle.checked = isGreen;
        var mainImage = document.getElementById('mainImage');
        if (!mainImage) return;
        var darkSrc = mainImage.getAttribute('data-dark-src');
        var lightSrc = mainImage.getAttribute('data-light-src');
        var targetSrc = isDark ? darkSrc || mainImage.src : lightSrc || mainImage.src;
        if (!animateImage || (!darkSrc && !lightSrc)) {
            mainImage.src = targetSrc;
            mainImage.style.opacity = '1';
            return;
        }
        var current = mainImage.getAttribute('src') || mainImage.src;
        var base = current.split('/').pop();
        var targetFile = targetSrc.split('/').pop();
        if (base === targetFile || current.endsWith(targetFile)) {
            mainImage.style.opacity = '1';
            return;
        }
        function fadeInWhenReady() {
            requestAnimationFrame(function () {
                requestAnimationFrame(function () {
                    mainImage.style.opacity = '1';
                });
            });
        }
        function assignAndReveal() {
            var loader = new Image();
            loader.onload = function () {
                mainImage.src = targetSrc;
                fadeInWhenReady();
            };
            loader.onerror = function () {
                mainImage.src = targetSrc;
                fadeInWhenReady();
            };
            loader.src = targetSrc;
        }
        var fadeOutDone = false;
        function afterFadeOut(ev) {
            if (ev && ev.propertyName !== 'opacity') return;
            if (fadeOutDone) return;
            fadeOutDone = true;
            mainImage.removeEventListener('transitionend', afterFadeOut);
            assignAndReveal();
        }
        mainImage.addEventListener('transitionend', afterFadeOut);
        mainImage.style.opacity = '0';
        window.setTimeout(afterFadeOut, THEME_IMAGE_FADE_MS + 50);
    }

    window.CLIB_afterNavigation = function () {
        ensureGreenToggle();
        applyTheme(readTheme(), false);
        if (typeof window.CLIB_setupTopNavAutoHide === 'function') {
            window.CLIB_setupTopNavAutoHide();
        }
    };

    if (!window.__CLIB_THEME_DELEGATION) {
        window.__CLIB_THEME_DELEGATION = true;
        document.addEventListener('change', function (e) {
            var t = e.target;
            if (!t || t.id !== 'theme-toggle') return;
            var current = readTheme();
            var green = current === 'green-dark' || current === 'green-light';
            var theme = (t.checked ? 'dark' : 'light');
            if (green) theme = 'green-' + theme;
            writeTheme(theme);
            applyTheme(theme, true);
        });
        document.addEventListener('change', function (e) {
            var t = e.target;
            if (!t || t.id !== 'green-theme-toggle') return;
            var current = readTheme();
            var dark = current === 'dark' || current === 'green-dark';
            var theme = t.checked ? (dark ? 'green-dark' : 'green-light') : (dark ? 'dark' : 'light');
            writeTheme(theme);
            applyTheme(theme, true);
        });
    }
    if (!window.__CLIB_THEME_STORAGE) {
        window.__CLIB_THEME_STORAGE = true;
        window.addEventListener('storage', function (e) {
            if (e.key === STORAGE_KEY && (e.newValue === 'dark' || e.newValue === 'light' || e.newValue === 'green-dark' || e.newValue === 'green-light')) {
                applyTheme(e.newValue, true);
            }
        });
    }

    function ensureGreenToggle() {
        if (document.getElementById('green-theme-toggle')) return;
        var themeToggle = document.getElementById('theme-toggle');
        if (!themeToggle) return;
        var container = themeToggle.closest('.theme-toggle-container');
        if (!container) return;
        var controls = container.parentNode;
        if (!controls.classList.contains('theme-controls')) {
            var wrap = document.createElement('div');
            wrap.className = 'theme-controls';
            controls.insertBefore(wrap, container);
            wrap.appendChild(container);
            controls = wrap;
        }
        controls.insertAdjacentHTML('beforeend', '<input class="green-toggle-checkbox" id="green-theme-toggle" type="checkbox" aria-label="Green color theme"/><label class="green-toggle-label" for="green-theme-toggle" title="Toggle green theme">GREEN</label>');
    }
    ensureGreenToggle();

    applyTheme(readTheme(), false);
})();
