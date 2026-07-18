"use client";

import React, { useCallback, useState, useEffect } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge,
  Handle,
  Position,
  BackgroundVariant
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { EditTaskModal } from './EditTaskModal';
import { CheckCircle, Paperclip } from 'lucide-react';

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

const TaskNode = ({ data }: any) => {
  const { task } = data;
  
  return (
    <Card className="p-3 w-[250px] shadow-lg border-2 border-transparent hover:border-accent-500 transition-colors bg-ink-0 group">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-accent-500 rounded-full border-2 border-ink-0" />
      
      <div className="font-medium text-sm text-ink-900 px-2 pb-2 mt-1">
        {task.title}
      </div>
      
      <div className="flex flex-wrap gap-2 mb-2 px-2">
        <Badge variant={getStatusColor(task.status)}>{task.status.replace('_', ' ')}</Badge>
        <Badge variant={getPriorityColor(task.priority)}>{task.priority}</Badge>
      </div>
      
      {(task.tags?.length > 0 || task.subtasks?.length > 0 || task.attachments?.length > 0) && (
        <div className="flex gap-2 flex-wrap px-2 mt-2">
          {task.subtasks?.length > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center">
              <CheckCircle className="w-3 h-3 mr-1" />
              {task.subtasks.filter((st: any) => st.is_completed).length}/{task.subtasks.length}
            </span>
          )}
          {task.attachments?.length > 0 && (
            <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-ink-150 text-ink-700 flex items-center">
              <Paperclip className="w-3 h-3 mr-1" />
              {task.attachments.length}
            </span>
          )}
        </div>
      )}

      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-ink-0 rounded">
        <EditTaskModal task={task} />
      </div>

      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-accent-500 rounded-full border-2 border-ink-0" />
    </Card>
  );
};

const nodeTypes = {
  taskNode: TaskNode,
};

export function CanvasBoard({ initialTasks, listId }: { initialTasks: any[], listId: number }) {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    // Generate nodes
    const initialNodes = initialTasks.map((t, index) => ({
      id: t.id.toString(),
      type: 'taskNode',
      position: { x: t.canvas_x ?? (index * 280), y: t.canvas_y ?? 100 },
      data: { task: t },
    }));

    // Generate edges
    const initialEdges: Edge[] = [];
    initialTasks.forEach(t => {
      if (t.dependents) {
        t.dependents.forEach((dep: any) => {
          initialEdges.push({
            id: `e${dep.source_id}-${dep.target_id}`,
            source: dep.source_id.toString(),
            target: dep.target_id.toString(),
            animated: true,
            style: { stroke: '#4F46E5', strokeWidth: 2 }
          });
        });
      }
    });

    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialTasks, setNodes, setEdges]);

  const onConnect = useCallback(
    async (params: Connection) => {
      setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#4F46E5', strokeWidth: 2 } }, eds));
      // Save to database
      try {
        await fetch('/api/dependencies', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source_id: parseInt(params.source!),
            target_id: parseInt(params.target!)
          })
        });
      } catch (e) {
        console.error("Failed to save dependency", e);
      }
    },
    [setEdges],
  );

  const onNodeDragStop = useCallback(async (event: any, node: any) => {
    try {
      await fetch(`/api/tasks/${node.id}/position`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canvas_x: node.position.x,
          canvas_y: node.position.y
        })
      });
    } catch (e) {
      console.error("Failed to save node position", e);
    }
  }, []);
  
  const onEdgesDelete = useCallback(async (edgesToDelete: Edge[]) => {
    for (const edge of edgesToDelete) {
      try {
        await fetch('/api/dependencies', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source_id: parseInt(edge.source),
            target_id: parseInt(edge.target)
          })
        });
      } catch (e) {
        console.error("Failed to delete dependency", e);
      }
    }
  }, []);

  return (
    <div style={{ width: '100%', height: '100%' }} className="bg-ink-100/50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeDragStop={onNodeDragStop}
        onEdgesDelete={onEdgesDelete}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls />
        <MiniMap zoomable pannable nodeColor="#4F46E5" maskColor="rgba(0,0,0,0.1)" />
        <Background variant={BackgroundVariant.Dots} gap={24} size={2} color="#E4E4E7" />
      </ReactFlow>
    </div>
  );
}
