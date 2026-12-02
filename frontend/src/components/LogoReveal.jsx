import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export default function LogoReveal() {
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(() =>
    !navigator.userAgent.includes('CosmokapAndroid') && sessionStorage.getItem('cosmokap_reveal') !== '1'
  );

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('cosmokap_reveal', '1');
    const timer = setTimeout(() => setVisible(false), reduceMotion ? 350 : 1100);
    return () => clearTimeout(timer);
  }, [visible, reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="fixed inset-0 z-[100] grid place-items-center bg-[#fff6f1] pointer-events-none"
          aria-hidden="true" initial={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24 }}>
          <motion.img src="/cosmokap-logo.png" alt="" className="w-[min(85vw,520px)] h-auto"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: reduceMotion ? 0 : 0.38, ease: 'easeOut' }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
