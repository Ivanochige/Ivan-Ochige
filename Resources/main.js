// ============================================
// Contact form → Google Sheets
// ============================================
const scriptURL = 'https://script.google.com/macros/s/AKfycbzUz8AM5hmdjOfcNYxKTiutNs6KcSHzPS2I5q8nYIPBMNND5Sxr-pHvG-BXJRRn-5B9/exec'

const form = document.getElementById('contactForm')
const submitBtn = document.getElementById('submitBtn')
const formMessage = document.getElementById('formMessage')
let messageTimer

function showFormMessage(type, html) {
    clearTimeout(messageTimer)
    formMessage.hidden = false
    formMessage.className = `form-message ${type}`
    formMessage.innerHTML = html
    messageTimer = setTimeout(() => {
        formMessage.hidden = true
    }, 6000)
}

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char])
}

function errorDetail(data, text) {
    if (data && data.error) return String(data.error)
    const plain = String(text || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
    return plain.slice(0, 200) || 'No details were returned by the server.'
}

const successToast = document.getElementById('successToast')
const toastClose = successToast?.querySelector('.toast-close')
let toastTimer
let toastHideTimer

function showSuccessToast() {
    if (!successToast) return
    clearTimeout(toastTimer)
    clearTimeout(toastHideTimer)
    successToast.hidden = false
    successToast.classList.add('is-visible')
    toastTimer = setTimeout(hideSuccessToast, 5000)
}

function hideSuccessToast() {
    if (!successToast || successToast.hidden) return
    successToast.classList.remove('is-visible')
    clearTimeout(toastHideTimer)
    toastHideTimer = setTimeout(() => {
        successToast.hidden = true
    }, 300)
}

if (toastClose) toastClose.addEventListener('click', hideSuccessToast)

if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault()

        submitBtn.disabled = true
        submitBtn.innerHTML = '<span>Sending...</span><i class="ph ph-spinner ph-spin"></i>'
        formMessage.hidden = true
        hideSuccessToast()

        fetch(scriptURL, {
            method: 'POST',
            body: new FormData(form)
        })
            .then(response => response.text().then(text => ({ response, text })))
            .then(({ response, text }) => {
                submitBtn.disabled = false
                submitBtn.innerHTML = '<span>Send Message</span><i class="ph ph-paper-plane-right"></i>'

                let data = null
                try {
                    data = JSON.parse(text)
                } catch (parseError) {
                    console.warn('Contact form returned a non-JSON response:', text)
                }

                console.log('Contact form response:', { status: response.status, ok: response.ok, data, text })

                if (response.ok && data && data.result === 'success') {
                    showSuccessToast()
                    form.reset()
                    return
                }

                const detail = errorDetail(data, text)
                console.error('Contact form submission failed:', detail)
                showFormMessage('error', '<i class="ph ph-warning-circle"></i> <strong>Message not sent.</strong> ' + escapeHtml(detail))
            })
            .catch(error => {
                console.error('Contact form network error:', error)
                showFormMessage('error', '<i class="ph ph-warning-circle"></i> <strong>Something went wrong.</strong> Please try again or email me directly at ivanochige@gmail.com')
                submitBtn.disabled = false
                submitBtn.innerHTML = '<span>Send Message</span><i class="ph ph-paper-plane-right"></i>'
            })
    })
}

// ============================================
// Theme toggle (dark by default)
// ============================================
const storage = {
    get(key) {
        try { return localStorage.getItem(key) } catch { return null }
    },
    set(key, value) {
        try { localStorage.setItem(key, value) } catch { /* storage unavailable */ }
    }
}

const themeToggle = document.getElementById('theme-toggle')
const body = document.body
const themeIcon = themeToggle.querySelector('i')

if (storage.get('theme') === 'light') {
    body.dataset.theme = 'light'
    themeIcon.classList.replace('ph-moon', 'ph-sun')
}

