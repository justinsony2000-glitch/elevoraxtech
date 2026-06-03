import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import Antigravity from './components/Antigravity.jsx'

function AntigravityMount() {
  const [accent, setAccent] = useState('#39FF75')

  useEffect(() => {
    const readAccent = () => {
      const root = document.documentElement
      const isDark = root.getAttribute('data-theme') === 'dark'
      const styles = getComputedStyle(root)

      // Light theme: use higher-contrast ink so dots are clearly visible
      // Dark theme: keep brand green glow
      const cssVar = isDark ? '--g' : '--ink'
      const v = styles.getPropertyValue(cssVar).trim()
      setAccent(v || (isDark ? '#39FF75' : '#1e1e1b'))
    }

    readAccent()

    const obs = new MutationObserver(() => readAccent())
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style'],
    })

    const mq = window.matchMedia?.('(prefers-color-scheme: dark)')
    const onSchemeChange = () => readAccent()
    mq?.addEventListener?.('change', onSchemeChange)

    return () => {
      obs.disconnect()
      mq?.removeEventListener?.('change', onSchemeChange)
    }
  }, [])

  return (
    <Antigravity
      count={700}
      magnetRadius={6}
      ringRadius={7}
      waveSpeed={0.4}
      waveAmplitude={1}
      particleSize={1.5}
      lerpSpeed={0.05}
      color={accent}
      autoAnimate
      particleVariance={1}
      rotationSpeed={0}
      depthFactor={1}
      pulseSpeed={3}
      particleShape="dot"
      fieldStrength={10}
    />
  )
}

const el = document.getElementById('antigravity-root')
if (el) createRoot(el).render(<AntigravityMount />)

