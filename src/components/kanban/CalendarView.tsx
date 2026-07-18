import React, { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2 } from 'lucide-react';
import { EditTaskModal } from './EditTaskModal';

export function CalendarView({ initialTasks }: { initialTasks: any[] }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  
  // Get the start and end of the week to ensure the grid starts on Sunday and ends on Saturday
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const dateFormat = "MMMM yyyy";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="flex flex-col h-full bg-ink-0 rounded-lg shadow-sm border border-ink-150 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-ink-150">
        <div className="flex items-center gap-2 text-ink-900 font-semibold text-lg">
          <CalendarIcon className="w-5 h-5 text-accent-500" />
          {format(currentMonth, dateFormat)}
        </div>
        <div className="flex gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-ink-100 rounded-md text-ink-700 transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={() => setCurrentMonth(new Date())} className="px-3 py-1 hover:bg-ink-100 rounded-md text-sm font-medium text-ink-700 transition-colors">
            Today
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-ink-100 rounded-md text-ink-700 transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Days Header */}
      <div className="grid grid-cols-7 border-b border-ink-150 bg-ink-100">
        {weekDays.map(day => (
          <div key={day} className="py-2 text-center text-xs font-semibold text-ink-500 uppercase">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 grid grid-cols-7 grid-rows-5 overflow-y-auto">
        {days.map((day, i) => {
          // Find tasks for this day
          const dayTasks = initialTasks.filter(task => 
            task.due_date && isSameDay(new Date(task.due_date), day)
          );

          const isCurrentMonth = isSameMonth(day, monthStart);
          const isToday = isSameDay(day, new Date());

          return (
            <div 
              key={day.toString()} 
              className={`min-h-[120px] p-2 border-r border-b border-ink-150 transition-colors ${
                !isCurrentMonth ? 'bg-ink-100/50' : 'bg-ink-0'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${
                  isToday ? 'bg-accent-500 text-ink-0' : (isCurrentMonth ? 'text-ink-900' : 'text-ink-300')
                }`}>
                  {format(day, 'd')}
                </span>
              </div>
              <div className="flex flex-col gap-1 overflow-y-auto max-h-[80px]">
                {dayTasks.map(task => (
                  <EditTaskModal key={task.id} task={task}>
                    <div 
                      className={`text-xs px-2 py-1 rounded truncate cursor-pointer transition-colors ${
                        task.status === 'DONE' 
                          ? 'bg-ink-150 text-ink-500 line-through' 
                          : 'bg-accent-100 text-accent-600 hover:bg-accent-500 hover:text-ink-0'
                      }`}
                    >
                      {task.status === 'DONE' && <CheckCircle2 className="inline w-3 h-3 mr-1" />}
                      {task.title}
                    </div>
                  </EditTaskModal>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