themeToggle.addEventListener('click', () => {
    if (body.dataset.theme === 'light') {
        delete body.dataset.theme
        themeIcon.classList.replace('ph-sun', 'ph-moon')
        storage.set('theme', 'dark')
    } else {
        body.dataset.theme = 'light'
        themeIcon.classList.replace('ph-moon', 'ph-sun')
        storage.set('theme', 'light')
    }
})

// ============================================
// Mobile navigation
// ============================================
const hamburger = document.querySelector('.hamburger')
const navLinks = document.querySelector('.nav-links')

hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('active')
    const icon = hamburger.querySelector('i')
    icon.classList.replace(isOpen ? 'ph-list' : 'ph-x', isOpen ? 'ph-x' : 'ph-list')
})

document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active')
        hamburger.querySelector('i').classList.replace('ph-x', 'ph-list')
    })
})

// ============================================
// Back-to-top button
// ============================================
const backToTop = document.getElementById('backToTop')

function updateScrollUI() {
    backToTop.classList.toggle('visible', window.scrollY > 400)
}

// ============================================
// Reveal on scroll
// ============================================
const revealItems = document.querySelectorAll('[data-reveal]')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function revealOnScroll() {
    const trigger = window.innerHeight * 0.88
    revealItems.forEach(item => {
        if (item.classList.contains('is-visible')) return
        if (item.getBoundingClientRect().top < trigger) item.classList.add('is-visible')
    })
}

if (reduceMotion) revealItems.forEach(item => item.classList.add('is-visible'))

// ============================================
// Animated stat counters
// ============================================
const statCounters = document.querySelectorAll('.stat-number[data-count]')
let statsAnimated = false

function animateStats() {
    if (statsAnimated || !statCounters.length) return
    if (statCounters[0].getBoundingClientRect().top > window.innerHeight + 80) return
    statsAnimated = true

    statCounters.forEach(el => {
        const target = Number(el.dataset.count)
        const suffix = el.dataset.suffix || ''
        el.dataset.counted = 'true'

        if (reduceMotion) {
            el.textContent = `${target}${suffix}`
            return
        }

        const duration = 1100
        const start = performance.now()

        function step(now) {
            const progress = Math.min((now - start) / duration, 1)
            const eased = 1 - Math.pow(1 - progress, 3)
            el.textContent = `${Math.round(target * eased)}${suffix}`
            if (progress < 1) requestAnimationFrame(step)
        }

        requestAnimationFrame(step)
    })
}

// ============================================
// Animated skill circles
// ============================================
const circles = document.querySelectorAll('.technical-circle')

function animateCircles() {
    const trigger = window.innerHeight * 0.85
    circles.forEach(circle => {
        if (circle.dataset.animated) return
        if (circle.getBoundingClientRect().top > trigger) return

        const percent = Number(circle.getAttribute('data-percent'))
        const color = circle.getAttribute('data-color')
        const progressCircle = circle.querySelector('.technical-progress')
        const radius = 70
        const circumference = 2 * Math.PI * radius
        const offset = circumference - (percent / 100) * circumference

        progressCircle.style.stroke = color
        progressCircle.style.strokeDasharray = circumference
        progressCircle.style.strokeDashoffset = offset
        circle.dataset.animated = 'true'
    })
}

// ============================================
// Single scroll loop for all scroll effects
// ============================================
let ticking = false

function updateOnScroll() {
    updateScrollUI()
    revealOnScroll()
    animateStats()
    animateCircles()
}

window.addEventListener('scroll', () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(() => {
        updateOnScroll()
        ticking = false
    })
}, { passive: true })

window.addEventListener('resize', updateOnScroll)
updateOnScroll()

// ============================================
// Completed projects slider
// ============================================
const slider = document.getElementById('projectSlider')

