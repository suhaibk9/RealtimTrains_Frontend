import React, { useRef } from 'react';
import {
  domAnimation,
  LazyMotion,
  m,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

export const EASE_OUT = [0.23, 1, 0.32, 1];

export const MotionProvider = ({ children }) => (
  <LazyMotion features={domAnimation}>{children}</LazyMotion>
);

const Word = ({ children, progress, range }) => {
  const opacity = useTransform(progress, range, [0.44, 1]);
  return <m.span style={{ opacity }}>{children}</m.span>;
};

// Lights a sentence up word by word as it scrolls through the screen.
export const ScrollWords = ({ children }) => {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.55'],
  });
  const words = children.split(' ');

  return (
    <p ref={ref}>
      {reduced
        ? children
        : words.map((word, index) => (
            <React.Fragment key={index}>
              <Word
                progress={scrollYProgress}
                range={[index / words.length, (index + 1) / words.length]}
              >
                {word}
              </Word>{' '}
            </React.Fragment>
          ))}
    </p>
  );
};

// Rows of a board arrive one after another, once, when the board first loads.
export const Row = ({ index = 0, children, ...props }) => {
  const reduced = useReducedMotion();
  return (
    <m.li
      initial={{ opacity: 0, y: reduced ? 0 : 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        ease: EASE_OUT,
        delay: Math.min(index, 8) * 0.035,
      }}
      {...props}
    >
      {children}
    </m.li>
  );
};
