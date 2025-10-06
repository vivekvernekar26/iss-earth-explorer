import axios from 'axios'

const ISS_API_URL = 'https://api.wheretheiss.at/v1/satellites/25544'
const NASA_IMAGE_API_URL = 'https://images-api.nasa.gov'
const NASA_EPIC_API_URL = 'https://epic.gsfc.nasa.gov/api/natural'
const NASA_EONET_API_URL = 'https://eonet.gsfc.nasa.gov/api/v3'

// Fetch current ISS position
export const getISSPosition = async () => {
  try {
    const response = await axios.get(ISS_API_URL)
    return {
      latitude: response.data.latitude,
      longitude: response.data.longitude,
      altitude: response.data.altitude,
      velocity: response.data.velocity,
      timestamp: response.data.timestamp,
    }
  } catch (error) {
    console.error('Error fetching ISS position:', error)
    return null
  }
}

// Fetch NASA images from ISS
export const getNASAImages = async (query = 'ISS', limit = 10) => {
  try {
    const response = await axios.get(`${NASA_IMAGE_API_URL}/search`, {
      params: {
        q: query,
        media_type: 'image',
        page_size: limit,
      },
    })
    
    if (response.data.collection.items.length > 0) {
      return response.data.collection.items.map(item => ({
        title: item.data[0].title,
        description: item.data[0].description,
        date: item.data[0].date_created,
        imageUrl: item.links?.[0]?.href || '',
        nasaId: item.data[0].nasa_id,
      }))
    }
    return []
  } catch (error) {
    console.error('Error fetching NASA images:', error)
    return []
  }
}

// Fetch EPIC Earth images
export const getEPICImages = async (date = null) => {
  try {
    let url = NASA_EPIC_API_URL
    if (date) {
      const formattedDate = date.toISOString().split('T')[0]
      url = `${NASA_EPIC_API_URL}/date/${formattedDate}`
    }
    
    const response = await axios.get(url)
    
    if (response.data.length > 0) {
      return response.data.map(item => {
        const date = item.date.split(' ')[0].replace(/-/g, '/')
        return {
          identifier: item.identifier,
          caption: item.caption,
          image: item.image,
          date: item.date,
          centroidCoordinates: item.centroid_coordinates,
          imageUrl: `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${item.image}.png`,
        }
      })
    }
    return []
  } catch (error) {
    console.error('Error fetching EPIC images:', error)
    return []
  }
}

// Get ISS images by location
export const getISSImagesByLocation = async (latitude, longitude) => {
  try {
    const queries = [
      `ISS Earth view`,
      `International Space Station Earth`,
      `ISS photography Earth`,
    ]
    
    const randomQuery = queries[Math.floor(Math.random() * queries.length)]
    return await getNASAImages(randomQuery, 20)
  } catch (error) {
    console.error('Error fetching ISS images by location:', error)
    return []
  }
}

// Educational content about ISS modules
export const issModulesData = {
  harmony: {
    name: 'Harmony Node 2',
    description: 'A utility hub connecting multiple modules. Houses life support systems and provides docking ports for visiting spacecraft.',
    benefits: 'Enables international cooperation and supports critical life support systems that have applications in remote medical care and air purification technology on Earth.',
    image: 'https://images-assets.nasa.gov/image/iss020e006048/iss020e006048~medium.jpg',
  },
  destiny: {
    name: 'Destiny Laboratory',
    description: 'The primary research laboratory for U.S. payloads. Conducts experiments in biology, physics, astronomy, and materials science.',
    benefits: 'Research here has led to improved cancer treatments, better vaccines, advanced materials for prosthetics, and water purification systems.',
    image: 'https://images-assets.nasa.gov/image/iss063e041738/iss063e041738~medium.jpg',
  },
  cupola: {
    name: 'Cupola Observatory',
    description: 'A seven-window observatory providing panoramic views of Earth and space. Used for observing Earth, docking operations, and spacewalk monitoring.',
    benefits: 'Earth observations from Cupola support disaster response, climate monitoring, agricultural planning, and urban development studies.',
    image: 'https://images-assets.nasa.gov/image/iss042e340851/iss042e340851~medium.jpg',
  },
  columbus: {
    name: 'Columbus Laboratory',
    description: "Europe's primary research facility. Focuses on fluid physics, materials science, and life sciences in microgravity.",
    benefits: 'Experiments have improved drug development, created stronger alloys for construction, and advanced our understanding of human physiology.',
    image: 'https://images-assets.nasa.gov/image/iss016e034672/iss016e034672~medium.jpg',
  },
  kibo: {
    name: 'Kibo Laboratory',
    description: "Japan's largest ISS module with an exposed facility for space environment experiments. Features a robotic arm for external experiments.",
    benefits: 'Research includes protein crystal growth for drug design, combustion studies for cleaner engines, and Earth observation for disaster management.',
    image: 'https://images-assets.nasa.gov/image/iss017e011503/iss017e011503~medium.jpg',
  },
  tranquility: {
    name: 'Tranquility Node 3',
    description: 'Contains life support systems, exercise equipment, and the Cupola. Houses the Advanced Resistive Exercise Device (ARED).',
    benefits: 'Life support technology developed here improves air and water recycling systems for remote communities and disaster relief.',
    image: 'https://images-assets.nasa.gov/image/iss022e063672/iss022e063672~medium.jpg',
  },
  quest: {
    name: 'Quest Airlock',
    description: 'The primary airlock for spacewalks. Stores spacesuits and equipment for extravehicular activities (EVAs).',
    benefits: 'Spacesuit technology has led to improved protective gear for firefighters, hazmat workers, and medical personnel.',
    image: 'https://images-assets.nasa.gov/image/iss013e54021/iss013e54021~medium.jpg',
  },
}

