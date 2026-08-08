import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Grid,
  CalendarDays,
  Clock,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { DateRange } from '../types';
import { formatMonthYear, getCurrentMonthKey, formatDateBR } from '../utils/formatters';

interface MonthCalendarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMonthKey: string;
  onMonthChange: (newMonthKey: string) => void;
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
  customDateRange?: DateRange | null;
  onSelectDateRange?: (range: DateRange | null) => void;
}

const MONTH_NAMES_FULL = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const MONTH_NAMES_SHORT = [
  'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
  'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

const DAYS_OF_WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const MonthCalendarPickerModal: React.FC<MonthCalendarPickerModalProps> = ({
  isOpen,
  onClose,
  currentMonthKey,
  onMonthChange,
  selectedDate,
  onSelectDate,
  customDateRange,
  onSelectDateRange,
}) => {
  if (!isOpen) return null;

  // Parse current year & month
  const [yearStr, monthStr] = currentMonthKey.split('-');
  const initialYear = parseInt(yearStr, 10) || new Date().getFullYear();
  const initialMonthIndex = (parseInt(monthStr, 10) || 1) - 1;

  const [pickerYear, setPickerYear] = useState<number>(initialYear);
  const [pickerMonthIndex, setPickerMonthIndex] = useState<number>(initialMonthIndex);
  const [viewMode, setViewMode] = useState<'calendar' | 'range' | 'months'>('range');

  // Custom range temporary state
  const [tempStartDate, setTempStartDate] = useState<string>(
    customDateRange?.startDate || `${initialYear}-${String(initialMonthIndex + 1).padStart(2, '0')}-01`
  );
  const [tempEndDate, setTempEndDate] = useState<string>(
    customDateRange?.endDate || `${initialYear}-${String(initialMonthIndex + 1).padStart(2, '0')}-28`
  );

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonthIndex = today.getMonth();
  const todayDay = today.getDate();
  const todayISO = today.toISOString().substring(0, 10);

  // Navigation handlers
  const handlePrevYear = () => setPickerYear((y) => y - 1);
  const handleNextYear = () => setPickerYear((y) => y + 1);

  const handlePrevMonth = () => {
    if (pickerMonthIndex === 0) {
      setPickerMonthIndex(11);
      setPickerYear((y) => y - 1);
    } else {
      setPickerMonthIndex((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (pickerMonthIndex === 11) {
      setPickerMonthIndex(0);
      setPickerYear((m) => m + 1);
    } else {
      setPickerMonthIndex((m) => m + 1);
    }
  };

  // Select month directly
  const handleSelectMonth = (monthIndex: number) => {
    setPickerMonthIndex(monthIndex);
    const newKey = `${pickerYear}-${String(monthIndex + 1).padStart(2, '0')}`;
    if (onSelectDateRange) {
      onSelectDateRange(null);
    }
    onMonthChange(newKey);
    onClose();
  };

  // Select specific day in calendar
  const handleSelectDay = (day: number) => {
    const formattedMonth = String(pickerMonthIndex + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const dateISO = `${pickerYear}-${formattedMonth}-${formattedDay}`;

    if (viewMode === 'range') {
      if (!tempStartDate || (tempStartDate && tempEndDate)) {
        setTempStartDate(dateISO);
        setTempEndDate('');
      } else {
        if (dateISO < tempStartDate) {
          setTempEndDate(tempStartDate);
          setTempStartDate(dateISO);
        } else {
          setTempEndDate(dateISO);
        }
      }
    } else {
      const newMonthKey = `${pickerYear}-${formattedMonth}`;
      onMonthChange(newMonthKey);
      if (onSelectDate) {
        onSelectDate(dateISO);
      }
      if (onSelectDateRange) {
        onSelectDateRange(null);
      }
      onClose();
    }
  };

  const handleApplyRange = () => {
    if (!tempStartDate) return;
    const end = tempEndDate || tempStartDate;
    if (onSelectDateRange) {
      onSelectDateRange({ startDate: tempStartDate, endDate: end });
    }
    onClose();
  };

  const handleClearRange = () => {
    if (onSelectDateRange) {
      onSelectDateRange(null);
    }
    onMonthChange(getCurrentMonthKey());
    onClose();
  };

  const handleJumpToToday = () => {
    const currentKey = getCurrentMonthKey();
    if (onSelectDateRange) {
      onSelectDateRange(null);
    }
    onMonthChange(currentKey);
    setPickerYear(todayYear);
    setPickerMonthIndex(todayMonthIndex);
    if (onSelectDate) {
      const formattedMonth = String(todayMonthIndex + 1).padStart(2, '0');
      const formattedDay = String(todayDay).padStart(2, '0');
      onSelectDate(`${todayYear}-${formattedMonth}-${formattedDay}`);
    }
    onClose();
  };

  // Quick preset shortcuts
  const handleQuickPreset = (preset: 'next15' | 'last30' | 'thisMonth' | 'thisYear') => {
    if (preset === 'next15') {
      const start = new Date();
      const end = new Date();
      end.setDate(end.getDate() + 15);
      const sStr = start.toISOString().substring(0, 10);
      const eStr = end.toISOString().substring(0, 10);
      setTempStartDate(sStr);
      setTempEndDate(eStr);
      if (onSelectDateRange) onSelectDateRange({ startDate: sStr, endDate: eStr });
      onClose();
    } else if (preset === 'last30') {
      const start = new Date();
      start.setDate(start.getDate() - 30);
      const end = new Date();
      const sStr = start.toISOString().substring(0, 10);
      const eStr = end.toISOString().substring(0, 10);
      setTempStartDate(sStr);
      setTempEndDate(eStr);
      if (onSelectDateRange) onSelectDateRange({ startDate: sStr, endDate: eStr });
      onClose();
    } else if (preset === 'thisMonth') {
      const sStr = `${todayYear}-${String(todayMonthIndex + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(todayYear, todayMonthIndex + 1, 0).getDate();
      const eStr = `${todayYear}-${String(todayMonthIndex + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
      setTempStartDate(sStr);
      setTempEndDate(eStr);
      if (onSelectDateRange) onSelectDateRange({ startDate: sStr, endDate: eStr });
      onClose();
    } else if (preset === 'thisYear') {
      const sStr = `${todayYear}-01-01`;
      const eStr = `${todayYear}-12-31`;
      setTempStartDate(sStr);
      setTempEndDate(eStr);
      if (onSelectDateRange) onSelectDateRange({ startDate: sStr, endDate: eStr });
      onClose();
    }
  };

  // Calculate calendar days for grid
  const daysInMonth = new Date(pickerYear, pickerMonthIndex + 1, 0).getDate();
  const firstDayOfWeek = new Date(pickerYear, pickerMonthIndex, 1).getDay(); // 0 = Sun

  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyPaddingArray = Array.from({ length: firstDayOfWeek }, (_, i) => i);

  // Available year choices for dropdown
  const yearOptions = Array.from({ length: 11 }, (_, i) => todayYear - 5 + i);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-slate-950/80 backdrop-blur-sm transition-all">
      <div
        className="relative w-full max-w-md bg-white dark:bg-[#121214] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-all animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                Filtro de Calendário & Período
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selecione um intervalo de datas ou mês específico
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* View Toggle Tabs */}
        <div className="flex items-center justify-between px-4 pt-3 pb-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 gap-2">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold overflow-x-auto">
            <button
              onClick={() => setViewMode('range')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                viewMode === 'range'
                  ? 'bg-white dark:bg-[#121214] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Intervalo (De... Até)</span>
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-[#121214] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Dia Único</span>
            </button>
            <button
              onClick={() => setViewMode('months')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all whitespace-nowrap ${
                viewMode === 'months'
                  ? 'bg-white dark:bg-[#121214] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Meses</span>
            </button>
          </div>

          {/* Year selector dropdown */}
          <div className="flex items-center gap-0.5 shrink-0">
            <button
              onClick={handlePrevYear}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="Ano anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <select
              value={pickerYear}
              onChange={(e) => setPickerYear(parseInt(e.target.value, 10))}
              className="bg-transparent font-bold text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer border border-slate-300 dark:border-slate-700 rounded-lg px-1.5 py-0.5"
            >
              {yearOptions.map((y) => (
                <option key={y} value={y} className="bg-white dark:bg-[#121214] text-slate-900 dark:text-white">
                  {y}
                </option>
              ))}
            </select>
            <button
              onClick={handleNextYear}
              className="p-1 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              title="Próximo ano"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {viewMode === 'range' ? (
            /* Range Selection Mode */
            <div className="space-y-4">
              {/* Range Inputs & Indicator */}
              <div className="p-3 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                  Período do Filtro Personalizado
                </span>
                <div className="grid grid-cols-2 gap-2 items-center">
                  <div>
                    <label className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium mb-0.5">
                      Data Inicial (De)
                    </label>
                    <input
                      type="date"
                      value={tempStartDate}
                      onChange={(e) => setTempStartDate(e.target.value)}
                      className="w-full px-2 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-[#121214] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/40"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] text-slate-400 dark:text-slate-500 block font-medium mb-0.5">
                      Data Final (Até)
                    </label>
                    <input
                      type="date"
                      value={tempEndDate}
                      onChange={(e) => setTempEndDate(e.target.value)}
                      className="w-full px-2 py-1 text-xs font-semibold rounded-lg bg-white dark:bg-[#121214] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500/40"
                    />
                  </div>
                </div>

                {tempStartDate && (
                  <div className="pt-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 flex items-center justify-between">
                    <span>
                      Exibindo de <strong>{formatDateBR(tempStartDate)}</strong> até{' '}
                      <strong>{formatDateBR(tempEndDate || tempStartDate)}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Quick Presets Pills */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block px-1">
                  Atalhos Rápidos:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    onClick={() => handleQuickPreset('next15')}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 transition-all"
                  >
                    Próximos 15 dias
                  </button>
                  <button
                    onClick={() => handleQuickPreset('last30')}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Últimos 30 dias
                  </button>
                  <button
                    onClick={() => handleQuickPreset('thisMonth')}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Este Mês Inteiro
                  </button>
                  <button
                    onClick={() => handleQuickPreset('thisYear')}
                    className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
                  >
                    Ano Atual ({todayYear})
                  </button>
                </div>
              </div>

              {/* Grid Calendar for picking on range */}
              <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-3">
                <div className="flex items-center justify-between px-1">
                  <button
                    onClick={handlePrevMonth}
                    className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <h4 className="font-bold text-xs text-slate-900 dark:text-white">
                    {MONTH_NAMES_FULL[pickerMonthIndex]} {pickerYear}
                  </h4>
                  <button
                    onClick={handleNextMonth}
                    className="p-1 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 text-center">
                  {DAYS_OF_WEEK.map((d) => (
                    <span key={d} className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                      {d}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {emptyPaddingArray.map((i) => (
                    <div key={`empty-${i}`} className="h-8" />
                  ))}

                  {daysArray.map((day) => {
                    const formattedMonth = String(pickerMonthIndex + 1).padStart(2, '0');
                    const formattedDay = String(day).padStart(2, '0');
                    const dayDateISO = `${pickerYear}-${formattedMonth}-${formattedDay}`;

                    const isStart = tempStartDate === dayDateISO;
                    const isEnd = tempEndDate === dayDateISO;
                    const isInRange =
                      tempStartDate && tempEndDate && dayDateISO >= tempStartDate && dayDateISO <= tempEndDate;

                    return (
                      <button
                        key={day}
                        onClick={() => handleSelectDay(day)}
                        className={`h-8 w-8 mx-auto rounded-lg flex items-center justify-center text-xs font-semibold transition-all relative ${
                          isStart || isEnd
                            ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                            : isInRange
                            ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : viewMode === 'calendar' ? (
            /* Single Day Mode */
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{MONTH_NAMES_FULL[pickerMonthIndex]}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{pickerYear}</span>
                </h4>

                <button
                  onClick={handleNextMonth}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center">
                {DAYS_OF_WEEK.map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1 text-center">
                {emptyPaddingArray.map((i) => (
                  <div key={`empty-${i}`} className="h-9" />
                ))}

                {daysArray.map((day) => {
                  const isToday =
                    pickerYear === todayYear &&
                    pickerMonthIndex === todayMonthIndex &&
                    day === todayDay;

                  const formattedMonth = String(pickerMonthIndex + 1).padStart(2, '0');
                  const formattedDay = String(day).padStart(2, '0');
                  const dayDateISO = `${pickerYear}-${formattedMonth}-${formattedDay}`;

                  const isSelectedDate = selectedDate === dayDateISO;

                  return (
                    <button
                      key={day}
                      onClick={() => handleSelectDay(day)}
                      className={`h-9 w-9 mx-auto rounded-xl flex items-center justify-center text-xs font-semibold transition-all relative ${
                        isSelectedDate
                          ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                          : isToday
                          ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-500/30'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* 12 Months Grid View */
            <div className="grid grid-cols-3 gap-2.5 py-1">
              {MONTH_NAMES_FULL.map((name, idx) => {
                const isSelected =
                  pickerYear === initialYear && idx === initialMonthIndex && !customDateRange;
                const isCurrentRealMonth =
                  pickerYear === todayYear && idx === todayMonthIndex;

                return (
                  <button
                    key={name}
                    onClick={() => handleSelectMonth(idx)}
                    className={`py-3 px-2 rounded-xl text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 border ${
                      isSelected
                        ? 'bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/30'
                        : isCurrentRealMonth
                        ? 'bg-indigo-50 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-400'
                        : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-indigo-500/40 hover:text-indigo-600 dark:hover:text-indigo-400'
                    }`}
                  >
                    <span>{MONTH_NAMES_SHORT[idx]}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
          {viewMode === 'range' ? (
            <div className="flex items-center justify-between gap-2">
              <button
                onClick={handleClearRange}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Limpar Filtro</span>
              </button>

              <button
                onClick={handleApplyRange}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/25 flex items-center gap-1.5 transition-all"
              >
                <span>Aplicar Intervalo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <button
                onClick={handleJumpToToday}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors flex items-center gap-1"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Mês Atual (Hoje)</span>
              </button>

              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
              >
                Fechar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
