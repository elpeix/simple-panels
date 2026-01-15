# API Reference

## Group

The main container component for panel layouts.

### Props

| Prop                 | Type                         | Default        | Description                            |
| -------------------- | ---------------------------- | -------------- | -------------------------------------- |
| `orientation`        | `'horizontal' \| 'vertical'` | `'vertical'`   | Layout direction                       |
| `sizes`              | `number[]`                   | -              | Controlled sizes (percentages)         |
| `onSizesChange`      | `(sizes: number[]) => void`  | -              | Callback when sizes change             |
| `onResizeStart`      | `() => void`                 | -              | Callback when resize begins            |
| `onResizeEnd`        | `(sizes: number[]) => void`  | -              | Callback when resize ends              |
| `storageId`          | `string`                     | -              | Key for localStorage persistence       |
| `storage`            | `StorageAdapter`             | `localStorage` | Custom storage implementation          |
| `className`          | `string`                     | -              | CSS class for the container            |
| `style`              | `CSSProperties`              | -              | Inline styles                          |
| `proximityThreshold` | `number`                     | `5`            | Mouse proximity to separator in pixels |

### Methods (via ref)

```typescript
interface GroupHandle {
  collapse(index: number): void
  expand(index: number): void
  setSizes(sizes: number[]): void
  getSizes(): number[]
  getCollapsedStates(): boolean[]
  getOrientation(): Orientation
  getSeparatorPositions(): number[]
}
```

### Example

```tsx
const groupRef = useRef<GroupHandle>(null)

<Group
  ref={groupRef}
  orientation="horizontal"
  storageId="main-layout"
  onResizeStart={() => console.log('Started')}
  onResizeEnd={(sizes) => console.log('Ended', sizes)}
>
  <Panel>Panel 1</Panel>
  <Separator />
  <Panel>Panel 2</Panel>
</Group>

// Programmatic control
groupRef.current?.setSizes([30, 70])
const sizes = groupRef.current?.getSizes()
groupRef.current?.collapse(0)  // Collapse first panel
```

## Panel

Individual resizable and collapsible content area.

### Props

| Prop               | Type            | Default | Description                                 |
| ------------------ | --------------- | ------- | ------------------------------------------- |
| `defaultSize`      | `number`        | -       | The initial size of the panel (percentage). |
| `minSize`          | `number`        | -       | The minimum size of the panel (percentage). |
| `maxSize`          | `number`        | -       | Maximum size percentage                     |
| `collapsible`      | `boolean`       | `false` | Enable collapse functionality               |
| `collapsedSize`    | `number`        | -       | Size when collapsed (advanced)              |
| `defaultCollapsed` | `boolean`       | `false` | Start in collapsed state                    |
| `onCollapse`       | `() => void`    | -       | Callback when panel collapses               |
| `onExpand`         | `() => void`    | -       | Callback when panel expands                 |
| `className`        | `string`        | -       | CSS class for the panel                     |
| `style`            | `CSSProperties` | -       | Inline styles                               |

### Methods (via ref)

```typescript
interface PanelHandle {
  collapse(): void
  expand(): void
  getSize(): number
  isCollapsed(): boolean
}
```

### Example

```tsx
const panelRef = useRef<PanelHandle>(null)

<Panel
  ref={panelRef}
  size={25}
  minSize={10}
  maxSize={50}
  collapsible
  collapseThreshold={10}
  onCollapse={() => console.log('Collapsed')}
  onExpand={() => console.log('Expanded')}
>
  <div>Content</div>
</Panel>

// Programmatic control
panelRef.current?.collapse()
panelRef.current?.expand()
const isCollapsed = panelRef.current?.isCollapsed()
```

## Separator

Draggable handle between panels. Must be placed between adjacent panels.

### Props

| Prop            | Type                                       | Default | Description                              |
| --------------- | ------------------------------------------ | ------- | ---------------------------------------- |
| `index`         | `number`                                   | -       | Separator index (auto-assigned by Group) |
| `orientation`   | `'horizontal' \| 'vertical'`               | -       | Separator orientation (auto-assigned)    |
| `onPointerDown` | `(e: PointerEvent, index: number) => void` | -       | Pointer down handler                     |
| `onDoubleClick` | `(e: MouseEvent, index: number) => void`   | -       | Double click handler                     |
| `className`     | `string`                                   | -       | CSS class for the separator              |
| `style`         | `CSSProperties`                            | -       | Inline styles                            |

### CSS Classes

The separator receives the following CSS classes based on state:

- `sp_separator` - Base class
- `sp_separator.horizontal` - Horizontal orientation
- `sp_separator.vertical` - Vertical orientation
- `[data-separator-state="active"]` - Mouse hovering
- `[data-separator-state="drag"]` - Currently dragging

### Example

```tsx
<Separator
  onDoubleClick={(e, index) => {
    console.log('Reset separator', index)
  }}
/>
```

## Storage Adapter

Custom storage interface for persistence:

```typescript
interface StorageAdapter {
  getItem(name: string): string | null
  setItem(name: string, value: string): void
}
```

### Built-in Storage

By default, the library uses `localStorage`. You can provide a custom adapter:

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

## Types

### Orientation

```typescript
type Orientation = 'horizontal' | 'vertical'
```

### CollapseDirection

```typescript
type CollapseDirection = 'north' | 'south' | 'east' | 'west' | null
```

## Global Disabling

You can globally disable all interactions (resizing, hovering) by adding the `data-simple-panels-disabled` attribute to the `<body>` element. This is useful when you have overlays, modals, or drag-and-drop operations from other libraries that should take precedence.

```html
<body data-simple-panels-disabled="true">
  ...
</body>
```

When this attribute is present:
- Resize handles will not respond to mouse hover.
- Dragging will be disabled.
- Visual feedback (cursor changes) will be suppressed.
