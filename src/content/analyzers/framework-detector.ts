import { FrameworkAnalysis, Library } from '../../types';
import Logger from '../../utils/logger';

/**
 * Detects JavaScript frameworks and libraries
 */
class FrameworkDetector {
    /**
     * Perform framework detection
     */
    static detect(): FrameworkAnalysis {
        Logger.time('Framework Detection');

        const detected: string[] = [];
        const libraries: Library[] = [];
        let primary: string | undefined;
        let version: string | undefined;
        let buildTool: string | undefined;

        // Check for React
        if (this.detectReact()) {
            detected.push('React');
            primary = 'React';
            version = this.getReactVersion();
            libraries.push({ name: 'React', version, purpose: 'UI Framework' });
        }

        // Check for Vue
        if (this.detectVue()) {
            detected.push('Vue.js');
            if (!primary) primary = 'Vue.js';
            version = this.getVueVersion();
            libraries.push({ name: 'Vue.js', version, purpose: 'UI Framework' });
        }

        // Check for Angular
        if (this.detectAngular()) {
            detected.push('Angular');
            if (!primary) primary = 'Angular';
            version = this.getAngularVersion();
            libraries.push({ name: 'Angular', version, purpose: 'UI Framework' });
        }


        // Check for Svelte
        if (this.detectSvelte()) {
            detected.push('Svelte');
            if (!primary) primary = 'Svelte';
            libraries.push({ name: 'Svelte', purpose: 'UI Framework' });
        }

        // Check for ASP.NET
        if (this.detectASPNET()) {
            detected.push('ASP.NET');
            if (!primary) primary = 'ASP.NET';
            libraries.push({ name: 'ASP.NET', purpose: 'Server Framework' });
        }

        // Check for Ember.js
        if (this.detectEmber()) {
            detected.push('Ember.js');
            if (!primary) primary = 'Ember.js';
            libraries.push({ name: 'Ember.js', purpose: 'UI Framework' });
        }

        // Check for Backbone.js
        if (this.detectBackbone()) {
            detected.push('Backbone.js');
            if (!primary) primary = 'Backbone.js';
            libraries.push({ name: 'Backbone.js', purpose: 'UI Framework' });
        }

        // Check for Preact
        if (this.detectPreact()) {
            detected.push('Preact');
            if (!primary) primary = 'Preact';
            libraries.push({ name: 'Preact', purpose: 'UI Framework' });
        }

        // Check for Alpine.js
        if (this.detectAlpine()) {
            detected.push('Alpine.js');
            if (!primary) primary = 'Alpine.js';
            libraries.push({ name: 'Alpine.js', purpose: 'UI Framework' });
        }

        // Check for Lit
        if (this.detectLit()) {
            detected.push('Lit');
            if (!primary) primary = 'Lit';
            libraries.push({ name: 'Lit', purpose: 'Web Components' });
        }

        // Check for Solid.js
        if (this.detectSolid()) {
            detected.push('Solid.js');
            if (!primary) primary = 'Solid.js';
            libraries.push({ name: 'Solid.js', purpose: 'UI Framework' });
        }

        // Check for WordPress
        if (this.detectWordPress()) {
            detected.push('WordPress');
            if (!primary) primary = 'WordPress';
            libraries.push({ name: 'WordPress', purpose: 'CMS' });
        }

        // Check for Drupal
        if (this.detectDrupal()) {
            detected.push('Drupal');
            if (!primary) primary = 'Drupal';
            libraries.push({ name: 'Drupal', purpose: 'CMS' });
        }

        // Check for Joomla
        if (this.detectJoomla()) {
            detected.push('Joomla');
            if (!primary) primary = 'Joomla';
            libraries.push({ name: 'Joomla', purpose: 'CMS' });
        }

        // Check for Shopify
        if (this.detectShopify()) {
            detected.push('Shopify');
            if (!primary) primary = 'Shopify';
            libraries.push({ name: 'Shopify', purpose: 'E-commerce Platform' });
        }

        // Check for Wix
        if (this.detectWix()) {
            detected.push('Wix');
            if (!primary) primary = 'Wix';
            libraries.push({ name: 'Wix', purpose: 'Website Builder' });
        }

        // Check for Gatsby
        if (this.detectGatsby()) {
            detected.push('Gatsby');
            buildTool = 'Gatsby';
            libraries.push({ name: 'Gatsby', purpose: 'Static Site Generator' });
        }

        // Check for Hugo
        if (this.detectHugo()) {
            detected.push('Hugo');
            if (!primary) primary = 'Hugo';
            libraries.push({ name: 'Hugo', purpose: 'Static Site Generator' });
        }

        // Check for Jekyll
        if (this.detectJekyll()) {
            detected.push('Jekyll');
            if (!primary) primary = 'Jekyll';
            libraries.push({ name: 'Jekyll', purpose: 'Static Site Generator' });
        }

        // Check for Next.js
        if (this.detectNextJS()) {
            detected.push('Next.js');
            buildTool = 'Next.js';
            libraries.push({ name: 'Next.js', purpose: 'React Framework' });
        }

        // Check for Nuxt
        if (this.detectNuxt()) {
            detected.push('Nuxt');
            buildTool = 'Nuxt';
            libraries.push({ name: 'Nuxt', purpose: 'Vue Framework' });
        }

        // Check for jQuery
        if (this.detectJQuery()) {
            detected.push('jQuery');
            libraries.push({ name: 'jQuery', version: this.getJQueryVersion(), purpose: 'DOM Manipulation' });
        }

        // Check for other popular libraries
        libraries.push(...this.detectOtherLibraries());

        // Detect build tools
        buildTool = buildTool || this.detectBuildTool();

        Logger.timeEnd('Framework Detection');

        return {
            detected,
            primary,
            version,
            libraries,
            buildTool
        };
    }

    /**
     * Detect React
     */
    private static detectReact(): boolean {
        const win = window as any;

        // Check for React in window
        if (win.React || win.react) {
            return true;
        }

        // Check for React DevTools
        if (win.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
            return true;
        }

        // Check for React root
        const reactRoot = document.querySelector('[data-reactroot], #root[data-reactroot]');
        if (reactRoot) {
            return true;
        }

        // Check for React fiber
        const body = document.body as any;
        for (const key of Object.keys(body)) {
            if (key.startsWith('__react') || key.startsWith('_react')) {
                return true;
            }
        }

        // Check for server-rendered React (common patterns)
        const reactPartial = document.querySelector('react-partial, react-app, [data-react-helmet]');
        if (reactPartial) {
            return true;
        }

        // Check for React-specific custom elements
        const customElements = document.querySelectorAll('[class*="react-"], [id*="react-"]');
        if (customElements.length > 3) {
            return true;
        }

        // Check for React portals
        const reactPortal = document.querySelector('[data-react-portal]');
        if (reactPortal) {
            return true;
        }

        return false;
    }

