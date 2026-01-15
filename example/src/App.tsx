import { useEffect, useRef, useState } from 'react'
import { Group, type Orientation } from '../../lib/components/Group'
import { Panel } from '../../lib/components/Panel'
import type { GroupHandle, PanelHandle } from '../../lib/types'
import { Separator } from '../../lib/components/Separator'

function App() {
  const groupRef = useRef<GroupHandle>(null)
  const sidePanelRef = useRef<PanelHandle>(null)
  const [simplePanelsDisabled, setSimplePanelsDisabled] = useState(false)
  const [internalOrientation, setInternalOrientation] = useState<Orientation>('vertical')

  useEffect(() => {
    if (simplePanelsDisabled) {
      document.body.setAttribute('data-simple-panels-disabled', 'true')
    } else {
      document.body.removeAttribute('data-simple-panels-disabled')
    }
  }, [simplePanelsDisabled])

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
        <button onClick={() => groupRef.current?.setSizes([20, 80])}>Reset Layout</button>
        <button
          onClick={() => {
            if (internalOrientation === 'horizontal') {
              setInternalOrientation('vertical')
            } else {
              setInternalOrientation('horizontal')
            }
          }}
        >
          Toggle Main Orientation {internalOrientation === 'horizontal' ? '→' : '↓'}
        </button>
        <button onClick={() => setSimplePanelsDisabled(!simplePanelsDisabled)}>
          Toggle Simple Panels: {simplePanelsDisabled ? 'Disabled' : 'Enabled'}
        </button>
      </header>

      <Group
        ref={groupRef}
        className="content"
        orientation="vertical"
        storageId="main-layout"
        onResizeStart={() => console.log('Resize started')}
        onResizeEnd={(sizes) => console.log('Resize ended, new sizes:', sizes)}
      >
        <Panel
          ref={sidePanelRef}
          collapsible
          defaultSize={20}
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
        <Panel className="bg-gray-100" defaultSize={80}>
          <Group orientation="horizontal" storageId="sub-layout">
            <Panel className="bg-gray-200">
              <Group orientation={internalOrientation}>
                <Panel
                  collapsible
                  collapsedSize={0}
                  onCollapse={() => console.log('Sub-Sub Panel A1 collapsed')}
                  onExpand={() => console.log('Sub-Sub Panel A1 expanded')}
                  minSize={20}
                  maxSize={60}
                  className="bg-blue-100"
                >
                  <div className="p20">Sub-Sub Panel A1</div>
                </Panel>
                <Separator />
                <Panel className="bg-gray-100">
                  <div className="p20">
                    <div>Sub-Sub Panel A2</div>
                  </div>
                </Panel>
              </Group>
            </Panel>
            <Separator
              className="gutter"
              onDoubleClick={(e) => console.log('Separator double clicked', e)}
            />
            <div className="bg-gray-300" style={{ height: '20px', fontSize: '12px' }}>
              Status bar
            </div>
            <Panel className="bg-gray-100" collapsible minSize={10} maxSize={50} defaultCollapsed>
              <div className="p20">
                <h2>Panel 4</h2>
              </div>
            </Panel>
          </Group>
        </Panel>
      </Group>
    </div>
  )
}

export default App
