import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, CustomEase);

gsap.config({
  force3D: true,
});

ScrollTrigger.defaults({
  fastScrollEnd: true,
  preventOverlaps: true,
});

export const EDITORIAL_EASE = CustomEase.create('editorial', '0.16, 1, 0.3, 1');

export { gsap, ScrollTrigger, CustomEase };
