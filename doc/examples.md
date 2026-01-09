# Examples

## Basic Two-Panel Layout

A simple side-by-side layout with a resizable divider.

```tsx
import { Group, Panel, Separator } from 'simple-panels'

function TwoPanelLayout() {
  return (
    <Group orientation="horizontal" style={{ height: '400px' }}>
      <Panel minSize={20} maxSize={80}>
        <div style={{ padding: '1rem' }}>
          <h3>Left Panel</h3>
          <p>Drag the separator to resize</p>
        </div>
      </Panel>
      <Separator />
      <Panel minSize={20}>
        <div style={{ padding: '1rem' }}>
          <h3>Right Panel</h3>
          <p>Content goes here</p>
        </div>
      </Panel>
    </Group>
  )
}
```

## Three-Column Layout

```tsx
<Group orientation="horizontal" style={{ height: '400px' }}>
  <Panel size={25} minSize={10}>
    <div style={{ padding: '1rem' }}>Left Sidebar</div>
  </Panel>
  <Separator />
  <Panel size={50} minSize={30}>
    <div style={{ padding: '1rem' }}>Main Content</div>
  </Panel>
  <Separator />
  <Panel size={25} minSize={10}>
    <div style={{ padding: '1rem' }}>Right Panel</div>
  </Panel>
</Group>
```

## Collapsible Sidebar

```tsx
import { useRef } from 'react'
import { Group, Panel, Separator } from 'simple-panels'
import type { PanelHandle } from 'simple-panels'

function CollapsibleSidebar() {
  const sidebarRef = useRef<PanelHandle>(null)

  return (
    <Group orientation="horizontal" style={{ height: '100vh' }}>
      <Panel
        ref={sidebarRef}
        collapsible
        collapseThreshold={10}
        minSize={15}
        maxSize={30}
        style={{ background: '#f5f5f5' }}
      >
        <div style={{ padding: '1rem' }}>
          <h3>Sidebar</h3>
          <button onClick={() => sidebarRef.current?.collapse()}>Collapse</button>
        </div>
      </Panel>
      <Separator />
      <Panel>
        <div style={{ padding: '1rem' }}>Main Content Area</div>
      </Panel>
    </Group>
  )
}
```

## Resizable Dashboard

A dashboard-style layout with multiple panels.

```tsx
import { useRef } from 'react'
import { Group, Panel, Separator } from 'simple-panels'
import type { GroupHandle, PanelHandle } from 'simple-panels'

function Dashboard() {
  const groupRef = useRef<GroupHandle>(null)
  const sidebarRef = useRef<PanelHandle>(null)
  const bottomRef = useRef<PanelHandle>(null)

  const handleReset = () => {
    groupRef.current?.setSizes([20, 50, 30])
  }

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <header style={{ padding: '0.5rem 1rem', borderBottom: '1px solid #ccc' }}>
        <button onClick={handleReset}>Reset Layout</button>
        <button onClick={() => sidebarRef.current?.collapse()}>Toggle Sidebar</button>
        <button onClick={() => bottomRef.current?.collapse()}>Toggle Bottom</button>
      </header>

      <div style={{ flex: 1 }}>
        <Group ref={groupRef} orientation="vertical" storageId="dashboard-layout">
          <Panel ref={sidebarRef} collapsible collapseThreshold={10} minSize={10} maxSize={40}>
            <div style={{ padding: '1rem' }}>
              <h4>Navigation</h4>
              <ul>
                <li>Dashboard</li>
                <li>Reports</li>
                <li>Settings</li>
              </ul>
            </div>
          </Panel>
          <Separator />
          <Panel minSize={20}>
            <div style={{ padding: '1rem' }}>
              <h4>Main Content</h4>
              <p>Dashboard widgets go here</p>
            </div>
          </Panel>
          <Separator />
          <Panel
            ref={bottomRef}
            collapsible
            collapseThreshold={15}
            minSize={10}
            maxSize={30}
            defaultCollapsed
          >
            <div style={{ padding: '1rem' }}>
              <h4>Activity Log</h4>
              <p>Recent activity...</p>
            </div>
          </Panel>
        </Group>
      </div>
    </div>
  )
}
```

## Nested Layouts

Combining horizontal and vertical groups for complex layouts.

