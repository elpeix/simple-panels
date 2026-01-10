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

## Documentation

- [Getting Started](doc/getting-started.md)
- [API Reference](doc/api-reference.md)
- [Examples](doc/examples.md)
