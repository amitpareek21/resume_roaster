import { animate, useInView } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

/**
 * Counts from 0 up to `to` once the number scrolls into view.
 *
 * useRef gives us a handle on the real DOM element (the <span>) so Motion's
 * useInView can watch whether it is on screen. Unlike state, changing a ref
 * does not re-draw the component.
 */
export default function CountUp({
    to,
    className,
}: {
    to: number;
    className?: string;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true });
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!inView) {
            return;
        }

        const controls = animate(0, to, {
            duration: 1.6,
            ease: 'easeOut',
            onUpdate: (latest) => setValue(Math.round(latest)),
        });

        return () => controls.stop();
    }, [inView, to]); // re-run only when these values change

    return (
        <span ref={ref} className={className}>
            {value.toLocaleString('en-US')}
        </span>
    );
}
