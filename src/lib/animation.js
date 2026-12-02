/* Scroll reveals: a short ease-out tween, not a spring. Content should land
   while you're still looking at it: 500ms, 16px of travel.
   --mx-ease-out in tokens.css is the same curve. */
export const revealEase = [0.23, 1, 0.32, 1];
export const revealTransition = { duration: 0.5, ease: revealEase };
/* Kept for older imports. Same tween as revealTransition. */
export const springConfig = revealTransition;

export const revealVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: revealTransition },
};

export const revealVariantsReduced = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.01 } },
};
