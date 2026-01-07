import { useRef } from 'react'
import Group from './Group'
import type { GroupHandle } from './Group'
import { Panel, type PanelHandle } from './Panel'
import Separator from './Separator'

function App() {
  const groupRef = useRef<GroupHandle>(null)
  const sidePanelRef = useRef<PanelHandle>(null)

  return (
    <div className="app">
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Simple Panels API Demo</h1>
        <button
          onClick={() => sidePanelRef.current?.collapse()}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          Collapse P1
        </button>
        <button
          onClick={() => sidePanelRef.current?.expand()}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          Expand P1
        </button>

        <button
          onClick={() => {
            const states = groupRef.current?.getCollapsedStates()
            if (states && states[0]) {
              sidePanelRef.current?.expand()
            } else {
              sidePanelRef.current?.collapse()
            }
          }}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          Toggle P1
        </button>

        <button
          onClick={() => groupRef.current?.setSizes([20, 50, 30])}
          style={{ padding: '8px 16px', cursor: 'pointer' }}
        >
          Reset Layout (1/3)
        </button>
      </div>

      <div style={{ flex: 1, minHeight: 0 }}>
        <Group
          ref={groupRef}
          direction="horizontal"
          storageId="main-layout"
          onResizeStart={() => console.log('Resize started')}
          onResizeEnd={(sizes) => console.log('Resize ended, new sizes:', sizes)}
        >
          <Panel
            ref={sidePanelRef}
            collapsible
            collapseThreshold={15}
            minSize={10}
            maxSize={40}
            onCollapse={() => console.log('Panel 1 collapsed')}
            onExpand={() => console.log('Panel 1 expanded')}
            style={{
              background: '#2a2a2a',
              margin: '0px'
            }}
          >
            <div className="p20">
              <h2>Panel 1 (Collapsible)</h2>
              <p>Min: 10%, Max: 40%, Threshold: 15%.</p>
            </div>
          </Panel>
          <Separator />
          <Panel style={{ background: '#333', margin: '0' }}>
            <Group direction="vertical" storageId="sub-layout">
              <Panel
                collapsible
                collapseThreshold={10}
                onCollapse={() => console.log('Sub Panel A collapsed')}
                onExpand={() => console.log('Sub Panel A expanded')}
                style={{ background: '#444' }}
              >
                <div className="p20">Sub Panel A (Collapsible)</div>
              </Panel>
              <Separator />
              <Panel style={{ background: '#555' }}>
                <div className="p20">Sub Panel B</div>
              </Panel>
              <Separator />
              <Panel
                collapsible
                onCollapse={() => console.log('Sub Panel B collapsed')}
                collapseThreshold={10}
                onExpand={() => console.log('Sub Panel B expanded')}
                style={{ background: '#555' }}
              >
                <div className="p20">Sub Panel C (Collapsible)</div>
              </Panel>
            </Group>
          </Panel>
          <Separator />
          <Panel
            collapsible
            collapseThreshold={10}
            minSize={20}
            maxSize={30}
            style={{ background: '#2a2a2a' }}
          >
            <div className="p20">
              <h2>Panel 3</h2>
              <p>Min: 20%, Max: 30%</p>
            </div>
          </Panel>
        </Group>
      </div>
    </div>
  )
}

export default App