// Fetch EONET natural events (fires, storms, etc.)
export const getEONETEvents = async () => {
  try {
    const response = await axios.get(`${NASA_EONET_API_URL}/events`, {
      params: {
        status: 'open',
        limit: 50,
      },
    })
    
    return response.data.events.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      categories: event.categories.map(cat => cat.title),
      date: event.geometry[0]?.date || new Date().toISOString(),
      coordinates: event.geometry[0]?.coordinates || [0, 0],
      link: event.link,
    }))
  } catch (error) {
    console.error('Error fetching EONET events:', error)
    return []
  }
}

// Get NASA imagery by coordinates
export const getNASAImageByCoords = async (lat, lon) => {
  try {
    // Use EPIC API to get closest Earth image
    const epicImages = await getEPICImages()
    
    if (epicImages.length > 0) {
      return {
        imageUrl: epicImages[0].imageUrl,
        title: `Earth view near ${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
        date: epicImages[0].date,
        description: `Captured by DSCOVR satellite`,
      }
    }
    
    // Fallback to general NASA images
    const images = await getNASAImages('Earth from space', 1)
    return images[0] || null
  } catch (error) {
    console.error('Error fetching NASA image by coords:', error)
    return null
  }
}

// Get cupola-specific images from NASA
export const getCupolaImages = async (limit = 20) => {
  try {
    const response = await axios.get(`${NASA_IMAGE_API_URL}/search`, {
      params: {
        q: 'cupola ISS',
        media_type: 'image',
        page_size: limit,
      },
    })
    
    if (response.data.collection.items.length > 0) {
      return response.data.collection.items.map(item => ({
        title: item.data[0].title,
        description: item.data[0].description,
        date: item.data[0].date_created,
        imageUrl: item.links?.[0]?.href || '',
        nasaId: item.data[0].nasa_id,
        keywords: item.data[0].keywords || [],
      }))
    }
    return []
  } catch (error) {
    console.error('Error fetching cupola images:', error)
    return []
  }
}

// Get location-specific Earth photos from ISS (recent photos)
export const getLocationPhotos = async (lat, lon) => {
  try {
    // Determine region based on coordinates
    let region = 'Earth'
    if (Math.abs(lat) < 23.5) region = 'Equator tropical'
    else if (Math.abs(lat) > 66.5) region = 'Polar Arctic Antarctic'
    else if (lat > 0) region = 'Northern hemisphere'
    else region = 'Southern hemisphere'
    
    // Search for location-specific images
    const queries = [
      `ISS Earth ${region}`,
      `cupola view ${region}`,
      `astronaut photography Earth`,
      `ISS Earth observation`,
    ]
    
    const allPhotos = []
    
    for (const query of queries.slice(0, 2)) {
      const photos = await getNASAImages(query, 5)
      allPhotos.push(...photos)
    }
    
    // Add EPIC images from today and yesterday
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    const todayPhotos = await getEPICImages(today)
    const yesterdayPhotos = await getEPICImages(yesterday)
    
    allPhotos.push(...todayPhotos.slice(0, 3))
    allPhotos.push(...yesterdayPhotos.slice(0, 2))
    
    // Sort by date (most recent first)
    const sortedPhotos = allPhotos
      .filter(Boolean)
      .filter(p => p.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    
    return sortedPhotos
  } catch (error) {
    console.error('Error fetching location photos:', error)
    return []
  }
}
