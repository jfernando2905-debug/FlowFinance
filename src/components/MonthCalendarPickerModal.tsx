import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Check,
  Grid,
  CalendarDays
} from 'lucide-react';
import { formatMonthYear, getCurrentMonthKey } from '../utils/formatters';

interface MonthCalendarPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMonthKey: string;
  onMonthChange: (newMonthKey: string) => void;
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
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
}) => {
  if (!isOpen) return null;

  // Parse current year & month
  const [yearStr, monthStr] = currentMonthKey.split('-');
  const initialYear = parseInt(yearStr, 10) || new Date().getFullYear();
  const initialMonthIndex = (parseInt(monthStr, 10) || 1) - 1;

  const [pickerYear, setPickerYear] = useState<number>(initialYear);
  const [pickerMonthIndex, setPickerMonthIndex] = useState<number>(initialMonthIndex);
  const [viewMode, setViewMode] = useState<'calendar' | 'months'>('calendar');

  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonthIndex = today.getMonth();
  const todayDay = today.getDate();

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
      setPickerYear((y) => y + 1);
    } else {
      setPickerMonthIndex((m) => m + 1);
    }
  };

  // Select month directly
  const handleSelectMonth = (monthIndex: number) => {
    setPickerMonthIndex(monthIndex);
    const newKey = `${pickerYear}-${String(monthIndex + 1).padStart(2, '0')}`;
    onMonthChange(newKey);
    onClose();
  };

  // Select specific day in calendar
  const handleSelectDay = (day: number) => {
    const formattedMonth = String(pickerMonthIndex + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const newMonthKey = `${pickerYear}-${formattedMonth}`;
    const dateISO = `${pickerYear}-${formattedMonth}-${formattedDay}`;

    onMonthChange(newMonthKey);
    if (onSelectDate) {
      onSelectDate(dateISO);
    }
    onClose();
  };

  const handleJumpToToday = () => {
    const currentKey = getCurrentMonthKey();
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
        className="relative w-full max-w-sm bg-white dark:bg-[#121214] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-all animate-in fade-in zoom-in-95 duration-200"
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
                Selecionar Mês / Data
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Escolha o período de referência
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
        <div className="flex items-center justify-between px-4 pt-3 pb-2 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1 bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-[#121214] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Dias</span>
            </button>
            <button
              onClick={() => setViewMode('months')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition-all ${
                viewMode === 'months'
                  ? 'bg-white dark:bg-[#121214] text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Meses</span>
            </button>
          </div>

          {/* Year selector dropdown / controls */}
          <div className="flex items-center gap-1">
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
              className="bg-transparent font-bold text-xs text-slate-900 dark:text-white focus:outline-none cursor-pointer border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-0.5"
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
        <div className="p-4 space-y-4">
          {viewMode === 'calendar' ? (
            /* Days Calendar View */
            <div className="space-y-3">
              {/* Month Header Nav */}
              <div className="flex items-center justify-between px-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>{MONTH_NAMES_FULL[pickerMonthIndex]}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">{pickerYear}</span>
                </h4>

                <button
                  onClick={handleNextMonth}
                  className="p-1.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Days of Week Row */}
              <div className="grid grid-cols-7 text-center">
                {DAYS_OF_WEEK.map((d) => (
                  <span key={d} className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                    {d}
                  </span>
                ))}
              </div>

              {/* Days Grid */}
              <div className="grid grid-cols-7 gap-1 text-center">
                {emptyPaddingArray.map((i) => (
                  <div key={`empty-${i}`} className="h-9" />
                ))}

                {daysArray.map((day) => {
                  const isCurrentSelectionMonth =
                    pickerYear === initialYear && pickerMonthIndex === initialMonthIndex;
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
                  pickerYear === initialYear && idx === initialMonthIndex;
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
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800">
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
      </div>
    </div>
  );
};