```tsx
<Group orientation="horizontal" style={{ height: '100vh' }}>
  <Panel minSize={15} maxSize={25} collapsible collapseThreshold={10}>
    <div style={{ padding: '1rem' }}>
      <h3>Sidebar</h3>
    </div>
  </Panel>
  <Separator />
  <Panel>
    <Group orientation="vertical">
      <Panel minSize={10} maxSize={70}>
        <div style={{ padding: '1rem' }}>
          <h3>Header Area</h3>
        </div>
      </Panel>
      <Separator />
      <Panel>
        <Group orientation="horizontal">
          <Panel minSize={20}>
            <div style={{ padding: '1rem' }}>Content Left</div>
          </Panel>
          <Separator />
          <Panel minSize={20}>
            <div style={{ padding: '1rem' }}>Content Right</div>
          </Panel>
        </Group>
      </Panel>
    </Group>
  </Panel>
</Group>
```

## Programmatic Control

Using refs to control panels programmatically.

```tsx
import { useRef } from 'react'
import { Group, Panel, Separator } from 'simple-panels'
import type { GroupHandle, PanelHandle } from 'simple-panels'

function ProgrammaticControl() {
  const groupRef = useRef<GroupHandle>(null)
  const panel1Ref = useRef<PanelHandle>(null)
  const panel2Ref = useRef<PanelHandle>(null)

  const handleExpandAll = () => {
    groupRef.current?.expand(0)
    groupRef.current?.expand(1)
  }

  const handleCollapseAll = () => {
    groupRef.current?.collapse(0)
    groupRef.current?.collapse(1)
  }

  const handleGetState = () => {
    const states = groupRef.current?.getCollapsedStates()
    console.log('Collapsed states:', states)
    const sizes = groupRef.current?.getSizes()
    console.log('Current sizes:', sizes)
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <button onClick={handleExpandAll}>Expand All</button>
        <button onClick={handleCollapseAll}>Collapse All</button>
        <button onClick={handleGetState}>Log State</button>
      </div>

      <Group ref={groupRef} orientation="vertical">
        <Panel ref={panel1Ref} collapsible minSize={20}>
          <div style={{ padding: '1rem' }}>Panel 1</div>
        </Panel>
        <Separator />
        <Panel ref={panel2Ref} collapsible minSize={20}>
          <div style={{ padding: '1rem' }}>Panel 2</div>
        </Panel>
      </Group>
    </div>
  )
}
```

## Custom Storage

Using sessionStorage instead of localStorage.

```tsx
<Group
  storage={{
    getItem: (name) => sessionStorage.getItem(name),
    setItem: (name, value) => sessionStorage.setItem(name, value)
  }}
  storageId="session-layout"
>
  <Panel>Panel 1</Panel>
  <Separator />
  <Panel>Panel 2</Panel>
</Group>
```

## Custom Separator Styling

Styling the separator with CSS classes.

```tsx
import './App.css'

// CSS
.separator-custom {
  background: #ff6b6b;
  width: 8px;
  margin: 0 4px;
}

.separator-custom:hover {
  background: #ee5a5a;
}

.separator-custom[data-separator-state="drag"] {
  background: #d63031;
}

// Component
<Group orientation="horizontal">
  <Panel>Panel 1</Panel>
  <Separator className="separator-custom" />
  <Panel>Panel 2</Panel>
</Group>
```

## Resize Callbacks

Tracking resize events.

```tsx
<Group
  orientation="horizontal"
  onResizeStart={() => {
    console.log('Resize started - you could show a loading state')
  }}
  onResizeEnd={(sizes) => {
    console.log('Resize ended with sizes:', sizes)
    // sizes is an array of percentages, e.g., [33.33, 66.67]
  }}
>
  <Panel minSize={20}>
    <div>Panel 1</div>
  </Panel>
  <Separator />
  <Panel minSize={20}>
    <div>Panel 2</div>
  </Panel>
</Group>
```

## Controlled Sizes

Managing panel sizes via React state.

```tsx
import { useState } from 'react'
import { Group, Panel, Separator } from 'simple-panels'

function ControlledSizes() {
  const [sizes, setSizes] = useState([33, 67])

  return (
    <Group orientation="horizontal" sizes={sizes} onSizesChange={setSizes}>
      <Panel minSize={10}>
        <div style={{ padding: '1rem' }}>Panel 1 ({sizes[0].toFixed(1)}%)</div>
      </Panel>
      <Separator />
      <Panel minSize={10}>
        <div style={{ padding: '1rem' }}>Panel 2 ({sizes[1].toFixed(1)}%)</div>
      </Panel>
    </Group>
  )
}
```
