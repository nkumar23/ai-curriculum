"use client";

import { useState, useCallback, type ReactNode } from "react";
import { motion } from "framer-motion";

interface ParameterDef {
  name: string;
  min: number;
  max: number;
  step: number;
  default: number;
  description: string;
}

interface ParameterPlaygroundProps {
  parameters: ParameterDef[];
  onParameterChange?: (params: Record<string, number>) => void;
  renderOutput: (params: Record<string, number>) => ReactNode;
}

export default function ParameterPlayground({
  parameters,
  onParameterChange,
  renderOutput,
}: ParameterPlaygroundProps) {
  const [values, setValues] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const p of parameters) {
      initial[p.name] = p.default;
    }
    return initial;
  });

  const [focusedParam, setFocusedParam] = useState<string | null>(null);

  const handleChange = useCallback(
    (name: string, value: number) => {
      setValues((prev) => {
        const next = { ...prev, [name]: value };
        onParameterChange?.(next);
        return next;
      });
    },
    [onParameterChange]
  );

  const handleReset = useCallback(() => {
    const defaults: Record<string, number> = {};
    for (const p of parameters) {
      defaults[p.name] = p.default;
    }
    setValues(defaults);
    onParameterChange?.(defaults);
  }, [parameters, onParameterChange]);

  return (
    <div className="rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <h3 className="text-sm font-semibold text-foreground">
          Parameter Playground
        </h3>
        <button
          onClick={handleReset}
          className="rounded-md border border-border px-2.5 py-1 text-xs text-muted transition-colors hover:border-accent-cyan hover:text-foreground"
        >
          Reset
        </button>
      </div>

      <div className="grid gap-0 md:grid-cols-2">
        {/* Sliders panel */}
        <div className="border-b border-border p-5 md:border-b-0 md:border-r">
          <div className="space-y-5">
            {parameters.map((param) => {
              const value = values[param.name] ?? param.default;
              const percent =
                ((value - param.min) / (param.max - param.min)) * 100;

              return (
                <div key={param.name}>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="text-xs font-medium text-foreground">
                      {param.name}
                    </label>
                    <span className="rounded bg-surface-raised px-2 py-0.5 font-mono text-xs text-accent-cyan">
                      {value}
                    </span>
                  </div>

                  {/* Custom range slider */}
                  <div className="relative">
                    <input
                      type="range"
                      min={param.min}
                      max={param.max}
                      step={param.step}
                      value={value}
                      onChange={(e) =>
                        handleChange(param.name, parseFloat(e.target.value))
                      }
                      onFocus={() => setFocusedParam(param.name)}
                      onBlur={() => setFocusedParam(null)}
                      className="slider-input w-full cursor-pointer appearance-none bg-transparent"
                      style={
                        {
                          "--slider-percent": `${percent}%`,
                        } as React.CSSProperties
                      }
                    />
                  </div>

                  {/* Description tooltip */}
                  {focusedParam === param.name && (
                    <motion.p
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1.5 text-xs leading-relaxed text-muted"
                    >
                      {param.description}
                    </motion.p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Output panel */}
        <div className="p-5">
          <div className="mb-2 text-xs font-medium uppercase tracking-wider text-muted">
            Output
          </div>
          <motion.div
            key={JSON.stringify(values)}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="min-h-[120px] rounded-lg border border-border bg-background p-4 text-sm text-foreground"
          >
            {renderOutput(values)}
          </motion.div>
        </div>
      </div>

      {/* Slider styling */}
      <style>{`
        .slider-input::-webkit-slider-runnable-track {
          height: 4px;
          border-radius: 2px;
          background: linear-gradient(
            to right,
            var(--accent-cyan) 0%,
            var(--accent-cyan) var(--slider-percent),
            var(--border) var(--slider-percent),
            var(--border) 100%
          );
        }
        .slider-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--accent-cyan);
          border: 2px solid var(--surface);
          margin-top: -6px;
          cursor: pointer;
          box-shadow: 0 0 6px rgba(0, 240, 255, 0.4);
          transition: box-shadow 0.2s;
        }
        .slider-input::-webkit-slider-thumb:hover {
          box-shadow: 0 0 12px rgba(0, 240, 255, 0.6);
        }
        .slider-input::-moz-range-track {
          height: 4px;
          border-radius: 2px;
          background: var(--border);
        }
        .slider-input::-moz-range-progress {
          height: 4px;
          border-radius: 2px;
          background: var(--accent-cyan);
        }
        .slider-input::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--accent-cyan);
          border: 2px solid var(--surface);
          cursor: pointer;
          box-shadow: 0 0 6px rgba(0, 240, 255, 0.4);
        }
      `}</style>
    </div>
  );
}
