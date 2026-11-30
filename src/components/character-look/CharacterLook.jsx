import React, { useEffect, useRef } from 'react';
import { CharacterLook } from './CharacterLook.js';

/**
 * <LookingCharacter assetsUrl="/character-look/assets/2x/" />
 * Optional props: target (HTMLElement | {x,y}), headStrength, blink, idle, className, style, onReady(look)
 */
export default function LookingCharacter({ className, style, onReady, ...options }) {
  const ref = useRef(null);

  useEffect(() => {
    let look = null;
    let dead = false;
    const container = ref.current;
    if (!container) return;

    CharacterLook.create({ container, ...options })
      .then((l) => {
        if (dead) {
          l.destroy();
          return;
        }
        look = l;
        onReady?.(l);
      })
      .catch((err) => {
        if (!dead) {
          console.error('CharacterLook: Failed to initialize', err);
        }
      });

    return () => {
      dead = true;
      look?.destroy();
    };
  }, [options.assetsUrl]);

  return <div ref={ref} className={className} style={style} />;
}
