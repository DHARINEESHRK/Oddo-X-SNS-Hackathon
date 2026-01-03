/**
 * Skeleton Loading Components
 * Premium shimmer effects for loading states
 */
import React from 'react';
import { motion } from 'framer-motion';

// Base shimmer component
export function Shimmer({ className = '' }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-gray-200 rounded ${className}`}>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
        animate={{ x: ['-100%', '100%'] }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: 'linear'
        }}
      />
    </div>
  );
}

// Trip card skeleton
export function TripCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg overflow-hidden">
      {/* Image skeleton */}
      <Shimmer className="h-48 rounded-none" />

      {/* Content skeleton */}
      <div className="p-5">
        {/* Title */}
        <Shimmer className="h-6 w-3/4 mb-3" />

        {/* Description */}
        <Shimmer className="h-4 w-full mb-2" />
        <Shimmer className="h-4 w-2/3 mb-4" />

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[1, 2, 3].map(i => (
            <div key={i}>
              <Shimmer className="h-3 w-1/2 mb-2" />
              <Shimmer className="h-5 w-3/4" />
            </div>
          ))}
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <Shimmer className="h-5 w-28" />
          <Shimmer className="h-8 w-8 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

// Stop list item skeleton
export function StopItemSkeleton() {
  return (
    <div className="bg-white rounded-xl border-2 border-gray-100 p-4">
      <div className="flex items-center gap-4">
        {/* Number badge */}
        <Shimmer className="w-10 h-10 rounded-full" />

        {/* Content */}
        <div className="flex-1">
          <Shimmer className="h-5 w-32 mb-2" />
          <Shimmer className="h-4 w-24 mb-2" />
          <Shimmer className="h-4 w-40" />
        </div>

        {/* Image */}
        <Shimmer className="w-16 h-16 rounded-lg" />
      </div>
    </div>
  );
}

// Stop list skeleton
export function StopListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-6">
      {Array.from({ length: count }).map((_, i) => (
        <StopItemSkeleton key={i} />
      ))}
    </div>
  );
}

// Budget skeleton
export function BudgetSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Shimmer className="w-10 h-10 rounded-xl" />
        <div>
          <Shimmer className="h-5 w-32 mb-2" />
          <Shimmer className="h-4 w-24" />
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-6 mb-8">
        {[1, 2, 3].map(i => (
          <div key={i} className="p-4 rounded-xl bg-gray-50">
            <Shimmer className="h-4 w-20 mb-2 mx-auto" />
            <Shimmer className="h-7 w-24 mx-auto" />
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <Shimmer className="h-3 w-full mb-8 rounded-full" />

      {/* Categories */}
      <div className="space-y-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i}>
            <div className="flex justify-between mb-2">
              <Shimmer className="h-4 w-24" />
              <Shimmer className="h-4 w-16" />
            </div>
            <Shimmer className="h-2 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Dashboard skeleton
export function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <Shimmer className="h-8 w-48 mb-2" />
          <Shimmer className="h-5 w-32" />
        </div>
        <Shimmer className="h-12 w-32 rounded-xl" />
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-6">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center gap-3 mb-3">
              <Shimmer className="w-10 h-10 rounded-lg" />
              <Shimmer className="h-4 w-20" />
            </div>
            <Shimmer className="h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Trip cards grid */}
      <div className="grid grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <TripCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

// Full page loading overlay
export function LoadingOverlay({ message = 'Loading...' }: { message?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <motion.div
            className="w-16 h-16 rounded-full bg-gradient-to-tr from-blue-500 to-blue-600"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
          >
            <div className="absolute inset-2 rounded-full bg-white flex items-center justify-center">
              <span className="text-2xl">🌍</span>
            </div>
          </motion.div>
        </div>

        <motion.p
          className="text-gray-600 font-medium"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {message}
        </motion.p>
      </div>
    </motion.div>
  );
}

// Inline loading spinner
export function LoadingSpinner({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-10 h-10 border-3'
  };

  return (
    <div
      className={`
                ${sizeClasses[size]} 
                border-blue-200 border-t-blue-600 
                rounded-full animate-spin 
                ${className}
            `}
    />
  );
}

// Pulse dot loading
export function PulseLoading() {
  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="w-2 h-2 bg-blue-500 rounded-full"
          animate={{ scale: [1, 1.2, 1], opacity: [1, 0.5, 1] }}
          transition={{
            repeat: Infinity,
            duration: 0.8,
            delay: i * 0.15
          }}
        />
      ))}
    </div>
  );
}

// shadcn-compatible Skeleton
export function Skeleton({ className = '', ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={`relative overflow-hidden bg-gray-200 rounded ${className}`}
      {...props}
    >
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent"
        animate={{ x: ['-100%', '100%'] }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: 'linear'
        }}
      />
    </div>
  );
}
