"use client";

import { useEffect } from 'react';

/**
 * Component that completely disables the Next.js dev tools button
 * or repositions it to avoid UI conflicts
 */
export default function DevToolsManager() {
  useEffect(() => {
    // Function to handle the Next.js dev tools
    const handleDevTools = () => {
      // Try every possible selector that might match the dev tools
      const selectors = [
        '[data-nextjs-toast="true"]',
        '[data-nextjs-toast]',
        '.nextjs-toast',
        'nextjs-portal',
        '[data-next-badge="true"]',
        '[data-next-badge]',
        '[data-next-mark="true"]',
        '[data-next-mark]'
      ];
      
      selectors.forEach(selector => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
          if (element instanceof HTMLElement) {
            // Completely disable the element
            element.style.display = 'none';
            element.style.visibility = 'hidden';
            element.style.opacity = '0';
            element.style.pointerEvents = 'none';
            element.style.position = 'absolute';
            element.style.zIndex = '-9999';
            element.style.clip = 'rect(0,0,0,0)';
            element.style.width = '1px';
            element.style.height = '1px';
            element.style.margin = '-1px';
            element.style.padding = '0';
            element.style.border = '0';
            element.style.overflow = 'hidden';
            
            // Also try removing it from DOM if needed
            // Commented out to avoid potential issues
            // if (element.parentNode) {
            //   element.parentNode.removeChild(element);
            // }
          }
        });
      });
      
      // Also create a CSS rule to hide these elements
      try {
        const style = document.createElement('style');
        style.textContent = `
          [data-nextjs-toast], [data-nextjs-toast="true"], .nextjs-toast, 
          nextjs-portal, [data-next-badge], [data-next-badge="true"],
          [data-next-mark], [data-next-mark="true"] {
            display: none !important;
            visibility: hidden !important;
            opacity: 0 !important;
            pointer-events: none !important;
            z-index: -9999 !important;
          }
        `;
        document.head.appendChild(style);
      } catch (e) {
        console.error('Error creating style element:', e);
      }
    };

    // Run immediately
    handleDevTools();

    // Also set up a mutation observer to handle dynamically added elements
    const observer = new MutationObserver(() => {
      handleDevTools();
    });

    // Start observing with a delay to catch late-loaded elements
    setTimeout(() => {
      observer.observe(document.body, { 
        childList: true, 
        subtree: true 
      });
      // Run again after a short delay to catch any elements that might have been added after initial load
      handleDevTools();
    }, 1000);

    // Also set an interval to periodically check
    const interval = setInterval(handleDevTools, 2000);

    // Cleanup
    return () => {
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  // This component doesn't render anything
  return null;
}
