import { useState } from 'react';
import { Play, RotateCcw, Settings2 } from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  initialInput: string;
  onVisualize: (value: string) => void;
  isDirected: boolean;
  setIsDirected: (value: boolean) => void;
  nodeCount: number;
}

export function Sidebar({ initialInput, onVisualize, isDirected, setIsDirected, nodeCount }: SidebarProps) {
  const [localInput, setLocalInput] = useState(initialInput);

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="flex items-center gap-3 pb-4 border-b border-neutral-800">
        <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
          <Settings2 size={24} />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight">GraphViz</h1>
          <p className="text-xs text-neutral-500 font-medium">CP Visualizer</p>
        </div>
      </div>

      <div className="space-y-4 flex-1">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Parameters</label>
          <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-800/50 border border-neutral-800">
            <span className="text-sm font-medium">Directed Graph</span>
            <button
              onClick={() => setIsDirected(!isDirected)}
              className={`w-11 h-6 rounded-full transition-colors relative ${isDirected ? 'bg-indigo-600' : 'bg-neutral-600'}`}
            >
              <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${isDirected ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 h-full max-h-[50%]">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Input (Edge List)</label>
            <span className="text-xs text-neutral-500">{nodeCount} Nodes</span>
          </div>
          <textarea
            value={localInput}
            onChange={(e) => setLocalInput(e.target.value)}
            className="flex-1 w-full bg-neutral-900 border border-neutral-800 rounded-lg p-3 text-sm font-mono text-neutral-300 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all placeholder:text-neutral-700"
            placeholder="1 2&#10;2 3&#10;3 1"
          />
        </div>
      </div>

      <div className="mt-auto space-y-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onVisualize(localInput)}
          className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium shadow-lg shadow-indigo-900/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Play size={18} fill="currentColor" /> Visualize
        </motion.button>
        <button
            onClick={() => {
                setLocalInput('');
                onVisualize('');
            }}
            className="w-full py-3 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw size={18} /> Reset
        </button>
      </div>
    </div>
  );
}
