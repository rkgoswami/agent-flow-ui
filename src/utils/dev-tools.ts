"use client";

/**
 * Utility to manage Next.js developer tools visibility
 * This can be imported and used in your components when needed
 */
export const NextJsDevTools = {
  /**
   * Hides the Next.js developer tools toast
   */
  hide: () => {
    // Make sure we're on the client side
    if (typeof window === 'undefined') return;
    
    // Find the nextjs-toast element
    const toast = document.querySelector('.nextjs-toast') as HTMLElement;
    if (toast) {
      // Hide the toast
      toast.style.display = 'none';
    }
  },

  /**
   * Shows the Next.js developer tools toast if it was previously hidden
   */
  show: () => {
    // Make sure we're on the client side
    if (typeof window === 'undefined') return;
    
    // Find the nextjs-toast element
    const toast = document.querySelector('.nextjs-toast') as HTMLElement;
    if (toast) {
      // Show the toast
      toast.style.display = 'block';
    }
  },

  /**
   * Repositions the Next.js developer tools toast
   * @param options Position options
   */
  reposition: (options: { bottom?: string; left?: string; right?: string; top?: string }) => {
    // Make sure we're on the client side
    if (typeof window === 'undefined') return;
    
    // Find the nextjs-toast element
    const toast = document.querySelector('.nextjs-toast') as HTMLElement;
    if (toast) {
      // Apply position styles
      if (options.bottom) toast.style.bottom = options.bottom;
      if (options.left) toast.style.left = options.left;
      if (options.right) toast.style.right = options.right;
      if (options.top) toast.style.top = options.top;
    }
  }
};
