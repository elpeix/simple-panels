import { useRef } from "react";
import Group from "./Group";
import type { GroupHandle } from "./Group";
import { Panel, type PanelHandle } from "./Panel";
import Separator from "./Separator";

function App() {
  const groupRef = useRef<GroupHandle>(null);
  const sidePanelRef = useRef<PanelHandle>(null);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        padding: "20px",
        boxSizing: "border-box",
        background: "#1a1a1a",
        color: "white",
        display: "flex",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        <h1 style={{ margin: 0, fontSize: "1.5rem" }}>
          Simple Panels API Demo
        </h1>
        <button
          onClick={() => sidePanelRef.current?.collapse()}
          style={{ padding: "8px 16px", cursor: "pointer" }}
        >
          Collapse P1
        </button>
        <button
          onClick={() => sidePanelRef.current?.expand()}
          style={{ padding: "8px 16px", cursor: "pointer" }}
        >
          Expand P1
        </button>

        <button
          onClick={() => {
            const states = groupRef.current?.getCollapsedStates();
            if (states && states[0]) {
              sidePanelRef.current?.expand();
            } else {
              sidePanelRef.current?.collapse();
            }
          }}
          style={{ padding: "8px 16px", cursor: "pointer" }}
        >
          Toggle P1
        </button>

        <button
          onClick={() => groupRef.current?.setSizes([33, 33, 34])}
          style={{ padding: "8px 16px", cursor: "pointer" }}
        >
          Reset Layout (1/3)
        </button>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <Group
          ref={groupRef}
          direction="horizontal"
          storageId="main-layout"
          onResizeStart={() => console.log("Resize started")}
          onResizeEnd={(sizes) =>
            console.log("Resize ended, new sizes:", sizes)
          }
        >
          <Panel
            ref={sidePanelRef}
            collapsible
            collapseThreshold={15}
            minSize={10}
            maxSize={40}
            onCollapse={() => console.log("Panel 1 collapsed")}
            onExpand={() => console.log("Panel 1 expanded")}
            style={{
              background: "#2a2a2a",
              borderRadius: "8px",
              margin: "4px",
            }}
          >
            <div style={{ padding: "20px" }}>
              <h2>Panel 1 (Collapsible)</h2>
              <p>Min: 10%, Max: 40%, Threshold: 15%.</p>
            </div>
          </Panel>
          <Separator />
          <Panel
            style={{ background: "#333", borderRadius: "8px", margin: "4px" }}
          >
            <Group direction="vertical" storageId="sub-layout">
              <Panel
                style={{
                  background: "#444",
                  borderRadius: "8px",
                  margin: "4px",
                }}
              >
                <div style={{ padding: "20px" }}>Sub Panel A</div>
              </Panel>
              <Separator />
              <Panel
                collapsible
                onCollapse={() => console.log("Sub Panel B collapsed")}
                collapseThreshold={10}
                onExpand={() => console.log("Sub Panel B expanded")}
                style={{
                  background: "#555",
                  borderRadius: "8px",
                  margin: "4px",
                }}
              >
                <div style={{ padding: "20px" }}>Sub Panel B (Collapsible)</div>
              </Panel>
            </Group>
          </Panel>
          <Separator />
          <Panel
            minSize={20}
            maxSize={30}
            style={{
              background: "#2a2a2a",
              borderRadius: "8px",
              margin: "4px",
            }}
          >
            <div style={{ padding: "20px" }}>
              <h2>Panel 3</h2>
              <p>Min: 20%, Max: 30%</p>
            </div>
          </Panel>
        </Group>
      </div>
    </div>
  );
}

export default App;