    /**
     * Get React version
     */
    private static getReactVersion(): string | undefined {
        const win = window as any;
        return win.React?.version || undefined;
    }

    /**
     * Detect Vue
     */
    private static detectVue(): boolean {
        const win = window as any;

        // Check for Vue in window
        if (win.Vue || win.vue) {
            return true;
        }

        // Check for Vue DevTools
        if (win.__VUE_DEVTOOLS_GLOBAL_HOOK__) {
            return true;
        }

        // Check for Vue app
        const vueApp = document.querySelector('[data-v-app], #app[data-v-app]');
        if (vueApp) {
            return true;
        }

        // Check for Vue instance
        const body = document.body as any;
        if (body.__vue__ || body.__vue_app__) {
            return true;
        }

        return false;
    }

    /**
     * Get Vue version
     */
    private static getVueVersion(): string | undefined {
        const win = window as any;
        return win.Vue?.version || undefined;
    }

    /**
     * Detect Angular
     */
    private static detectAngular(): boolean {
        const win = window as any;

        // Check for Angular in window
        if (win.ng || win.angular) {
            return true;
        }

        // Check for Angular version attribute
        const ngVersion = document.querySelector('[ng-version]');
        if (ngVersion) {
            return true;
        }

        // Check for Angular app root
        const ngApp = document.querySelector('app-root, [ng-app]');
        if (ngApp) {
            return true;
        }

        return false;
    }

    /**
     * Get Angular version
     */
    private static getAngularVersion(): string | undefined {
        const ngVersion = document.querySelector('[ng-version]');
        return ngVersion?.getAttribute('ng-version') || undefined;
    }

    /**
     * Detect Svelte
     */
    private static detectSvelte(): boolean {
        // Check for Svelte class markers
        const svelteElements = document.querySelectorAll('[class*="svelte-"]');
        return svelteElements.length > 0;
    }

    /**
     * Detect ASP.NET
     */
    private static detectASPNET(): boolean {
        const win = window as any;

        // Check for ViewState (classic ASP.NET WebForms)
        const viewState = document.querySelector('#__VIEWSTATE, input[name="__VIEWSTATE"]');
        if (viewState) {
            return true;
        }

        // Check for ASP.NET AJAX
        if (win.Sys && win.Sys.WebForms) {
            return true;
        }

        // Check for __doPostBack function
        if (typeof win.__doPostBack === 'function') {
            return true;
        }

        // Check for WebResource.axd or ScriptResource.axd
        const aspNetResources = document.querySelector(
            'script[src*="WebResource.axd"], script[src*="ScriptResource.axd"], link[href*="WebResource.axd"]'
        );
        if (aspNetResources) {
            return true;
        }

        // Check for ASP.NET form
        const aspNetForm = document.querySelector('form[action*=".aspx"]');
        if (aspNetForm) {
            return true;
        }

        // Check for .aspx in URL
        if (window.location.pathname.toLowerCase().includes('.aspx')) {
            return true;
        }

        return false;
    }

    /**
     * Detect Next.js
     */
    private static detectNextJS(): boolean {
        const win = window as any;

        // Check for Next.js markers
        if (win.__NEXT_DATA__ || win.next) {
            return true;
        }

        // Check for Next.js script
        const nextScript = document.querySelector('script[src*="_next"]');
        return !!nextScript;
    }

    /**
     * Detect Nuxt
     */
    private static detectNuxt(): boolean {
        const win = window as any;

        // Check for Nuxt markers
        if (win.__NUXT__ || win.$nuxt) {
            return true;
        }

        // Check for Nuxt app
        const nuxtApp = document.querySelector('#__nuxt, #__layout');
        return !!nuxtApp;
    }

    /**
     * Detect jQuery
     */
    private static detectJQuery(): boolean {
        const win = window as any;
        return !!(win.jQuery || win.$);
    }

    /**
     * Get jQuery version
     */
    private static getJQueryVersion(): string | undefined {
        const win = window as any;
        return win.jQuery?.fn?.jquery || undefined;
    }

