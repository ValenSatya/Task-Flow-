"use client"

import React, { useState, useEffect } from 'react';
import { 
  DndContext, 
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import { 
  SortableContext, 
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { EditTaskModal } from './EditTaskModal';

import { Button } from '@/components/ui/button';
import { Trash2, CheckCircle, RefreshCw, Circle, Paperclip } from "lucide-react"

const COLUMNS = [
  { id: 'TODO', title: 'To Do' },
  { id: 'IN_PROGRESS', title: 'In Progress' },
  { id: 'DONE', title: 'Done' }
];

export function KanbanBoard({ initialTasks, listId }: { initialTasks: any[], listId: number }) {
  const [tasks, setTasks] = useState<any[]>(initialTasks);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setTasks(initialTasks)
  }, [initialTasks])

  const handleToggleSelect = (taskId: number) => {
    setSelectedIds(prev => 
      prev.includes(taskId) 
        ? prev.filter(id => id !== taskId)
        : [...prev, taskId]
    )
  }

  const handleToggleColumnSelect = (columnId: string) => {
    const columnTasks = tasks.filter(t => t.status === columnId).map(t => t.id);
    const allColumnSelected = columnTasks.every(id => selectedIds.includes(id));
    
    if (allColumnSelected) {
      setSelectedIds(prev => prev.filter(id => !columnTasks.includes(id)));
    } else {
      setSelectedIds(prev => [...new Set([...prev, ...columnTasks])]);
    }
  }

  const handleBulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} tasks?`)) return;
    setLoading(true)
    try {
      await Promise.all(
        selectedIds.map(id => fetch(`/api/tasks/${id}`, { method: "DELETE" }))
      )
      setSelectedIds([])
      setTasks(prev => prev.filter((t: any) => !selectedIds.includes(t.id)))
      router.refresh()
    } catch (error) {
      console.error("Failed to delete tasks", error)
    } finally {
      setLoading(false)
    }
  }

  const handleBulkStatus = async (newStatus: string) => {
    setLoading(true)
    try {
      await Promise.all(
        selectedIds.map(id => fetch(`/api/tasks/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        }))
      )
      setSelectedIds([])
      setTasks(prev => prev.map((t: any) => selectedIds.includes(t.id) ? { ...t, status: newStatus } : t))
      router.refresh()
    } catch (error) {
      console.error("Failed to update tasks", error)
    } finally {
      setLoading(false)
    }
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'TODO': return 'todo';
      case 'IN_PROGRESS': return 'progress';
      case 'DONE': return 'done';
      default: return 'todo';
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'LOW': return 'low';
      case 'MEDIUM': return 'medium';
      case 'HIGH': return 'high';
      case 'URGENT': return 'urgent';
      default: return 'low';
    }
  }

  const handleDragStart = (event: any) => {
    setActiveId(event.active.id);
  };

  const handleDragOver = (event: any) => {
    const { active, over } = event;
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    
    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'Column';

    if (!isActiveTask) return;

    // Dropping a Task over another Task
    if (isActiveTask && isOverTask) {
      setTasks((prev) => {
        const activeIndex = prev.findIndex((t) => t.id === activeId);
        const overIndex = prev.findIndex((t) => t.id === overId);
        
        if (prev[activeIndex].status !== prev[overIndex].status) {
          const newTasks = [...prev];
          newTasks[activeIndex] = { ...newTasks[activeIndex], status: prev[overIndex].status };
          // Logic for reordering would go here (e.g. array move)
          return newTasks;
        }
        
        // Return reordered array using dnd-kit arrayMove
        return prev; // simplified for MVP
      });
    }

    // Dropping a Task over an empty Column
    if (isActiveTask && isOverColumn) {
      setTasks((prev) => {
        const activeIndex = prev.findIndex((t) => t.id === activeId);
        const newTasks = [...prev];
        newTasks[activeIndex] = { ...newTasks[activeIndex], status: overId };
        return newTasks;
      });
    }
  };

  const handleDragEnd = async (event: any) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    // Identify final status based on over item
    let newStatus = task.status;
    if (over.data.current?.type === 'Column') {
      newStatus = over.id;
    } else if (over.data.current?.type === 'Task') {
      const overTask = tasks.find(t => t.id === over.id);
      if (overTask) newStatus = overTask.status;
    }

    // Optimistic update done in DragOver, now persist:
    if (newStatus !== initialTasks.find(t => t.id === taskId)?.status) {
      try {
        await fetch(`/api/tasks/${taskId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: newStatus })
        });
        router.refresh();
      } catch (e) {
        console.error("Failed to update task", e);
        // revert state
        setTasks(initialTasks);
      }
    }
  };

  return (
    <div className="h-full relative">
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCorners} 
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-6 h-full overflow-x-auto pb-24">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter(t => t.status === col.id);
            const allSelected = columnTasks.length > 0 && columnTasks.every(t => selectedIds.includes(t.id));
            return (
              <Column key={col.id} id={col.id} title={col.title} onSelectAll={() => handleToggleColumnSelect(col.id)} allSelected={allSelected}>
                <SortableContext items={columnTasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                  {columnTasks.map(task => (
                    <SortableTask 
                      key={task.id} 
                      task={task} 
                      getStatusColor={getStatusColor} 
                      getPriorityColor={getPriorityColor} 
                      selected={selectedIds.includes(task.id)}
                      onToggleSelect={() => handleToggleSelect(task.id)}
                    />
                  ))}
                </SortableContext>
              </Column>
            );
          })}
        </div>
        <DragOverlay>
          {activeId ? (
            <TaskCard task={tasks.find(t => t.id === activeId)} getStatusColor={getStatusColor} getPriorityColor={getPriorityColor} />
          ) : null}
        </DragOverlay>
      </DndContext>

      {selectedIds.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-ink-900 dark:bg-ink-0 dark:border dark:border-ink-300 text-ink-0 dark:text-ink-900 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-6 z-50 animate-in slide-in-from-bottom-5">
          <div className="flex items-center gap-2">
            <span className="bg-accent-600 text-white px-2.5 py-0.5 rounded-full text-sm font-medium">
              {selectedIds.length}
            </span>
            <span className="font-medium">Selected</span>
          </div>
          
          <div className="h-6 w-px bg-ink-700 dark:bg-ink-300" />
          
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="text-ink-300 hover:text-ink-0 dark:hover:text-ink-900 hover:bg-ink-800 dark:hover:bg-ink-100" onClick={() => handleBulkStatus('DONE')} disabled={loading}>
              <CheckCircle className="w-4 h-4 mr-2" /> Mark Done
            </Button>
            <Button size="sm" variant="ghost" className="text-ink-300 hover:text-ink-0 dark:hover:text-ink-900 hover:bg-ink-800 dark:hover:bg-ink-100" onClick={() => handleBulkStatus('IN_PROGRESS')} disabled={loading}>
              <RefreshCw className="w-4 h-4 mr-2" /> Mark In Progress
            </Button>
            <Button size="sm" variant="ghost" className="text-[#FCA5A5] hover:text-[#FECACA] hover:bg-ink-800 dark:hover:bg-ink-100" onClick={handleBulkDelete} disabled={loading}>
              <Trash2 className="w-4 h-4 mr-2" /> Delete
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useDroppable } from '@dnd-kit/core';

function Column({ id, title, children, onSelectAll, allSelected }: any) {
  const { setNodeRef } = useDroppable({
    id,
    data: { type: 'Column' }
  });

  return (
    <div className="flex flex-col w-[300px] shrink-0">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <input 
            type="checkbox" 
            className="w-4 h-4 rounded border-ink-300 text-accent-600 focus:ring-accent-500 cursor-pointer"
            checked={allSelected}
            onChange={onSelectAll}
          />
          <h3 className="font-semibold text-ink-900">{title}</h3>
        </div>
        <Badge variant={title === 'To Do' ? 'todo' : title === 'In Progress' ? 'progress' : 'done'}>
          {React.Children.count(children.props.children)}
        </Badge>
      </div>
      <div 
        ref={setNodeRef}
        className="flex-1 bg-ink-0/50 rounded-lg p-2 min-h-[200px] flex flex-col gap-2 transition-colors"
      >
        {React.Children.count(children.props.children) === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-ink-300 border-2 border-dashed border-ink-150 rounded-lg p-6 opacity-60">
            <span className="text-xs font-medium uppercase tracking-wider">Drop here</span>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  )
}

function SortableTask({ task, getStatusColor, getPriorityColor, selected, onToggleSelect }: any) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'Task', task }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      <TaskCard task={task} getStatusColor={getStatusColor} getPriorityColor={getPriorityColor} selected={selected} onToggleSelect={onToggleSelect} />
    </div>
  )
}

function TaskCard({ task, getStatusColor, getPriorityColor, selected, onToggleSelect }: any) {
  if (!task) return null;
  return (
    <Card className={`p-3 cursor-grab hover:border-accent-500 shadow-sm active:cursor-grabbing group relative transition-all ${selected ? 'border-accent-500 ring-2 ring-accent-500 scale-[1.02]' : ''}`}>
      <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <input 
          type="checkbox" 
          className="w-4 h-4 rounded border-ink-300 text-accent-600 focus:ring-accent-500 cursor-pointer"
          checked={selected}
          onChange={(e) => { e.stopPropagation(); onToggleSelect?.(); }}
          style={{ opacity: selected ? 1 : undefined }}
          onPointerDown={(e) => e.stopPropagation()} // Prevent dnd from catching it
        />
      </div>
      <div className="font-medium text-sm text-ink-900 group-hover:text-accent-600 transition-colors px-6">
        {task.title}
      </div>
          
      {(task.tags?.length > 0 || task.subtasks?.length > 0 || task.attachments?.length > 0) && (
        <div className="flex gap-2 mt-2 flex-wrap px-6 relative z-10">
          {task.tags?.map((tag: any) => (
            <span 
              key={tag.id} 
              className="px-2 py-0.5 text-[10px] uppercase font-bold rounded-full border border-ink-300 text-ink-700"
              style={tag.color ? { backgroundColor: `${tag.color}15`, borderColor: tag.color, color: tag.color } : {}}
            >
              {tag.name}
            </span>
          ))}
          {task.technologies && task.technologies.split(',').map((tech: string, i: number) => (
            <span key={`tech-${i}`} className="px-2 py-0.5 text-[10px] font-medium rounded border border-accent-300 text-accent-600 bg-accent-100/50">
              {tech.trim()}
            </span>
          ))}
          {task.subtasks?.length > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center">
              <CheckCircle className="w-3 h-3 mr-1" />
              {task.subtasks.filter((st: any) => st.is_completed).length}/{task.subtasks.length}
            </span>
          )}
          {task.attachments?.map((att: any) => (
            <a 
              key={att.id}
              href={att.file_url} 
              target="_blank" 
              rel="noreferrer"
              className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center hover:bg-ink-200 transition-colors"
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Paperclip className="w-3 h-3 mr-1 shrink-0" />
              <span className="max-w-[60px] truncate">{att.file_name}</span>
            </a>
          ))}
        </div>
      )}
      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <EditTaskModal task={task} />
      </div>
      <div className="flex flex-wrap gap-2 mb-2 pl-2 mt-3">
        <Badge variant={getStatusColor(task.status)}>{task.status.replace('_', ' ')}</Badge>
        <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
      </div>
      {task.due_date && (
        <div className="text-xs text-ink-500 pl-2">
          Due: {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </div>
      )}
    </Card>
  )
}
