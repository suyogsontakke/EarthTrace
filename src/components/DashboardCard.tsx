import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cardEntranceVariants } from '../lib/animationVariants';

interface DashboardCardProps {
  title: string;
  value?: string;
  unit?: string;
  children?: ReactNode;
  className?: string;
  delay?: number;
}

export default function DashboardCard({ 
  title, 
  value, 
  unit, 
  children, 
  className = '',
  delay = 0 
}: DashboardCardProps) {
  return (
    <motion.div 
      variants={cardEntranceVariants}
      initial="hidden"
      animate="visible"
      transition={{ delay }}
      className={`bg-[#11141C] border border-[#1B1F28] rounded-2xl p-5 flex flex-col gap-2 ${className}`}
    >
      <h3 className="text-sm text-[#A3A9B8]">{title}</h3>
      {value && (
        <div className="text-[28px] leading-none font-medium text-[#F0EBDD] tabular-nums">
          {value}
          <span className="text-sm font-normal text-[#7A8296] ml-1.5">{unit}</span>
        </div>
      )}
      <div className="flex-1">{children}</div>
    </motion.div>
  );
}
