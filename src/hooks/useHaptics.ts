import { useEffect } from "react";

export function useHaptics() {
  useEffect(() => {
    // Inject the ripple animation CSS into the document head once
    if (typeof document !== "undefined" && !document.getElementById("haptic-ripple-styles")) {
      const style = document.createElement("style");
      style.id = "haptic-ripple-styles";
      style.innerHTML = `
        .click-ripple {
          position: absolute;
          border-radius: 50%;
          background: rgba(245, 197, 24, 0.4);
          transform: scale(0);
          animation: ripple-effect 0.65s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
          pointer-events: none;
          z-index: 9999;
        }
        @keyframes ripple-effect {
          to {
            transform: scale(4);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const vibrate = (ms: number = 10) => {
    if (typeof window !== "undefined" && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (err) {
        console.warn("Haptic feedback error:", err);
      }
    }
  };

  const triggerRipple = (e: React.MouseEvent<HTMLElement> | any) => {
    if (!e || !e.currentTarget) return;
    const element = e.currentTarget;
    
    // Ensure element has positioning so the ripple aligns correctly
    const originalPos = window.getComputedStyle(element).position;
    if (originalPos === "static") {
      element.style.position = "relative";
    }
    
    // Make sure overflow is hidden so the ripple doesn't overflow
    const originalOverflow = window.getComputedStyle(element).overflow;
    if (originalOverflow !== "hidden") {
      element.style.overflow = "hidden";
    }

    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    
    const ripple = document.createElement("span");
    ripple.className = "click-ripple";
    ripple.style.width = ripple.style.height = `${size}px`;
    
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top - size / 2;
    
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;

    element.appendChild(ripple);

    // Remove the ripple element after the animation finishes
    setTimeout(() => {
      ripple.remove();
    }, 650);

    // Trigger haptic vibration
    vibrate(12);
  };

  return { vibrate, triggerRipple };
}
