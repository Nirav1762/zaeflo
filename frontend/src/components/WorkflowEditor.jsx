import { useCallback, useEffect, useRef, useState } from "react";

import { ReactFlow, Background, Controls, MiniMap, addEdge, useNodesState, useEdgesState, Handle, Position } from "@xyflow/react";

import "@xyflow/react/dist/style.css";

// Custom workflow node
function CustomNode({ data }) {
  return (
    <div className="min-w-42.5 rounded-xl border border-component-border bg-input-bg p-4 shadow-lg">
      <Handle type="target" position={Position.Top} className="h-3! w-3! bg-theme-purple!" />

      <h3 className="font-semibold text-primary">{data.label}</h3>

      <p className="mt-1 text-sm text-secondary">{data.description}</p>

      <Handle type="source" position={Position.Bottom} className="h-3! w-3! bg-theme-purple!" />
    </div>
  );
}

const nodeTypes = {
  custom: CustomNode,
};

export default function WorkflowEditor() {
  const workflowRef = useRef(null);
  const [workflowHeight, setWorkflowHeight] = useState(null);

  const [nodes, setNodes, onNodesChange] = useNodesState([
    {
      id: "1",
      type: "custom",
      position: { x: 100, y: 100 },
      data: {
        label: "Trigger",
        description: "Start workflow",
      },
    },
    {
      id: "2",
      type: "custom",
      position: { x: 400, y: 100 },
      data: {
        label: "AI Agent",
        description: "Process data",
      },
    },
  ]);

  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  const onConnect = useCallback((params) => setEdges((eds) => addEdge(params, eds)), [setEdges]);

  const addNode = () => {
    const id = crypto.randomUUID();

    setNodes((nds) => [
      ...nds,
      {
        id,
        type: "custom",
        position: { x: 200, y: 300 },
        data: {
          label: "New Node",
          description: "Configure this node",
        },
      },
    ]);
  };

  // Calculate available component height
  useEffect(() => {
    const updateHeight = () => {
      if (!workflowRef.current) return;

      const top = workflowRef.current.getBoundingClientRect().top;
      const availableHeight = window.innerHeight - top - 20;

      setWorkflowHeight(Math.max(0, availableHeight));
    };

    updateHeight();

    window.addEventListener("resize", updateHeight);

    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  return (
    <div ref={workflowRef} style={{ height: workflowHeight ?? "auto" }} className="w-full min-h-0 flex flex-col overflow-hidden bg-component-bg relative rounded-xl border border-component-border">
      {/* Toolbar */}
      <button onClick={addNode} className="flex items-center absolute top-5 right-5 rounded-lg border border-component-border px-3 py-3 bg-control-button-bg z-2">
        <span className="material-symbols-outlined text-[16px]! font-bold! text-primary! leading-none!">add</span>
      </button>

      {/* Workflow Canvas */}
      <div className="flex-1 min-h-0 w-full">
        <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} fitView>
          <Background />
        </ReactFlow>
      </div>
    </div>
  );
}
