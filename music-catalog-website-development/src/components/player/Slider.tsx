"use client";

import { useState, type CSSProperties } from "react";

interface SliderProps {
  value: number;
  min?: number;
  max: number;
  step?: number;
  label: string;
  valueText?: string;
  /** Живое изменение значения */
  onChange: (value: number) => void;
  /**
   * Если задан — слайдер работает в режиме "перетаскивания": во время drag значение
   * не отправляется, пока пользователь не отпустит указатель (удобно для перемотки).
   */
  onCommit?: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export default function Slider({
  value,
  min = 0,
  max,
  step = 1,
  label,
  valueText,
  onChange,
  onCommit,
  disabled,
  className = "",
}: SliderProps) {
  const [dragValue, setDragValue] = useState<number | null>(null);
  const shown = dragValue ?? value;
  const safeMax = max > min ? max : min + 1;
  const fill = Math.min(100, Math.max(0, ((shown - min) / (safeMax - min)) * 100));

  const commit = () => {
    if (dragValue !== null) {
      (onCommit ?? onChange)(dragValue);
      setDragValue(null);
    }
  };

  return (
    <input
      type="range"
      className={`range ${className}`}
      min={min}
      max={safeMax}
      step={step}
      value={Math.min(Math.max(shown, min), safeMax)}
      disabled={disabled}
      aria-label={label}
      aria-valuetext={valueText}
      style={{ "--fill": `${fill}%` } as CSSProperties}
      onChange={(e) => {
        const v = Number(e.target.value);
        if (onCommit) {
          // pointer drag → копим локально; клавиатура → применяем сразу
          if (dragValue !== null) setDragValue(v);
          else onCommit(v);
        } else {
          onChange(v);
        }
      }}
      onPointerDown={() => {
        if (onCommit) setDragValue(value);
      }}
      onPointerUp={commit}
      onPointerCancel={commit}
      onBlur={commit}
    />
  );
}
