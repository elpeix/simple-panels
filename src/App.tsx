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
      <header>
        <h1>Simple Panels API Demo</h1>
        <button onClick={() => sidePanelRef.current?.collapse()}>Collapse P1</button>
        <button onClick={() => sidePanelRef.current?.expand()}>Expand P1</button>
        <button
          onClick={() => {
            const states = groupRef.current?.getCollapsedStates()
            if (states && states[0]) {
              sidePanelRef.current?.expand()
            } else {
              sidePanelRef.current?.collapse()
            }
          }}
        >
          Toggle P1
        </button>
        <button onClick={() => groupRef.current?.setSizes([20, 50, 30])}>Reset Layout (1/3)</button>
      </header>

      <div className="content">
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
            className="bg-gray-100"
          >
            <div className="p20">
              <h2>Panel 1 (Collapsible)</h2>
              <p>Min: 10%, Max: 40%, Threshold: 15%.</p>
            </div>
          </Panel>
          <Separator />
          <Panel className="bg-gray-100">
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
              <Panel className="bg-gray-200">
                <div className="p20">Sub Panel B</div>
              </Panel>
              <Separator />
              <Panel collapsible collapseThreshold={10} className="bg-gray-300">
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
            className="bg-gray-100"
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
