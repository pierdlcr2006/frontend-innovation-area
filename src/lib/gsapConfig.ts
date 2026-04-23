/* src/lib/gsapConfig.ts */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, TextPlugin, Flip);
gsap.config({ nullTargetWarn: false });

export { gsap, ScrollTrigger, TextPlugin, Flip };