if (slider) {
    const slides = [...slider.querySelectorAll('.project-slide')]
    const dotsContainer = document.getElementById('sliderDots')
    const status = document.getElementById('sliderStatus')
    const interval = Number(slider.dataset.interval) || 5500
    let current = 0
    let timer

    slides.forEach((slide, i) => {
        // When an image path is added to data-image, show it and hide the placeholder.
        const media = slide.querySelector('.slide-media')
        const imagePath = media.dataset.image.trim()
        if (imagePath) {
            const img = document.createElement('img')
            img.src = imagePath
            img.alt = slide.querySelector('h3')?.textContent || 'Completed project'
            media.prepend(img)
            media.classList.add('has-image')
        }

        const dot = document.createElement('button')
        dot.type = 'button'
        dot.className = 'slider-dot'
        dot.setAttribute('aria-label', `Show project ${i + 1}: ${slide.querySelector('h3')?.textContent || ''}`)
        dot.addEventListener('click', () => goTo(i, true))
        dotsContainer.append(dot)
    })

    const dots = [...dotsContainer.querySelectorAll('.slider-dot')]

    function goTo(index, manual = false) {
        current = (index + slides.length) % slides.length

        slides.forEach((slide, i) => {
            const active = i === current
            slide.classList.toggle('is-active', active)
            slide.setAttribute('aria-hidden', String(!active))
            dots[i].classList.toggle('active', active)
            dots[i].setAttribute('aria-current', active ? 'true' : 'false')
        })

        if (status) {
            status.textContent = `Project ${current + 1} of ${slides.length}: ${slides[current].querySelector('h3')?.textContent || ''}`
        }

        if (manual) restart()
    }

    function stop() {
        clearInterval(timer)
    }

    function start() {
        if (slides.length < 2 || reduceMotion) return
        stop()
        timer = setInterval(() => goTo(current + 1), interval)
    }

    function restart() {
        stop()
        start()
    }

    slider.querySelector('.slider-prev').addEventListener('click', () => goTo(current - 1, true))
    slider.querySelector('.slider-next').addEventListener('click', () => goTo(current + 1, true))

    slider.addEventListener('mouseenter', stop)
    slider.addEventListener('mouseleave', start)
    slider.addEventListener('focusin', stop)
    slider.addEventListener('focusout', event => {
        if (!slider.contains(event.relatedTarget)) start()
    })

    slider.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') goTo(current - 1, true)
        if (event.key === 'ArrowRight') goTo(current + 1, true)
    })

    let pointerStart = null
    slider.addEventListener('pointerdown', event => {
        pointerStart = event.clientX
    })
    slider.addEventListener('pointerup', event => {
        if (pointerStart === null) return
        const distance = event.clientX - pointerStart
        if (Math.abs(distance) > 45) goTo(current + (distance < 0 ? 1 : -1), true)
        pointerStart = null
    })

    document.addEventListener('visibilitychange', () => {
        document.hidden ? stop() : start()
    })

    goTo(0)
    start()
}

// ============================================
// Project detail links
// ============================================
function openProjectDetail(hash) {
    if (!hash || !hash.startsWith('#project-')) return
    const detail = document.querySelector(hash)
    if (detail && detail.tagName === 'DETAILS') detail.open = true
}

document.querySelectorAll('.slide-details-link').forEach(link => {
    link.addEventListener('click', () => {
        const target = document.querySelector(link.getAttribute('href'))
        if (target && target.tagName === 'DETAILS') target.open = true
    })
})

window.addEventListener('hashchange', () => openProjectDetail(location.hash))
openProjectDetail(location.hash)

// ============================================
// School logo placeholders
// ============================================
document.querySelectorAll('.school-logo[data-logo]').forEach(logo => {
    const path = logo.dataset.logo.trim()
    if (!path) return

    const img = document.createElement('img')
    img.src = path
    img.alt = logo.closest('.edu-card')?.querySelector('h4')?.textContent || 'School logo'
    logo.prepend(img)
    logo.classList.add('has-logo')
})

// ============================================
// Skill image placeholders
// ============================================
document.querySelectorAll('.skill-image[data-image]').forEach(media => {
    const path = media.dataset.image.trim()
    if (!path) return

    const img = document.createElement('img')
    img.src = path
    img.alt = media.closest('.skill-card')?.querySelector('h3')?.textContent || 'Skill'
    media.prepend(img)
    media.classList.add('has-image')
})
