/* src/infrastructure/config/gsapConfig.ts */
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TextPlugin } from 'gsap/TextPlugin';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(useGSAP, ScrollTrigger, TextPlugin, Flip);
gsap.config({ nullTargetWarn: false });

export { gsap, useGSAP, ScrollTrigger, TextPlugin, Flip };
