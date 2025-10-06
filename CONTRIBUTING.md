# Contributing to ISS Explorer

Thank you for your interest in contributing to ISS Explorer! This document provides guidelines for contributing to the project.

## Code of Conduct

- Be respectful and inclusive
- Focus on constructive feedback
- Help create a welcoming environment for all contributors

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Create a detailed bug report including:
   - Steps to reproduce
   - Expected behavior
   - Actual behavior
   - Browser and OS information
   - Screenshots if applicable

### Suggesting Enhancements

1. Check if the enhancement has been suggested
2. Provide a clear description of the feature
3. Explain why it would be useful
4. Include mockups or examples if possible

### Pull Requests

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Test thoroughly
5. Commit with clear messages (`git commit -m 'Add amazing feature'`)
6. Push to your branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Development Guidelines

### Code Style

- Use ES6+ JavaScript features
- Follow React best practices
- Use functional components with hooks
- Keep components small and focused
- Use meaningful variable names
- Add comments for complex logic

### Component Structure

```javascript
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'

const ComponentName = ({ prop1, prop2 }) => {
  // State declarations
  const [state, setState] = useState(initialValue)
  
  // Effects
  useEffect(() => {
    // Effect logic
  }, [dependencies])
  
  // Event handlers
  const handleEvent = () => {
    // Handler logic
  }
  
  // Render
  return (
    <div className="container">
      {/* JSX */}
    </div>
  )
}

export default ComponentName
```

### Styling Guidelines

- Use Tailwind CSS utility classes
- Follow mobile-first responsive design
- Use the NASA color palette defined in tailwind.config.js
- Ensure accessibility (ARIA labels, keyboard navigation)

### 3D Graphics Guidelines

- Optimize geometry (use low-poly models when possible)
- Implement proper lighting
- Use appropriate materials (metalness, roughness)
- Add loading states for 3D content
- Test performance on various devices

### API Integration

- Handle loading states
- Implement error handling
- Add retry logic for failed requests
- Cache responses when appropriate
- Respect API rate limits

## Testing

### Manual Testing Checklist

- [ ] Test on Chrome, Firefox, Safari, Edge
- [ ] Test on mobile devices
- [ ] Test all navigation flows
- [ ] Test API integrations
- [ ] Test 3D rendering performance
- [ ] Test responsive design
- [ ] Test accessibility features

### Performance Testing

- Check Lighthouse scores (aim for 90+)
- Monitor bundle size (keep under 500KB)
- Test on slow networks
- Profile 3D rendering performance

## Project Areas for Contribution

### High Priority
- Add actual ISS 3D models from NASA
- Improve mobile performance
- Add more educational content
- Implement accessibility features
- Add unit tests

### Medium Priority
- Add more mini-games
- Implement VR support
- Add astronaut interviews
- Create timeline visualization
- Add more ISS modules

### Low Priority
- Add sound effects
- Implement achievements system
- Add social sharing
- Create user profiles
- Add multilingual support

## Resources

### NASA Resources
- NASA 3D Models: https://nasa3d.arc.nasa.gov
- NASA Images: https://images.nasa.gov
- ISS Information: https://www.nasa.gov/mission_pages/station

### Technical Documentation
- React Three Fiber: https://docs.pmnd.rs/react-three-fiber
- Three.js: https://threejs.org/docs
- Framer Motion: https://www.framer.com/motion

## Questions?

Feel free to open an issue for any questions or clarifications.

---

**Thank you for contributing to ISS Explorer!** 🚀
