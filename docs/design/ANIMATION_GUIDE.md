# Framer Motion Animation Guide

## Modal Animations
```tsx
const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] }
  },
  exit: { opacity: 0, scale: 0.95 }
};
```

## Toast Animations
```tsx
const toastVariants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.15 } },
  exit: { opacity: 0, x: 100 }
};
```

## Drawer Animations
```tsx
const drawerVariants = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: { type: 'spring', damping: 25 } },
  exit: { x: '100%' }
};
```

## Easing Functions
- **Default**: cubic-bezier(0.4, 0, 0.2, 1)
- **Smooth**: cubic-bezier(0.0, 0, 0.2, 1)
- **Sharp**: cubic-bezier(0.4, 0, 0.6, 1)
