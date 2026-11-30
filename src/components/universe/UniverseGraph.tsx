"use client";

/**
 * The interactive Universe Map canvas (React Flow).
 *
 * - NotebookLM-style pannable/zoomable knowledge graph
 * - cluster-aware radial layout around the focus title
 * - click a node → sidebar details; click an edge → connection details
 * - minimap, controls and a color-coded connection legend
 * - appearance edges light up when a character node is selected
 */

import { useCallback, useEffect, useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  type Edge,
  type EdgeMouseHandler,
  type NodeMouseHandler,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { MediaNode } from "@/components/universe/MediaNode";
import { CharacterNode } from "@/components/universe/CharacterNode";
import { ConnectionLegend } from "@/components/universe/ConnectionLegend";
import {
  buildUniverseGraph,
  type GraphFilters,
} from "@/lib/universe/graph-builder";
import type {
  UniverseCharacterDTO,
  UniverseConnectionDTO,
  UniverseMediaDTO,
} from "@/lib/universe/types";

const NODE_TYPES: NodeTypes = { media: MediaNode, character: CharacterNode };

export interface UniverseGraphProps {
  media: UniverseMediaDTO[];
  characters: UniverseCharacterDTO[];
  connections: UniverseConnectionDTO[];
  focusSlug: string;
  filters: GraphFilters;
  selectedSlug: string | null;
  watched: Set<string>;
  onSelectNode: (slug: string | null) => void;
  onSelectEdge: (connection: UniverseConnectionDTO) => void;
}

export function UniverseGraph({
  media,
  characters,
  connections,
  focusSlug,
  filters,
  selectedSlug,
  watched,
  onSelectNode,
  onSelectEdge,
}: UniverseGraphProps) {
  const graph = useMemo(
    () =>
      buildUniverseGraph({
        media,
        characters,
        connections,
        focusSlug,
        filters,
        selectedSlug,
        watched,
      }),
    [media, characters, connections, focusSlug, filters, selectedSlug, watched],
  );

  const onNodeClick: NodeMouseHandler = useCallback(
    (_event, node) => {
      onSelectNode(selectedSlug === node.id ? null : node.id);
    },
    [onSelectNode, selectedSlug],
  );

  const onEdgeClick: EdgeMouseHandler = useCallback(
    (_event, edge) => {
      const data = (edge as Edge & { data?: { connection?: UniverseConnectionDTO } }).data;
      if (data?.connection) onSelectEdge(data.connection);
    },
    [onSelectEdge],
  );

  // Clicking the pane clears the selection.
  const onPaneClick = useCallback(() => onSelectNode(null), [onSelectNode]);

  // Keyboard: Escape clears selection (also handled by parent views).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onSelectNode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSelectNode]);

  return (
    <div className="relative h-full w-full" style={{ minHeight: 520 }}>
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={NODE_TYPES}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.18, maxZoom: 1 }}
        minZoom={0.15}
        maxZoom={2}
        nodesDraggable
        nodesConnectable={false}
        elementsSelectable
        className="bg-transparent"
      >
        <Background variant={BackgroundVariant.Dots} gap={26} size={1.4} color="hsl(var(--border))" />
        <Controls
          showInteractive={false}
          className="!border !border-border !bg-card !text-foreground [&_button]:!border-border [&_button]:!bg-card [&_button]:!text-foreground [&_button:hover]:!bg-accent"
        />
        <MiniMap
          pannable
          zoomable
          maskColor="hsl(var(--background) / 0.75)"
          className="!border !border-border !bg-card"
          nodeColor={(node) => {
            const data = node.data as { media?: { accent?: string }; character?: { colorKey?: string } };
            const accent = data?.media?.accent ?? data?.character?.colorKey ?? "violet";
            return (
              {
                violet: "#7C3AED",
                emerald: "#10B981",
                amber: "#F59E0B",
                rose: "#F43F5E",
                teal: "#14B8A6",
                slate: "#64748B",
              }[accent] ?? "#7C3AED"
            );
          }}
        />
      </ReactFlow>

      <ConnectionLegend />

      <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-border bg-background/85 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur-sm">
        Drag to pan · scroll to zoom · click a title for details · {graph.visibleCount} titles on
        canvas
      </p>
    </div>
  );
}
