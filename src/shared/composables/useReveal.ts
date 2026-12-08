import { onBeforeUnmount, onMounted, type Ref } from 'vue';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';

gsap.registerPlugin(ScrollTrigger);

/* Entrances for informational sections. Each group of elements gets `is-in` when it scrolls into
   view; the component's own CSS decides what that entrance looks like (a line drawing down, a card
   settling, a mock-up working), so each kind of element moves in its own way while the page keeps
   one rhythm. Each element also gets --ri (its index in the group) for staggering.
   It works in both directions: once a group leaves the screen it resets, and it plays again when it
   comes back. --rdir says which way it should arrive: 1 rises from below (scrolling down), -1 drops
   in from above (scrolling back up), so the motion always follows the direction of travel.
   The hidden starting state only applies under `.reveal-ready`, which is added here, so without
   JavaScript, or with reduced motion, everything is simply visible. */
export function useReveal(root: Ref<HTMLElement | null>, groups: string[]) {
  const triggers: ScrollTrigger[] = [];

  onMounted(() => {
    const el = root.value;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    el.classList.add('reveal-ready');
    groups.forEach((selector) => {
      const targets = Array.from(el.querySelectorAll<HTMLElement>(selector));
      const first = targets[0];
      if (!first) return;
      targets.forEach((t, i) => t.style.setProperty('--ri', String(i)));
      const last = targets[targets.length - 1]!;
      const show = () => targets.forEach((t) => t.classList.add('is-in'));
      /* Reset off screen, and set which side it should come back from. */
      const hide = (dir: 1 | -1) =>
        targets.forEach((t) => {
          t.style.setProperty('--rdir', String(dir));
          t.style.setProperty('--rorigin', dir === 1 ? 'top' : 'bottom'); /* lines draw in the direction of travel */
          t.classList.remove('is-in');
        });
      triggers.push(
        ScrollTrigger.create({
          trigger: first,
          endTrigger: last,
          start: 'top 88%',
          end: 'bottom 12%',
          onEnter: show,
          onEnterBack: show,
          onLeave: () => hide(-1),
          onLeaveBack: () => hide(1),
        }),
      );
    });
  });

  onBeforeUnmount(() => triggers.forEach((t) => t.kill()));
}
