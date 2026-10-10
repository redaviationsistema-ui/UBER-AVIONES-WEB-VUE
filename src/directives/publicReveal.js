const revealClass = 'public-reveal'
const visibleClass = 'public-reveal--visible'

const supportsReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

function resolveEffect(binding) {
  const modifiers = binding?.modifiers || {}
  if (modifiers.left) return 'left'
  if (modifiers.right) return 'right'
  if (modifiers.scale) return 'scale'
  return 'up'
}

function resolveDelay(binding) {
  const rawDelay = Number(binding?.value?.delay ?? binding?.value ?? 0)
  return Number.isFinite(rawDelay) ? Math.max(0, rawDelay) : 0
}

export const publicReveal = {
  mounted(el, binding) {
    el.classList.add(revealClass, `public-reveal--${resolveEffect(binding)}`)
    el.style.setProperty('--public-reveal-delay', `${resolveDelay(binding)}ms`)

    if (supportsReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add(visibleClass)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          el.classList.add(visibleClass)
          observer.unobserve(el)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.14 },
    )

    observer.observe(el)
    el.__publicRevealObserver = observer
  },
  unmounted(el) {
    el.__publicRevealObserver?.disconnect?.()
    delete el.__publicRevealObserver
  },
}
