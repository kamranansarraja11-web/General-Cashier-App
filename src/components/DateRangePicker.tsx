import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  CalendarRange,
  ChevronDown,
  ChevronUp,
  Clock,
  RotateCcw,
  Check,
  ArrowRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { formatDateDisplay } from '../utils/formatters';

export type TimeframePreset = 'today' | 'yesterday' | '7days' | '14days' | '30days' | 'custom';

export interface DateRangePickerProps {
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  selectedPreset: TimeframePreset;
  onRangeChange: (start: string, end: string, preset: TimeframePreset) => void;
  className?: string;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  selectedPreset,
  onRangeChange,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tempStart, setTempStart] = useState(startDate);
  const [tempEnd, setTempEnd] = useState(endDate);

  const getTodayStr = (): string => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const getPastDateStr = (daysAgo: number): string => {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const presets: { id: TimeframePreset; label: string; icon: string; getRange: () => [string, string] }[] = [
    {
      id: 'today',
      label: 'Today',
      icon: '⏱️',
      getRange: () => [getTodayStr(), getTodayStr()],
    },
    {
      id: 'yesterday',
      label: 'Yesterday',
      icon: '⏮️',
      getRange: () => [getPastDateStr(1), getPastDateStr(1)],
    },
    {
      id: '7days',
      label: 'Last 7 Days (Week)',
      icon: '📅',
      getRange: () => [getPastDateStr(6), getTodayStr()],
    },
    {
      id: '14days',
      label: 'Last 14 Days (2 Weeks)',
      icon: '📆',
      getRange: () => [getPastDateStr(13), getTodayStr()],
    },
    {
      id: '30days',
      label: 'Last 30 Days (Month)',
      icon: '🗓️',
      getRange: () => [getPastDateStr(29), getTodayStr()],
    },
    {
      id: 'custom',
      label: 'Custom Range',
      icon: '🔍',
      getRange: () => [tempStart, tempEnd],
    },
  ];

  const handleSelectPreset = (presetId: TimeframePreset) => {
    const p = presets.find((item) => item.id === presetId);
    if (!p) return;

    if (presetId === 'custom') {
      setIsOpen(true);
      return;
    }

    const [start, end] = p.getRange();
    setTempStart(start);
    setTempEnd(end);
    onRangeChange(start, end, presetId);
  };

  const handleApplyCustom = () => {
    let s = tempStart;
    let e = tempEnd;
    if (s > e) {
      const temp = s;
      s = e;
      e = temp;
      setTempStart(s);
      setTempEnd(e);
    }
    onRangeChange(s, e, 'custom');
    setIsOpen(false);
  };

  // Shift period back or forward
  const handleShiftPeriod = (direction: 'prev' | 'next') => {
    const sObj = new Date(startDate);
    const eObj = new Date(endDate);
    const diffTime = Math.abs(eObj.getTime() - sObj.getTime());
    const diffDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24))) + 1;

    const multiplier = direction === 'prev' ? -diffDays : diffDays;
    sObj.setDate(sObj.getDate() + multiplier);
    eObj.setDate(eObj.getDate() + multiplier);

    const sStr = sObj.toISOString().split('T')[0];
    const eStr = eObj.toISOString().split('T')[0];

    setTempStart(sStr);
    setTempEnd(eStr);
    onRangeChange(sStr, eStr, 'custom');
  };

  const activePresetObj = presets.find((p) => p.id === selectedPreset);

  // Compute days count in range
  const sDate = new Date(startDate);
  const eDate = new Date(endDate);
  const dayCount = Math.max(1, Math.round((eDate.getTime() - sDate.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Top Main Bar: Selected Range summary and Dropdown Toggle */}
      <div className="bg-slate-900/90 border border-slate-700/80 rounded-xl p-2.5 flex items-center justify-between shadow-md">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <CalendarRange className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-bold text-white tracking-wide">
                {activePresetObj ? activePresetObj.label : 'Timeframe Range'}
              </span>
              <span className="text-[10px] bg-slate-800 text-emerald-400 border border-slate-700 font-mono px-1.5 py-0.2 rounded font-semibold">
                {dayCount} {dayCount === 1 ? 'day' : 'days'}
              </span>
            </div>
            <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5 truncate font-medium">
              <span>{formatDateDisplay(startDate)}</span>
              {startDate !== endDate && (
                <>
                  <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                  <span>{formatDateDisplay(endDate)}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stepper buttons & expand toggle */}
        <div className="flex items-center space-x-1 shrink-0">
          <button
            type="button"
            onClick={() => handleShiftPeriod('prev')}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 active:scale-95 transition"
            title="Previous Period"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleShiftPeriod('next')}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 active:scale-95 transition"
            title="Next Period"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1 transition ${
              isOpen
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
            }`}
          >
            <span>Filter</span>
            {isOpen ? <ChevronUp className="w-3 h-3 ml-0.5" /> : <ChevronDown className="w-3 h-3 ml-0.5" />}
          </button>
        </div>
      </div>

      {/* Quick Preset Buttons Carousel */}
      <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5">
        {presets.map((preset) => {
          const isSelected = selectedPreset === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => handleSelectPreset(preset.id)}
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg whitespace-nowrap transition flex items-center space-x-1 active:scale-95 shrink-0 ${
                isSelected
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-900/30'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-700/50'
              }`}
            >
              <span className="text-[10px]">{preset.icon}</span>
              <span>{preset.label}</span>
              {isSelected && <Check className="w-2.5 h-2.5 ml-0.5 text-white" />}
            </button>
          );
        })}
      </div>

      {/* Expanded Custom Date Range Picker Drawer / Dialog */}
      {isOpen && (
        <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-xl p-3 space-y-3 shadow-2xl animate-fade-in">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-white">
              <CalendarIcon className="w-4 h-4 text-emerald-400" />
              <span>Custom Date Range Selection</span>
            </div>
            <span className="text-[10px] text-slate-400">
              Filter store analytics by specific dates
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1 mb-1">
                <span>Start Date</span>
                <span className="text-slate-500 text-[10px]">(from)</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={tempStart}
                  onChange={(e) => setTempStart(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-1 truncate">
                {formatDateDisplay(tempStart)}
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-300 flex items-center gap-1 mb-1">
                <span>End Date</span>
                <span className="text-slate-500 text-[10px]">(to)</span>
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={tempEnd}
                  onChange={(e) => setTempEnd(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none font-mono"
                />
              </div>
              <div className="text-[10px] text-slate-400 mt-1 truncate">
                {formatDateDisplay(tempEnd)}
              </div>
            </div>
          </div>

          {/* Quick Shortcuts inside expanded panel */}
          <div className="pt-1 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center space-x-1 text-[11px]">
              <span className="text-slate-400 mr-1">Quick:</span>
              <button
                type="button"
                onClick={() => {
                  const today = getTodayStr();
                  setTempStart(today);
                  setTempEnd(today);
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempStart(getPastDateStr(6));
                  setTempEnd(getTodayStr());
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => {
                  setTempStart(getPastDateStr(29));
                  setTempEnd(getTodayStr());
                }}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px]"
              >
                This Month
              </button>
            </div>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-xs text-slate-400 hover:text-white px-2.5 py-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyCustom}
                className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-semibold text-xs px-3.5 py-1.5 rounded-lg transition shadow-sm flex items-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Apply Range</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