    /**
     * Detect other popular libraries
     */
    private static detectOtherLibraries(): Library[] {
        const libraries: Library[] = [];
        const win = window as any;

        // Redux
        if (win.__REDUX_DEVTOOLS_EXTENSION__ || this.hasReduxStore()) {
            libraries.push({ name: 'Redux', purpose: 'State Management' });
        }

        // MobX
        if (win.mobx || win.__mobxInstanceCount) {
            libraries.push({ name: 'MobX', purpose: 'State Management' });
        }

        // jQuery
        const jQueryVersion = this.getjQueryVersion();
        if (jQueryVersion) {
            libraries.push({ name: 'jQuery', version: jQueryVersion, purpose: 'DOM Manipulation' });
        }

        // Lodash
        if (win._ && win._.VERSION) {
            libraries.push({ name: 'Lodash', version: win._.VERSION, purpose: 'Utility Library' });
        }

        // Axios
        if (win.axios) {
            libraries.push({ name: 'Axios', purpose: 'HTTP Client' });
        }

        // Moment.js
        if (win.moment) {
            libraries.push({ name: 'Moment.js', version: win.moment.version, purpose: 'Date Library' });
        }

        // D3.js
        if (win.d3) {
            libraries.push({ name: 'D3.js', version: win.d3.version, purpose: 'Data Visualization' });
        }

        // Three.js
        if (win.THREE) {
            libraries.push({ name: 'Three.js', version: win.THREE.REVISION, purpose: '3D Graphics' });
        }

        // Chart.js
        if (win.Chart) {
            libraries.push({ name: 'Chart.js', version: win.Chart.version, purpose: 'Charting Library' });
        }

        // Bootstrap - only if Bootstrap JS is actually loaded
        if (win.bootstrap && (win.bootstrap.Modal || win.bootstrap.Tooltip)) {
            const bsVersion = win.bootstrap.VERSION || 'N/A';
            libraries.push({ name: 'Bootstrap', version: bsVersion, purpose: 'CSS Framework' });
        }

        // Tailwind CSS
        if (this.detectTailwind()) {
            libraries.push({ name: 'Tailwind CSS', purpose: 'CSS Framework' });
        }

        // Material-UI / MUI
        if (document.querySelector('[class*="MuiBox"], [class*="MuiButton"], [class*="Mui"]')) {
            libraries.push({ name: 'Material-UI', purpose: 'React Component Library' });
        }

        // Ant Design
        if (document.querySelector('[class*="ant-"], [class^="ant-"]')) {
            libraries.push({ name: 'Ant Design', purpose: 'React Component Library' });
        }

        // Chakra UI
        if (document.querySelector('[class*="chakra-"], [data-theme*="chakra"]')) {
            libraries.push({ name: 'Chakra UI', purpose: 'React Component Library' });
        }

        // Bulma
        if (document.querySelector('[class*="bulma"], .button.is-primary, .column')) {
            libraries.push({ name: 'Bulma', purpose: 'CSS Framework' });
        }

        // Foundation
        if (document.querySelector('[class*="foundation"], .grid-container, .cell')) {
            libraries.push({ name: 'Foundation', purpose: 'CSS Framework' });
        }

        // Semantic UI
        if (document.querySelector('[class*="ui "], .ui.button, .ui.container')) {
            libraries.push({ name: 'Semantic UI', purpose: 'CSS Framework' });
        }

        // Django (server-side detection)
        if (document.querySelector('[name="csrfmiddlewaretoken"]') || win.django) {
            libraries.push({ name: 'Django', purpose: 'Python Web Framework' });
        }

        // Laravel
        if (document.querySelector('meta[name="csrf-token"]') && document.querySelector('script[src*="laravel"]')) {
            libraries.push({ name: 'Laravel', purpose: 'PHP Framework' });
        }

        // Express.js indicators
        if (document.cookie.includes('connect.sid') || document.cookie.includes('express:sess')) {
            libraries.push({ name: 'Express.js', purpose: 'Node.js Framework' });
        }

        // Ruby on Rails
        if (document.querySelector('meta[name="csrf-token"]') && document.querySelector('script[src*="rails"]')) {
            libraries.push({ name: 'Ruby on Rails', purpose: 'Ruby Framework' });
        }

        // Three.js
        if (win.THREE) {
            libraries.push({ name: 'Three.js', purpose: '3D Graphics Library' });
        }

        // D3.js
        if (win.d3) {
            libraries.push({ name: 'D3.js', purpose: 'Data Visualization' });
        }

        // Chart.js
        if (win.Chart) {
            libraries.push({ name: 'Chart.js', purpose: 'Charting Library' });
        }

        // Moment.js
        if (win.moment) {
            libraries.push({ name: 'Moment.js', purpose: 'Date/Time Library' });
        }

        // Day.js
        if (win.dayjs) {
            libraries.push({ name: 'Day.js', purpose: 'Date/Time Library' });
        }

        // Socket.io
        if (win.io) {
            libraries.push({ name: 'Socket.io', purpose: 'Real-time Communication' });
        }

        // GSAP
        if (win.gsap) {
            libraries.push({ name: 'GSAP', purpose: 'Animation Library' });
        }

        // Bootstrap
        if (win.bootstrap || document.querySelector('[class*="bootstrap"], .btn-primary, .container-fluid')) {
            libraries.push({ name: 'Bootstrap', purpose: 'CSS Framework' });
        }

        // DataTables
        if (win.DataTable || document.querySelector('.dataTable, table[id*="DataTables"]')) {
            libraries.push({ name: 'DataTables', purpose: 'Table Plugin' });
        }

        // Swiper (slider)
        if (win.Swiper || document.querySelector('.swiper-container, .swiper')) {
            libraries.push({ name: 'Swiper', purpose: 'Slider Library' });
        }

        // Masonry (layout)
        if (win.Masonry || document.querySelector('[data-masonry]')) {
            libraries.push({ name: 'Masonry', purpose: 'Layout Library' });
        }

        // Isotope (filtering)
        if (win.Isotope || document.querySelector('[data-isotope]')) {
            libraries.push({ name: 'Isotope', purpose: 'Filtering Library' });
        }

        // core-js (polyfills)
        if (win.core) {
            libraries.push({ name: 'core-js', purpose: 'Polyfills' });
        }

        // AOS (Animate On Scroll)
        if (win.AOS || document.querySelector('[data-aos]')) {
            libraries.push({ name: 'AOS', purpose: 'Scroll Animations' });
        }

        // Bootstrap Icons
        if (document.querySelector('[class*="bi-"], link[href*="bootstrap-icons"]')) {
            libraries.push({ name: 'Bootstrap Icons', purpose: 'Icon Library' });
        }

        // Slick Carousel
        if (win.slick || document.querySelector('.slick-slider')) {
            libraries.push({ name: 'Slick Carousel', purpose: 'Carousel Library' });
        }

        // OwlCarousel
        if (win.owlCarousel || document.querySelector('.owl-carousel')) {
            libraries.push({ name: 'Owl Carousel', purpose: 'Carousel Library' });
        }

        // Flickity
        if (win.Flickity || document.querySelector('.flickity-enabled')) {
            libraries.push({ name: 'Flickity', purpose: 'Carousel Library' });
        }

        // Glide.js
        if (win.Glide || document.querySelector('.glide')) {
            libraries.push({ name: 'Glide.js', purpose: 'Carousel Library' });
        }

        // Splide
        if (win.Splide || document.querySelector('.splide')) {
            libraries.push({ name: 'Splide', purpose: 'Carousel Library' });
        }

        // Swup (page transitions)
        if (win.Swup) {
            libraries.push({ name: 'Swup', purpose: 'Page Transitions' });
        }

        // Barba.js (page transitions)
        if (win.barba) {
            libraries.push({ name: 'Barba.js', purpose: 'Page Transitions' });
        }

        // Particles.js
        if (win.particlesJS || document.querySelector('#particles-js')) {
            libraries.push({ name: 'Particles.js', purpose: 'Particle Effects' });
        }

        // Typed.js
        if (win.Typed || document.querySelector('[data-typed]')) {
            libraries.push({ name: 'Typed.js', purpose: 'Typing Animation' });
        }

        // CountUp.js
        if (win.CountUp) {
            libraries.push({ name: 'CountUp.js', purpose: 'Number Animation' });
        }

        // Animate.css
        if (document.querySelector('[class*="animate__"]')) {
            libraries.push({ name: 'Animate.css', purpose: 'CSS Animations' });
        }

        // WOW.js
        if (win.WOW) {
            libraries.push({ name: 'WOW.js', purpose: 'Scroll Animations' });
        }

        // ScrollReveal
        if (win.ScrollReveal) {
            libraries.push({ name: 'ScrollReveal', purpose: 'Scroll Animations' });
        }

        // Parallax.js
        if (win.Parallax) {
            libraries.push({ name: 'Parallax.js', purpose: 'Parallax Effects' });
        }

        // Rellax
        if (win.Rellax) {
            libraries.push({ name: 'Rellax', purpose: 'Parallax Library' });
        }

        // Lottie (animations)
        if (win.lottie || document.querySelector('[data-lottie]')) {
            libraries.push({ name: 'Lottie', purpose: 'Animation Library' });
        }

        // Anime.js
        if (win.anime) {
            libraries.push({ name: 'Anime.js', purpose: 'Animation Library' });
        }

        // Velocity.js
        if (win.Velocity) {
            libraries.push({ name: 'Velocity.js', purpose: 'Animation Library' });
        }

        // Popper.js
        if (win.Popper) {
            libraries.push({ name: 'Popper.js', purpose: 'Tooltip Positioning' });
        }

        // Tippy.js
        if (win.tippy) {
            libraries.push({ name: 'Tippy.js', purpose: 'Tooltip Library' });
        }

        // SweetAlert
        if (win.Swal || win.swal) {
            libraries.push({ name: 'SweetAlert', purpose: 'Alert Library' });
        }

        // Toastr
        if (win.toastr) {
            libraries.push({ name: 'Toastr', purpose: 'Notification Library' });
        }

        // Noty
        if (win.Noty) {
            libraries.push({ name: 'Noty', purpose: 'Notification Library' });
        }

        // Select2
        if (win.Select2 || document.querySelector('.select2')) {
            libraries.push({ name: 'Select2', purpose: 'Select Enhancement' });
        }

        // Choices.js
        if (win.Choices || document.querySelector('.choices')) {
            libraries.push({ name: 'Choices.js', purpose: 'Select Enhancement' });
        }

        // Flatpickr
        if (win.flatpickr) {
            libraries.push({ name: 'Flatpickr', purpose: 'Date Picker' });
        }

        // Pikaday
        if (win.Pikaday) {
            libraries.push({ name: 'Pikaday', purpose: 'Date Picker' });
        }

        // FullCalendar
        if (win.FullCalendar || document.querySelector('.fc')) {
            libraries.push({ name: 'FullCalendar', purpose: 'Calendar Library' });
        }

        // Lightbox2
        if (win.lightbox) {
            libraries.push({ name: 'Lightbox2', purpose: 'Image Lightbox' });
        }

        // PhotoSwipe
        if (win.PhotoSwipe) {
            libraries.push({ name: 'PhotoSwipe', purpose: 'Image Gallery' });
        }

        // Fancybox
        if (win.Fancybox || win.fancybox) {
            libraries.push({ name: 'Fancybox', purpose: 'Image Lightbox' });
        }

        // GLightbox
        if (win.GLightbox) {
            libraries.push({ name: 'GLightbox', purpose: 'Image Lightbox' });
        }

        // Magnific Popup
        if (win.magnificPopup) {
            libraries.push({ name: 'Magnific Popup', purpose: 'Lightbox Library' });
        }

        // Packery
        if (win.Packery) {
            libraries.push({ name: 'Packery', purpose: 'Layout Library' });
        }

        // MixItUp
        if (win.mixitup) {
            libraries.push({ name: 'MixItUp', purpose: 'Filtering Library' });
        }

        // Shuffle.js
        if (win.Shuffle) {
            libraries.push({ name: 'Shuffle.js', purpose: 'Filtering Library' });
        }

        // Waypoints
        if (win.Waypoint) {
            libraries.push({ name: 'Waypoints', purpose: 'Scroll Detection' });
        }

        // LazyLoad
        if (win.LazyLoad) {
            libraries.push({ name: 'LazyLoad', purpose: 'Lazy Loading' });
        }

        // Lozad
        if (win.lozad) {
            libraries.push({ name: 'Lozad', purpose: 'Lazy Loading' });
        }

        // Vanilla LazyLoad
        if (win.LazyLoad) {
            libraries.push({ name: 'Vanilla LazyLoad', purpose: 'Lazy Loading' });
        }

        // Clipboard.js
        if (win.ClipboardJS || win.Clipboard) {
            libraries.push({ name: 'Clipboard.js', purpose: 'Copy to Clipboard' });
        }

        // Prism.js
        if (win.Prism || document.querySelector('code[class*="language-"]')) {
            libraries.push({ name: 'Prism.js', purpose: 'Syntax Highlighting' });
        }

        // Highlight.js
        if (win.hljs) {
            libraries.push({ name: 'Highlight.js', purpose: 'Syntax Highlighting' });
        }

        // CodeMirror
        if (win.CodeMirror) {
            libraries.push({ name: 'CodeMirror', purpose: 'Code Editor' });
        }

        // Ace Editor
        if (win.ace) {
            libraries.push({ name: 'Ace Editor', purpose: 'Code Editor' });
        }

        // Monaco Editor
        if (win.monaco) {
            libraries.push({ name: 'Monaco Editor', purpose: 'Code Editor' });
        }

        // === STATE MANAGEMENT ===

        // Pinia (Vue)
        if (win.Pinia || win.pinia) {
            libraries.push({ name: 'Pinia', purpose: 'Vue State Management' });
        }

        // XState
        if (win.XState) {
            libraries.push({ name: 'XState', purpose: 'State Machines' });
        }

        // Effector
        if (win.effector) {
            libraries.push({ name: 'Effector', purpose: 'State Management' });
        }

        // Valtio
        if (win.valtio) {
            libraries.push({ name: 'Valtio', purpose: 'Proxy State' });
        }

        // Nanostores
        if (win.nanostores) {
            libraries.push({ name: 'Nanostores', purpose: 'Tiny State' });
        }

        // === FORM LIBRARIES ===

        // Formik
        if (win.Formik) {
            libraries.push({ name: 'Formik', purpose: 'React Forms' });
        }

        // React Hook Form
        if (win.ReactHookForm) {
            libraries.push({ name: 'React Hook Form', purpose: 'React Forms' });
        }

        // Yup (validation)
        if (win.Yup || win.yup) {
            libraries.push({ name: 'Yup', purpose: 'Schema Validation' });
        }

        // Zod (validation)
        if (win.Zod || win.z) {
            libraries.push({ name: 'Zod', purpose: 'TypeScript Validation' });
        }

        // VeeValidate (Vue)
        if (win.VeeValidate) {
            libraries.push({ name: 'VeeValidate', purpose: 'Vue Validation' });
        }

        // === HTTP & API CLIENTS ===

        // SWR
        if (win.SWR || win.useSWR) {
            libraries.push({ name: 'SWR', purpose: 'Data Fetching' });
        }

        // React Query / TanStack Query
        if (win.ReactQuery || win.QueryClient) {
            libraries.push({ name: 'React Query', purpose: 'Data Fetching' });
        }

        // Apollo Client
        if (win.ApolloClient || win.__APOLLO_CLIENT__) {
            libraries.push({ name: 'Apollo Client', purpose: 'GraphQL Client' });
        }

        // URQL
        if (win.urql) {
            libraries.push({ name: 'URQL', purpose: 'GraphQL Client' });
        }

        // tRPC
        if (win.trpc) {
            libraries.push({ name: 'tRPC', purpose: 'TypeScript RPC' });
        }

        // === UI COMPONENT LIBRARIES ===

        // Radix UI
        if (document.querySelector('[data-radix-portal], [data-radix-popper]')) {
            libraries.push({ name: 'Radix UI', purpose: 'Headless Components' });
        }

        // Headless UI
        if (document.querySelector('[data-headlessui-state]')) {
            libraries.push({ name: 'Headless UI', purpose: 'Unstyled Components' });
        }

        // Mantine
        if (win.Mantine || document.querySelector('[data-mantine]')) {
            libraries.push({ name: 'Mantine', purpose: 'React Components' });
        }

        // NextUI
        if (document.querySelector('[data-nextui]')) {
            libraries.push({ name: 'NextUI', purpose: 'React Components' });
        }

        // DaisyUI
        if (document.querySelector('[data-theme*="daisy"]')) {
            libraries.push({ name: 'DaisyUI', purpose: 'Tailwind Components' });
        }

        // shadcn/ui
        if (document.querySelector('[data-shadcn]')) {
            libraries.push({ name: 'shadcn/ui', purpose: 'Component Collection' });
        }

        // PrimeReact
        if (win.PrimeReact || document.querySelector('.p-component')) {
            libraries.push({ name: 'PrimeReact', purpose: 'React Components' });
        }

        // Vuetify
        if (win.Vuetify || document.querySelector('[data-app]')) {
            libraries.push({ name: 'Vuetify', purpose: 'Vue Components' });
        }

        // Quasar
        if (win.Quasar || document.querySelector('.q-')) {
            libraries.push({ name: 'Quasar', purpose: 'Vue Framework' });
        }

        // Element Plus
        if (win.ElementPlus || document.querySelector('[class*="el-"]')) {
            libraries.push({ name: 'Element Plus', purpose: 'Vue Components' });
        }

        // Naive UI
        if (win.naive) {
            libraries.push({ name: 'Naive UI', purpose: 'Vue Components' });
        }

        // Arco Design
        if (document.querySelector('[class*="arco-"]')) {
            libraries.push({ name: 'Arco Design', purpose: 'React Components' });
        }

        // Carbon Design
        if (document.querySelector('[class*="bx--"]')) {
            libraries.push({ name: 'Carbon Design', purpose: 'IBM Design System' });
        }

        // Fluent UI
        if (win.FluentUI || document.querySelector('[class*="ms-"]')) {
            libraries.push({ name: 'Fluent UI', purpose: 'Microsoft Design' });
        }

        // Blueprint
        if (win.Blueprint || document.querySelector('[class*="bp3-"], [class*="bp4-"]')) {
            libraries.push({ name: 'Blueprint', purpose: 'React Components' });
        }

        // === UTILITY LIBRARIES ===

        // Underscore.js
        if (win._ && win._.VERSION && !win._.VERSION.includes('lodash')) {
            libraries.push({ name: 'Underscore.js', purpose: 'Utility Library' });
        }

        // Ramda
        if (win.R && win.R.curry) {
            libraries.push({ name: 'Ramda', purpose: 'Functional Utilities' });
        }

        // Immer
        if (win.immer || win.produce) {
            libraries.push({ name: 'Immer', purpose: 'Immutable State' });
        }

        // date-fns
        if (win.dateFns) {
            libraries.push({ name: 'date-fns', purpose: 'Date Utilities' });
        }

        // Luxon
        if (win.luxon || win.DateTime) {
            libraries.push({ name: 'Luxon', purpose: 'Date/Time Library' });
        }

        // UUID
        if (win.uuid) {
            libraries.push({ name: 'UUID', purpose: 'ID Generation' });
        }

        // Nanoid
        if (win.nanoid) {
            libraries.push({ name: 'Nanoid', purpose: 'ID Generation' });
        }

        // Validator.js
        if (win.validator) {
            libraries.push({ name: 'Validator.js', purpose: 'String Validation' });
        }

        // === INTERNATIONALIZATION ===

        // i18next
        if (win.i18next) {
            libraries.push({ name: 'i18next', purpose: 'Internationalization' });
        }

        // react-intl
        if (win.ReactIntl) {
            libraries.push({ name: 'react-intl', purpose: 'React i18n' });
        }

        // vue-i18n
        if (win.VueI18n) {
            libraries.push({ name: 'vue-i18n', purpose: 'Vue i18n' });
        }

        // === TESTING FRAMEWORKS ===

        // Jest
        if (win.jest) {
            libraries.push({ name: 'Jest', purpose: 'Testing Framework' });
        }

        // Mocha
        if (win.mocha) {
            libraries.push({ name: 'Mocha', purpose: 'Testing Framework' });
        }

        // Jasmine
        if (win.jasmine) {
            libraries.push({ name: 'Jasmine', purpose: 'Testing Framework' });
        }

        // Cypress
        if (win.Cypress || win.cy) {
            libraries.push({ name: 'Cypress', purpose: 'E2E Testing' });
        }

        // Playwright
        if (win.playwright) {
            libraries.push({ name: 'Playwright', purpose: 'E2E Testing' });
        }

        // Puppeteer
        if (win.puppeteer) {
            libraries.push({ name: 'Puppeteer', purpose: 'Browser Automation' });
        }

        // Vitest
        if (win.vitest) {
            libraries.push({ name: 'Vitest', purpose: 'Vite Testing' });
        }

        // Testing Library
        if (win.TestingLibrary) {
            libraries.push({ name: 'Testing Library', purpose: 'Testing Utilities' });
        }

        // === BUILD TOOLS ===

        // Webpack
        if (win.webpackJsonp || win.__webpack_require__) {
            libraries.push({ name: 'Webpack', purpose: 'Module Bundler' });
        }

        // Vite
        if (win.__vite__ || document.querySelector('script[type="module"][src*="@vite"]')) {
            libraries.push({ name: 'Vite', purpose: 'Build Tool' });
        }

        // Rollup
        if (win.rollup) {
            libraries.push({ name: 'Rollup', purpose: 'Module Bundler' });
        }

        // Parcel
        if (win.parcelRequire) {
            libraries.push({ name: 'Parcel', purpose: 'Bundler' });
        }

        // esbuild
        if (win.esbuild) {
            libraries.push({ name: 'esbuild', purpose: 'Fast Bundler' });
        }

        // Turbopack
        if (win.__turbopack__) {
            libraries.push({ name: 'Turbopack', purpose: 'Rust Bundler' });
        }

        // === META FRAMEWORKS ===

        // Remix
        if (win.__remixContext) {
            libraries.push({ name: 'Remix', purpose: 'React Framework' });
        }

        // SvelteKit
        if (win.__sveltekit__) {
            libraries.push({ name: 'SvelteKit', purpose: 'Svelte Framework' });
        }

        // Qwik
        if (win.qwik) {
            libraries.push({ name: 'Qwik', purpose: 'Resumable Framework' });
        }

        // Fresh (Deno)
        if (win.__FRSH_STATE) {
            libraries.push({ name: 'Fresh', purpose: 'Deno Framework' });
        }

        // === STORAGE & DATABASE ===

        // Firebase
        if (win.firebase) {
            libraries.push({ name: 'Firebase', purpose: 'Backend Platform' });
        }

        // Supabase
        if (win.supabase) {
            libraries.push({ name: 'Supabase', purpose: 'Backend Platform' });
        }

        // Prisma
        if (win.Prisma || win.PrismaClient) {
            libraries.push({ name: 'Prisma', purpose: 'ORM' });
        }

        // IndexedDB usage
        if (win.indexedDB && document.querySelector('[data-indexed-db]')) {
            libraries.push({ name: 'IndexedDB', purpose: 'Browser Database' });
        }

        // === SSR & STATIC SITE GENERATORS ===

        // Eleventy/11ty
        if (win.eleventy || document.querySelector('meta[name="generator"][content*="Eleventy"]')) {
            libraries.push({ name: 'Eleventy', purpose: 'Static Site Generator' });
        }

        // Docusaurus
        if (win.docusaurus || document.querySelector('[data-theme*="docusaurus"]')) {
            libraries.push({ name: 'Docusaurus', purpose: 'Documentation Site' });
        }

        // VuePress
        if (win.VuePress || document.querySelector('meta[name="generator"][content*="VuePress"]')) {
            libraries.push({ name: 'VuePress', purpose: 'Vue Documentation' });
        }

        // VitePress
        if (win.VitePress || document.querySelector('[data-vitepress]')) {
            libraries.push({ name: 'VitePress', purpose: 'Vite Documentation' });
        }

        // === MOBILE FRAMEWORKS ===

        // React Native Web
        if (win.ReactNative || document.querySelector('[data-react-native]')) {
            libraries.push({ name: 'React Native Web', purpose: 'Mobile Framework' });
        }

        // Ionic
        if (win.Ionic || document.querySelector('[class*="ion-"]')) {
            libraries.push({ name: 'Ionic', purpose: 'Mobile Framework' });
        }

        // Capacitor
        if (win.Capacitor) {
            libraries.push({ name: 'Capacitor', purpose: 'Native Runtime' });
        }

        // Cordova
        if (win.cordova) {
            libraries.push({ name: 'Cordova', purpose: 'Mobile Framework' });
        }

        // === DESKTOP FRAMEWORKS ===

        // Electron
        if (win.electron || win.require?.('electron')) {
            libraries.push({ name: 'Electron', purpose: 'Desktop Framework' });
        }

        // Tauri
        if (win.__TAURI__) {
            libraries.push({ name: 'Tauri', purpose: 'Desktop Framework' });
        }

        // === CSS PREPROCESSORS ===

        // Sass/SCSS
        if (document.querySelector('link[href*=".scss"], link[href*="sass"]')) {
            libraries.push({ name: 'Sass/SCSS', purpose: 'CSS Preprocessor' });
        }

        // Less
        if (win.less || document.querySelector('link[rel="stylesheet/less"]')) {
            libraries.push({ name: 'Less', purpose: 'CSS Preprocessor' });
        }

        // Stylus
        if (document.querySelector('link[href*=".styl"]')) {
            libraries.push({ name: 'Stylus', purpose: 'CSS Preprocessor' });
        }

        // PostCSS
        if (document.querySelector('meta[name="postcss"]')) {
            libraries.push({ name: 'PostCSS', purpose: 'CSS Processor' });
        }

        // === CSS-IN-JS ===

        // Styled Components
        if (win.styled || document.querySelector('[class*="sc-"]')) {
            libraries.push({ name: 'Styled Components', purpose: 'CSS-in-JS' });
        }

        // Emotion
        if (win.emotion || document.querySelector('[data-emotion]')) {
            libraries.push({ name: 'Emotion', purpose: 'CSS-in-JS' });
        }

        // CSS Modules
        if (document.querySelector('[class*="_"]') && document.querySelector('style[data-vite-dev-id]')) {
            libraries.push({ name: 'CSS Modules', purpose: 'Scoped CSS' });
        }

        // Linaria
        if (document.querySelector('[class*="linaria"]')) {
            libraries.push({ name: 'Linaria', purpose: 'Zero-runtime CSS-in-JS' });
        }

        // Vanilla Extract
        if (document.querySelector('[class*="vanilla-extract"]')) {
            libraries.push({ name: 'Vanilla Extract', purpose: 'TypeScript CSS' });
        }

        // === GRAPHQL TOOLS ===

        // Relay
        if (win.Relay || win.__RELAY_RUNTIME__) {
            libraries.push({ name: 'Relay', purpose: 'GraphQL Framework' });
        }

        // Hasura
        if (document.querySelector('script[src*="hasura"]')) {
            libraries.push({ name: 'Hasura', purpose: 'GraphQL Engine' });
        }

        // GraphQL Yoga
        if (win.GraphQLYoga) {
            libraries.push({ name: 'GraphQL Yoga', purpose: 'GraphQL Server' });
        }

        // === WEB COMPONENTS ===

        // Stencil
        if (win.Stencil || document.querySelector('[data-stencil]')) {
            libraries.push({ name: 'Stencil', purpose: 'Web Components' });
        }

        // Polymer
        if (win.Polymer) {
            libraries.push({ name: 'Polymer', purpose: 'Web Components' });
        }

        // === ACCESSIBILITY ===

        // axe-core
        if (win.axe) {
            libraries.push({ name: 'axe-core', purpose: 'Accessibility Testing' });
        }

        // React Aria
        if (win.ReactAria) {
            libraries.push({ name: 'React Aria', purpose: 'Accessible Components' });
        }

        // Reach UI
        if (win.ReachUI || document.querySelector('[data-reach-]')) {
            libraries.push({ name: 'Reach UI', purpose: 'Accessible Components' });
        }

        // === PERFORMANCE ===

        // Workbox (Service Workers)
        if (win.workbox || navigator.serviceWorker) {
            libraries.push({ name: 'Workbox', purpose: 'Service Worker' });
        }

        // Web Vitals
        if (win.webVitals) {
            libraries.push({ name: 'Web Vitals', purpose: 'Performance Metrics' });
        }

        // === DOCUMENTATION ===

        // Storybook
        if (win.Storybook || document.querySelector('[data-storybook]')) {
            libraries.push({ name: 'Storybook', purpose: 'Component Documentation' });
        }

        // Docz
        if (win.docz) {
            libraries.push({ name: 'Docz', purpose: 'Documentation' });
        }

        // Styleguidist
        if (win.Styleguidist) {
            libraries.push({ name: 'Styleguidist', purpose: 'Style Guide' });
        }

        // === MONITORING & ANALYTICS ===

        // Datadog RUM
        if (win.DD_RUM) {
            libraries.push({ name: 'Datadog RUM', purpose: 'Real User Monitoring' });
        }

        // Dynatrace
        if (win.dtrum) {
            libraries.push({ name: 'Dynatrace', purpose: 'Application Monitoring' });
        }

        // AppDynamics
        if (win.ADRUM) {
            libraries.push({ name: 'AppDynamics', purpose: 'Application Monitoring' });
        }

        // === A/B TESTING ===

        // Optimizely
        if (win.optimizely) {
            libraries.push({ name: 'Optimizely', purpose: 'A/B Testing' });
        }

        // VWO
        if (win.VWO || win._vwo_code) {
            libraries.push({ name: 'VWO', purpose: 'A/B Testing' });
        }

        // Google Optimize
        if (win.google_optimize) {
            libraries.push({ name: 'Google Optimize', purpose: 'A/B Testing' });
        }

        // === FEATURE FLAGS ===

        // LaunchDarkly
        if (win.LDClient) {
            libraries.push({ name: 'LaunchDarkly', purpose: 'Feature Flags' });
        }

        // Split.io
        if (win.SplitFactory) {
            libraries.push({ name: 'Split.io', purpose: 'Feature Flags' });
        }

        // Unleash
        if (win.unleash) {
            libraries.push({ name: 'Unleash', purpose: 'Feature Flags' });
        }

        // === AUTHENTICATION ===

        // Auth0
        if (win.auth0 || document.querySelector('script[src*="auth0"]')) {
            libraries.push({ name: 'Auth0', purpose: 'Authentication' });
        }

        // Okta
        if (win.OktaAuth) {
            libraries.push({ name: 'Okta', purpose: 'Authentication' });
        }

        // Clerk
        if (win.Clerk) {
            libraries.push({ name: 'Clerk', purpose: 'Authentication' });
        }

        // NextAuth
        if (win.NextAuth) {
            libraries.push({ name: 'NextAuth', purpose: 'Next.js Auth' });
        }

        // Supertokens
        if (win.supertokens) {
            libraries.push({ name: 'Supertokens', purpose: 'Authentication' });
        }

        // === MICRO-FRONTENDS ===

        // Module Federation
        if (win.__webpack_require__?.federation) {
            libraries.push({ name: 'Module Federation', purpose: 'Micro-Frontends' });
        }

        // Single-SPA
        if (win.singleSpa) {
            libraries.push({ name: 'Single-SPA', purpose: 'Micro-Frontends' });
        }

        // Qiankun
        if (win.qiankun) {
            libraries.push({ name: 'Qiankun', purpose: 'Micro-Frontends' });
        }

        return libraries;
    }

