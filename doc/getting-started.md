# Getting Started

## Installation

As this package is not yet published on npm, you can install it directly from GitHub:

```bash
npm install https://github.com/elpeix/simple-panels.git
```

Or you can install it in local:

1. **Build the library**:

```bash
npm run build
npm pack
```

2. **Reference the local file** in your project's `package.json`:

```json
"dependencies": {
  "simple-panels": "file:../path/to/simple-panels-1.0.0.tgz"
}
```

## Basic Usage

### Creating a Simple Layout

The `Group` component is the container for your layout. It accepts `Panel` and `Separator` components as children.

```tsx
import { Group, Panel, Separator } from 'simple-panels'

function App() {
  return (
    <Group orientation="vertical">
      <Panel minSize={20}>
        <div>Top Panel</div>
      </Panel>
      <Separator />
      <Panel minSize={20}>
        <div>Bottom Panel</div>
      </Panel>
    </Group>
  )
}
```

### Orientation

The `orientation` prop determines the layout direction:

- `"horizontal"` - Panels are arranged from top to bottom
- `"vertical"` - Panels are arranged from left to right (default)

```tsx
<Group orientation="horizontal">
  <Panel>Left</Panel>
  <Separator />
  <Panel>Right</Panel>
</Group>
```

### Panel Size Constraints

Control panel sizes with `minSize`, `maxSize`, and `size` props:

```tsx
<Panel
  size={30} // Initial size in percentage
  minSize={10} // Minimum 10%
  maxSize={60} // Maximum 60%
>
  <div>Content</div>
</Panel>
```

## Collapsible Panels

Add the `collapsible` prop to allow users to collapse panels:

```tsx
<Panel collapsible collapseThreshold={15}>
  <div>Collapsible Panel</div>
</Panel>
```

- `collapsible` - Enables collapse functionality
- `collapseThreshold` - Percentage below which the panel collapses automatically

### Collapsed by Default

```tsx
<Panel collapsible defaultCollapsed>
  <div>Initially collapsed</div>
</Panel>
```

## Separators

Separators are draggable handles between panels. They are required between adjacent panels for resizing to work correctly.

```tsx
<Panel>Panel 1</Panel>
<Separator />           {/* Default separator */}
<Panel>Panel 2</Panel>
<Separator
  onDoubleClick={(e, index) => {
    console.log('Double-clicked separator', index)
  }}
/>
<Panel>Panel 3</Panel>
```

## Nested Layouts

Combine multiple `Group` components to create complex layouts:

```tsx
<Group orientation="vertical">
  <Panel minSize={10} maxSize={30} collapsible>
    <div>Sidebar</div>
  </Panel>
  <Separator />
  <Panel>
    <Group orientation="horizontal">
      <Panel minSize={20}>
        <div>Content Left</div>
      </Panel>
      <Separator />
      <Panel minSize={20}>
        <div>Content Right</div>
      </Panel>
    </Group>
  </Panel>
</Group>
```

## State Persistence

Layout sizes are automatically saved to `localStorage`. Use `storageId` to create separate storage keys:

```tsx
<Group storageId="my-layout">
  <Panel>Panel 1</Panel>
  <Separator />
  <Panel>Panel 2</Panel>
</Group>
```

### Custom Storage Adapter

Provide a custom storage implementation:

```tsx
<Group
  storage={{
    getItem: (name) => sessionStorage.getItem(name),
    setItem: (name, value) => sessionStorage.setItem(name, value)
  }}
>
  <Panel>Panel 1</Panel>
  <Separator />
  <Panel>Panel 2</Panel>
</Group>
```

## Full Example

```tsx
import { useRef } from 'react'
import { Group, Panel, Separator } from 'simple-panels'
import type { GroupHandle, PanelHandle } from 'simple-panels'

function App() {
  const groupRef = useRef<GroupHandle>(null)
  const leftPanelRef = useRef<PanelHandle>(null)

  return (
    <div style={{ height: '100vh' }}>
      <Group
        ref={groupRef}
        orientation="vertical"
        storageId="main-layout"
        onResizeEnd={(sizes) => console.log('New sizes:', sizes)}
      >
        <Panel ref={leftPanelRef} collapsible collapseThreshold={10} minSize={15} maxSize={40}>
          <div style={{ padding: '1rem' }}>
            <h2>Sidebar</h2>
            <p>Resize or collapse this panel</p>
            <button onClick={() => leftPanelRef.current?.collapse()}>Collapse</button>
            <button onClick={() => leftPanelRef.current?.expand()}>Expand</button>
          </div>
        </Panel>
        <Separator />
        <Panel>
          <div style={{ padding: '1rem' }}>
            <h2>Main Content</h2>
          </div>
        </Panel>
      </Group>
    </div>
  )
}
```

## Styling

This library is headless, meaning it provides functional layout components but minimal styles. You define the look and feel of your separators and cursors.

### Required Global Cursors

To support global cursor changes during dragging (even when the mouse leaves the separator), add the following to your global CSS:

```css
body[data-active-sep-y],
body[data-active-sep-x] {
  user-select: none;
}
body[data-active-sep-x='true'] {
  cursor: ew-resize;
}
body[data-active-sep-x='west'] {
  cursor: w-resize;
}
body[data-active-sep-x='east'] {
  cursor: e-resize;
}

body[data-active-sep-y='true'] {
  cursor: ns-resize;
}
body[data-active-sep-y='north'] {
  cursor: n-resize;
}
body[data-active-sep-y='south'] {
  cursor: s-resize;
}

/* Force cursor during drag/active states */
body[data-active-sep-x='true'][data-active-sep-y='true'],
body[data-active-sep-x='east'][data-active-sep-y='true'],
body[data-active-sep-x='west'][data-active-sep-y='true'],
body[data-active-sep-x='true'][data-active-sep-y='south'],
body[data-active-sep-x='true'][data-active-sep-y='north'],
body[data-active-sep-x='west'][data-active-sep-y='south'],
body[data-active-sep-x='west'][data-active-sep-y='north'],
body[data-active-sep-x='east'][data-active-sep-y='south'],
body[data-active-sep-x='east'][data-active-sep-y='north'] {
  cursor: all-scroll !important;
}
```

### Separator Styling

Separators are efficient, zero-height/width elements. Visuals should be handled by a child `div` or pseudo-element to create a larger hit area without affecting layout flow.

```css
.sp_separator {
  position: relative;
  background: darkgray;
  transition: background-color 0.2s;

  /* Hit area / Visual line */
  .inset {
    position: absolute;
    inset: 0;
    z-index: 1;
    background-color: darkgray;
  }

  /* Active/Drag States */
  &[data-separator-state='active'],
  &[data-separator-state='drag'] {
    background-color: yellow;
    .inset {
      background-color: yellow;
    }
  }

  /* Orientation-specific adjustments */
  &.vertical {
    width: 1px;
    &[data-separator-state='active'] .inset {
      inset: 0 -1px;
    }
  }

  &.horizontal {
    height: 1px;
    &[data-separator-state='active'] .inset {
      inset: -1px 0;
    }
  }
}
```
