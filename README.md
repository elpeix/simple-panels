# Simple Panels

A lightweight React library for creating resizable and collapsible panel layouts.

## Quick Start

```tsx
import { Group, Panel, Separator } from 'simple-panels'

function App() {
  return (
    <Group orientation="vertical">
      <Panel minSize={20} maxSize={80}>
        <div>Left Panel</div>
      </Panel>
      <Separator />
      <Panel minSize={20}>
        <div>Right Panel</div>
      </Panel>
    </Group>
  )
}
```

## Features

- **Resizable Panels**: Drag separators to adjust panel sizes
- **Collapsible Panels**: Collapse panels to hide their content
- **Nested Layouts**: Combine groups for complex layouts
- **Persistence**: Layout state saved to localStorage automatically
- **TypeScript Support**: Full type definitions included

## Installation

```bash
npm install simple-panels
```

## Documentation

- [Getting Started](doc/getting-started.md)
- [API Reference](doc/api-reference.md)
- [Examples](doc/examples.md)