    /**
     * Check if Redux store exists
     */
    private static hasReduxStore(): boolean {
        const win = window as any;

        // Check for common Redux store patterns
        if (win.store || win.__store) {
            return true;
        }

        // Check for Redux in React DevTools
        if (win.__REACT_DEVTOOLS_GLOBAL_HOOK__?.renderers) {
            return true;
        }

        return false;
    }

    /**
     * Detect Tailwind CSS
     */
    private static detectTailwind(): boolean {
        // Check for Tailwind utility classes
        const tailwindClasses = ['flex', 'grid', 'hidden', 'block', 'text-center', 'bg-blue-500'];

        for (const className of tailwindClasses) {
            const elements = document.querySelectorAll(`[class*="${className}"]`);
            if (elements.length > 5) {
                return true;
            }
        }

        return false;
    }

    /**
     * Detect Ember.js
     */
    private static detectEmber(): boolean {
        const win = window as any;

        // Check for Ember global
        if (win.Ember || win.Em) {
            return true;
        }

        // Check for Ember application
        const emberApp = document.querySelector('[class*="ember-application"]');
        if (emberApp) {
            return true;
        }

        // Check for Ember view
        const emberView = document.querySelector('[class*="ember-view"]');
        if (emberView) {
            return true;
        }

        return false;
    }

