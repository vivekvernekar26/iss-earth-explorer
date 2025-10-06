// Convert latitude/longitude to 3D vector position on sphere
export const latLonToVector3 = (lat, lon, radius = 1) => {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  
  return [x, y, z]
}

// Convert 3D vector position to latitude/longitude
export const vector3ToLatLon = (x, y, z) => {
  const radius = Math.sqrt(x * x + y * y + z * z)
  const lat = 90 - (Math.acos(y / radius) * 180 / Math.PI)
  const lon = ((Math.atan2(z, -x) * 180 / Math.PI) - 180)
  
  return { lat, lon }
}

// Format date for display
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Download canvas as image
export const downloadCanvasAsImage = (canvas, filename = 'iss-view.png') => {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

// Calculate distance between two coordinates
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Generate random stars for background
export const generateStars = (count = 200) => {
  const stars = []
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * 2000 - 1000,
      y: Math.random() * 2000 - 1000,
      z: Math.random() * 2000 - 1000,
      size: Math.random() * 2 + 0.5,
    })
  }
  return stars
}

// Debounce function for performance
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Check if device is mobile
export const isMobile = () => {
  return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  )
}

// Get location name from coordinates (simplified)
export const getLocationName = (lat, lon) => {
  // Simplified location detection based on coordinates
  if (lat > 60) return 'Arctic Region'
  if (lat < -60) return 'Antarctic Region'
  if (lon > -130 && lon < -60 && lat > 25 && lat < 50) return 'North America'
  if (lon > -85 && lon < -35 && lat > -55 && lat < 15) return 'South America'
  if (lon > -15 && lon < 50 && lat > 35 && lat < 70) return 'Europe'
  if (lon > 15 && lon < 55 && lat > -35 && lat < 40) return 'Africa'
  if (lon > 50 && lon < 180 && lat > -10 && lat < 80) return 'Asia'
  if (lon > 110 && lon < 180 && lat > -50 && lat < -10) return 'Australia'
  if (Math.abs(lat) < 23.5) return 'Tropical Region'
  return 'Ocean'
}
