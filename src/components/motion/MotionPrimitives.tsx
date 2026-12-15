import React from 'react';
import {
  AnimatePresence,
  motion,
  type HTMLMotionProps,
  type Transition,
} from 'motion/react';

export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const TACTILE_SPRING: Transition = {
  type: 'spring',
  stiffness: 460,
  damping: 32,
  mass: 0.7,
};

export const TAB_SPRING: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

export const BAR_SPRING: Transition = {
  type: 'spring',
  stiffness: 180,
  damping: 26,
  mass: 0.8,
};

export const SCENE_ENTER_TRANSITION: Transition = {
  duration: 0.24,
  ease: EDITORIAL_EASE,
};

export const PANEL_EXIT_TRANSITION: Transition = {
  duration: 0.12,
  ease: EDITORIAL_EASE,
};

export interface SceneStageProps extends HTMLMotionProps<'article'> {
  children: React.ReactNode;
}

export const SceneStage: React.FC<SceneStageProps> = ({ children, ...props }) => (
  <motion.article
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0, transition: SCENE_ENTER_TRANSITION }}
    exit={{ opacity: 0, y: -6, transition: PANEL_EXIT_TRANSITION }}
    {...props}
  >
    {children}
  </motion.article>
);

export type MotionButtonProps = HTMLMotionProps<'button'>;

export const MotionButton: React.FC<MotionButtonProps> = ({
  disabled,
  type = 'button',
  ...props
}) => (
  <motion.button
    type={type}
    disabled={disabled}
    whileHover={disabled ? undefined : { y: -1, transition: TACTILE_SPRING }}
    whileTap={disabled ? undefined : { scale: 0.97, transition: TACTILE_SPRING }}
    transition={TACTILE_SPRING}
    {...props}
  />
);

export interface ChoiceButtonProps extends HTMLMotionProps<'button'> {
  index?: number;
  stagger?: boolean;
}

export const ChoiceButton: React.FC<ChoiceButtonProps> = ({
  index = 0,
  stagger = true,
  disabled,
  className = 'choice-btn',
  type = 'button',
  ...props
}) => {
  const staggerDelay = stagger ? Math.min(index * 0.03, 0.24) : 0;
  return (
    <motion.button
      type={type}
      disabled={disabled}
      className={className}
      initial={stagger ? { opacity: 0, y: 8 } : false}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.22, delay: staggerDelay, ease: EDITORIAL_EASE },
      }}
      whileHover={disabled ? undefined : { x: 3, transition: TACTILE_SPRING }}
      whileTap={disabled ? undefined : { scale: 0.992, transition: TACTILE_SPRING }}
      transition={TACTILE_SPRING}
      {...props}
    />
  );
};

export interface SlidingTabButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  active: boolean;
  layoutId: string;
  children: React.ReactNode;
}

export const SlidingTabButton: React.FC<SlidingTabButtonProps> = ({
  active,
  layoutId,
  disabled,
  className = '',
  type = 'button',
  children,
  ...props
}) => (
  <motion.button
    type={type}
    disabled={disabled}
    className={`btn btn-sliding ${active ? 'btn-active' : ''} ${className}`.trim()}
    whileHover={disabled ? undefined : { y: -1, transition: TACTILE_SPRING }}
    whileTap={disabled ? undefined : { scale: 0.97, transition: TACTILE_SPRING }}
    transition={TACTILE_SPRING}
    {...props}
  >
    {active && (
      <motion.span
        layoutId={layoutId}
        className="btn-sliding-bg"
        aria-hidden="true"
        transition={TAB_SPRING}
      />
    )}
    <span className="btn-sliding-label">{children}</span>
  </motion.button>
);

export interface NoticeStackProps {
  messages: string[];
}

export const NoticeStack: React.FC<NoticeStackProps> = ({ messages }) => {
  if (messages.length === 0) return null;
  return (
    <div className="notice-stack" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {messages.map((msg, idx) => (
          <motion.div
            key={`${idx}-${msg}`}
            className="notice-box"
            initial={{ opacity: 0, y: -6 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.22, delay: Math.min(idx * 0.04, 0.16), ease: EDITORIAL_EASE },
            }}
            exit={{ opacity: 0, y: -4, transition: PANEL_EXIT_TRANSITION }}
          >
            {msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export interface StaggerItemProps extends HTMLMotionProps<'div'> {
  index?: number;
}

export const StaggerItem: React.FC<StaggerItemProps> = ({ index = 0, children, ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.22,
        delay: Math.min(index * 0.025, 0.2),
        ease: EDITORIAL_EASE,
      },
    }}
    {...props}
  >
    {children}
  </motion.div>
);