    /**
     * Detect Backbone.js
     */
    private static detectBackbone(): boolean {
        const win = window as any;

        // Check for Backbone global
        if (win.Backbone) {
            return true;
        }

        return false;
    }

    /**
     * Detect Preact
     */
    private static detectPreact(): boolean {
        const win = window as any;

        // Check for Preact global
        if (win.preact) {
            return true;
        }

        // Check for __preactattr_ in DOM
        const preactElements = document.querySelectorAll('[__preactattr_]');
        if (preactElements.length > 0) {
            return true;
        }

        return false;
    }

    /**
     * Detect Alpine.js
     */
    private static detectAlpine(): boolean {
        const win = window as any;

        // Check for Alpine global
        if (win.Alpine) {
            return true;
        }

        // Check for x-data attribute (Alpine.js uses x- prefixed attributes)
        const alpineElements = document.querySelectorAll('[x-data], [x-init], [x-show], [x-on\\:click]');
        if (alpineElements.length > 0) {
            return true;
        }

        return false;
    }

    /**
     * Detect Lit
     */
    private static detectLit(): boolean {
        // Check for Lit components (custom elements with specific patterns)
        const customElements = document.querySelectorAll('*');
        for (const el of Array.from(customElements)) {
            if (el.tagName.includes('-') && el.shadowRoot) {
                // Lit components typically use shadow DOM
                return true;
            }
        }

        return false;
    }

