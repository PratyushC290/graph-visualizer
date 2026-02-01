import { useState, useMemo } from 'react';
import { DashboardLayout } from './layouts/DashboardLayout';
import { Sidebar } from './components/Sidebar';
import { GraphCanvas } from './components/GraphCanvas';
import { parseEdgeList } from './utils/parser';

function App() {
  const [input, setInput] = useState<string>('1 2\n2 3\n3 1\n3 4');
  const [isDirected, setIsDirected] = useState<boolean>(false);

  // Parse data derived from input
  const graphData = useMemo(() => {
    return parseEdgeList(input);
  }, [input]);

  return (
    <DashboardLayout
      sidebar={
        <Sidebar
          initialInput={input}
          onVisualize={setInput}
          isDirected={isDirected}
          setIsDirected={setIsDirected}
          nodeCount={graphData.nodes.length}
        />
      }
    >
      <GraphCanvas data={graphData} isDirected={isDirected} />
    </DashboardLayout>
  );
}

export default App;

