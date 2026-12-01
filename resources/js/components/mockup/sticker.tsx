import { motion } from 'motion/react';
import type { ReactNode } from 'react';

/**
 * A tilted "sticker" with a white border, like on a laptop lid.
 * Shared by the upload page and the Gen Z results page.
 *
 * `children` is a special prop: whatever you put between
 * <Sticker> and </Sticker> arrives here.
 */
export default function Sticker({
    children,
    className = '',
    rotate = -4,
}: {
    children: ReactNode;
    className?: string;
    rotate?: number;
}) {
    return (
        <motion.span
            initial={{ scale: 0, rotate: rotate - 20 }}
            animate={{ scale: 1, rotate }}
            whileHover={{ scale: 1.1, rotate: rotate + 6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}
            className={`inline-block rounded-full border-[3px] border-white px-4 py-1.5 text-sm font-bold shadow-[0_6px_18px_rgba(0,0,0,0.12)] ${className}`}
        >
            {children}
        </motion.span>
    );
}