    /**
     * Detect Solid.js
     */
    private static detectSolid(): boolean {
        const win = window as any;

        // Check for Solid global
        if (win.Solid || win._$HY) {
            return true;
        }

        // Check for Solid-specific data attributes
        const solidElements = document.querySelectorAll('[data-hk]');
        if (solidElements.length > 0) {
            return true;
        }

        return false;
    }

    /**
     * Detect WordPress
     */
    private static detectWordPress(): boolean {
        const win = window as any;

        // Check for WordPress global
        if (win.wp) {
            return true;
        }

        // Check for wp-content in scripts/links
        const wpResources = document.querySelector(
            'link[href*="wp-content"], script[src*="wp-content"], link[href*="wp-includes"], script[src*="wp-includes"]'
        );
        if (wpResources) {
            return true;
        }

        // Check for WordPress meta generator
        const wpMeta = document.querySelector('meta[name="generator"][content*="WordPress"]');
        if (wpMeta) {
            return true;
        }

        // Check for wp-json in links
        const wpJson = document.querySelector('link[href*="wp-json"]');
        if (wpJson) {
            return true;
        }

        return false;
    }

    /**
     * Detect Drupal
     */
    private static detectDrupal(): boolean {
        const win = window as any;

        // Check for Drupal global
        if (win.Drupal) {
            return true;
        }

        // Check for Drupal meta generator
        const drupalMeta = document.querySelector('meta[name="Generator"][content*="Drupal"]');
        if (drupalMeta) {
            return true;
        }

        // Check for Drupal-specific attributes
        const drupalElements = document.querySelectorAll('[data-drupal-selector]');
        if (drupalElements.length > 0) {
            return true;
        }

        // Check for sites/default/files pattern
        const drupalResources = document.querySelector('script[src*="sites/default/files"], link[href*="sites/default/files"]');
        if (drupalResources) {
            return true;
        }

        return false;
    }

