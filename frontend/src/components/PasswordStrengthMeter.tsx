'use client';

import React, { useMemo } from 'react';
import zxcvbn from 'zxcvbn';
import { ShieldCheck, ShieldAlert, Shield } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

const STRENGTH_CONFIG = [
  {
    label: 'Too weak',
    color: 'bg-red-500',
    textColor: 'text-red-400',
    glow: 'shadow-red-500/30',
    icon: ShieldAlert,
    segments: 1,
  },
  {
    label: 'Weak',
    color: 'bg-orange-500',
    textColor: 'text-orange-400',
    glow: 'shadow-orange-500/30',
    icon: ShieldAlert,
    segments: 2,
  },
  {
    label: 'Fair',
    color: 'bg-yellow-500',
    textColor: 'text-yellow-400',
    glow: 'shadow-yellow-500/30',
    icon: Shield,
    segments: 3,
  },
  {
    label: 'Strong',
    color: 'bg-emerald-500',
    textColor: 'text-emerald-400',
    glow: 'shadow-emerald-500/30',
    icon: ShieldCheck,
    segments: 4,
  },
  {
    label: 'Very strong',
    color: 'bg-teal-400',
    textColor: 'text-teal-400',
    glow: 'shadow-teal-400/30',
    icon: ShieldCheck,
    segments: 4,
  },
] as const;

export default function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const result = useMemo(() => {
    if (!password) return null;
    return zxcvbn(password.slice(0, 100));
  }, [password]);

  if (!password) return null;

  const score = result?.score ?? 0;
  const config = STRENGTH_CONFIG[score];
  const Icon = config.icon;
  const suggestions = result?.feedback?.suggestions ?? [];
  const warning = result?.feedback?.warning ?? '';

  return (
    <div
      className="mt-2.5 space-y-2"
      role="region"
      aria-label="Password strength indicator"
    >
      {/* Segment bars */}
      <div
        className="flex gap-1"
        role="progressbar"
        aria-valuenow={score}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-label={`Password strength: ${config.label}`}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full overflow-hidden bg-slate-800"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${
                i < config.segments ? config.color : 'bg-transparent'
              }`}
              style={{
                transform: i < config.segments ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: 'left',
              }}
            />
          </div>
        ))}
      </div>

      {/* Label row */}
      <div className="flex items-center justify-between">
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${config.textColor}`}>
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{config.label}</span>
        </div>

        {/* Crack time hint */}
        {result?.crack_times_display?.offline_slow_hashing_1e4_per_second && (
          <span className="text-xs text-slate-500">
            Cracks in:{' '}
            <span className="text-slate-400">
              {result.crack_times_display.offline_slow_hashing_1e4_per_second}
            </span>
          </span>
        )}
      </div>

      {/* Warning / Suggestions */}
      {(warning || suggestions.length > 0) && (
        <ul className="space-y-0.5" aria-live="polite">
          {warning && (
            <li className="text-xs text-orange-400/90 flex items-start gap-1.5">
              <span className="mt-0.5 shrink-0">⚠</span>
              <span>{warning}</span>
            </li>
          )}
          {suggestions.slice(0, 2).map((tip, idx) => (
            <li key={idx} className="text-xs text-slate-500 flex items-start gap-1.5">
              <span className="mt-0.5 shrink-0 text-slate-600">›</span>
              <span>{tip}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