    /**
     * Detect Joomla
     */
    private static detectJoomla(): boolean {
        const win = window as any;

        // Check for Joomla global
        if (win.Joomla) {
            return true;
        }

        // Check for Joomla meta generator
        const joomlaMeta = document.querySelector('meta[name="generator"][content*="Joomla"]');
        if (joomlaMeta) {
            return true;
        }

        // Check for /components/com_ pattern
        const joomlaResources = document.querySelector('script[src*="/components/com_"], link[href*="/components/com_"]');
        if (joomlaResources) {
            return true;
        }

        return false;
    }

    /**
     * Detect Shopify
     */
    private static detectShopify(): boolean {
        const win = window as any;

        // Check for Shopify global
        if (win.Shopify) {
            return true;
        }

        // Check for shopify.com in scripts
        const shopifyScript = document.querySelector('script[src*="shopify.com"], script[src*="shopifycdn.com"]');
        if (shopifyScript) {
            return true;
        }

        // Check for Shopify meta
        const shopifyMeta = document.querySelector('meta[name="shopify-checkout-api-token"]');
        if (shopifyMeta) {
            return true;
        }

        return false;
    }

    /**
     * Detect Wix
     */
    private static detectWix(): boolean {
        const win = window as any;

        // Check for Wix global
        if (win.wixBiSession) {
            return true;
        }

        // Check for wixstatic.com in resources
        const wixResources = document.querySelector('script[src*="wixstatic.com"], link[href*="wixstatic.com"], img[src*="wixstatic.com"]');
        if (wixResources) {
            return true;
        }

        // Check for Wix meta
        const wixMeta = document.querySelector('meta[name="generator"][content*="Wix"]');
        if (wixMeta) {
            return true;
        }

        return false;
    }

    /**
     * Detect Gatsby
     */
    private static detectGatsby(): boolean {
        const win = window as any;

        // Check for Gatsby global
        if (win.___gatsby) {
            return true;
        }

        // Check for gatsby-focus-wrapper
        const gatsbyWrapper = document.querySelector('#gatsby-focus-wrapper, #___gatsby');
        if (gatsbyWrapper) {
            return true;
        }

        // Check for Gatsby meta
        const gatsbyMeta = document.querySelector('meta[name="generator"][content*="Gatsby"]');
        if (gatsbyMeta) {
            return true;
        }

        return false;
    }

    /**
     * Detect Hugo
     */
    private static detectHugo(): boolean {
        // Check for Hugo meta generator
        const hugoMeta = document.querySelector('meta[name="generator"][content*="Hugo"]');
        if (hugoMeta) {
            return true;
        }

        return false;
    }

    /**
     * Detect Jekyll
     */
    private static detectJekyll(): boolean {
        // Check for Jekyll meta generator
        const jekyllMeta = document.querySelector('meta[name="generator"][content*="Jekyll"]');
        if (jekyllMeta) {
            return true;
        }

        // Check for Jekyll-specific patterns in URLs
        if (window.location.hostname.includes('github.io')) {
            // Many GitHub Pages sites use Jekyll
            const jekyllIndicators = document.querySelector('link[href*="/assets/"], script[src*="/assets/"]');
            if (jekyllIndicators) {
                return true;
            }
        }

        return false;
    }

    /**
     * Detect build tool
     */
    private static detectBuildTool(): string | undefined {
        // Check for Webpack
        const webpackScript = document.querySelector('script[src*="webpack"]');
        if (webpackScript) {
            return 'Webpack';
        }

        // Check for Vite
        const viteScript = document.querySelector('script[type="module"][src*="@vite"]');
        if (viteScript) {
            return 'Vite';
        }

        // Check for Parcel
        const parcelScript = document.querySelector('script[src*="parcel"]');
        if (parcelScript) {
            return 'Parcel';
        }

        return undefined;
    }
    /**
     * Get jQuery version
     */
    private static getjQueryVersion(): string | undefined {
        const win = window as any;
        if (win.jQuery || win.$) {
            return win.jQuery?.fn?.jquery || win.$?.fn?.jquery;
        }
        return undefined;
    }
}

export default FrameworkDetector;
