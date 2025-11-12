# Don't use this. I made it as a fun little project to mess around with Web Components and get a better idea of the issues that platforms like React and Vue had to solve.


# JAKL - Just Another Komponent Library
In a world where developers are reminding themselves of the beauty of vanilla JS paradigms, the pain-points of frameworks such as React are becoming evident.
JAKL is an opinionated reactive component library with zero dependencies and built in vanilla JS on-top of Web Components.

JAKL exists, not as a React killer (not that it ever would be), but as a React-like component experience without the large package size and absolute requirement of a build-tool.

# Getting Started
Since JAKL is written in vanilla JS, you can include it in your project via a `<script>` or through `npm`.

## Typescript
You can import JAKL types via

# Hello World
Creating a component is quite simple.

To declare a component you can use the declaration token: `$C` for a standard Web Component, `$S` for a Shadow DOM Web Component.

```javascript
$S()
// OR
$C()
```

Components are split into three parts; The component name, the renderer, and the dependencies.
> Name | The component name must conform to the naming standards enforced by Web Components. They must start with a lowercase letter, include at least one dash (`-`), and only use alphanumeric, dash (`-`), and underscore (`_`) characters.
> Renderer | The renderer is a function that may accept an object as a parameter. The renderer must return a valid HTML string, and must only read from the provided properties object. The renderer is not allowed to set or modify state.
> Dependencies | The dependencies object contains all the important metadata used by the component. It is where you can create event listeners and update state.

You must at least provide a component name and a renderer. The dependency object is not required.

```javascript
$C("hello-world", ()=>{
    return `<h1>Hello World</h1>`
});
```

When using the component declaration token you can provide the component name, renderer, and dependency object in any order you want:
```javascript
$C(
    ()=>{
        return `<h1>Hello World</h1>`
    },
    "hello-world"
)
```

# Component Lifecycle
You can plug into component lifecycle events via the dependencies object:
```javascript
$C("hello-world", {
    onConnect: ()=>{},
    onDisconnect: ()=>{},
    onMemo: ()=>true,
}, ()=>{
    return `<h1>Hello World</h1>`
});
```

### `onConnect`
Executes when the component first mounts.

### `onDisconnect`
Executes when the component dismounts and is being unloaded from the DOM.

### `onMemo`
Executes when one of the component's properties has changed.
Must return either true, if the component should re-render, or false if the component should not re-render.

# Event Handling
Events can be added to your components quite easily.
First add a function to your dependency graph with a prefix of `$` this function is now an event handler.
Next define that same function in the event of your choice.

Just like in the renderer, event handlers have access to stuff like props and state.
A key difference between the renderer and event handlers is that event handlers are able to set state, where the renderer is not allowed to set state.
The state object internally overrides an object's `set` property. So any sort of set operations such as `state.key = "value"` or `state.key++` are valid.
Any updates to state will cause the component to re-render.

```javascript
$C("hello-world", {
    initialState: {
        clickCount: 0
    },
    $handleClick: ({ state }) => {
        state.clickCount++;
    }
}, ({ state })=>{
    return /*html*/`
        <h1>Button has been clicked ${state.clickCount} times</h1>
        <button onclick="$handleClick(e)">Click me!</button>
    `
});
```

# Properties/Attributes
Properties allow you to externally define state that should be used by a component.
By defining `dependsOn` in your component's dependencies object, the component will actively listen for changes to those properties and re-render when they change.

```javascript
$C("hello-world", {
    dependsOn: [ "text" ]
}, ({ props })=>{
    return /*html*/`
        <h1>${props.text}</h1>
    `
});
```

If you'd like to customize when the component re-renders based on property changes, you can also plug into the `onMemo` lifecycle method.
The following example will only re-render the component if it's text prop is longer than 20 characters.
Of course other mechanisms like state changes can still cause the component to re-render.

```javascript
$C("hello-world", {
    dependsOn: [ "text" ],
    onMemo: ({ oldProps, newProps }) => newProps.text.length < 20
}, ({ props })=>{
    return /*html*/`
        <h1>${props.text}</h1>
    `
});
```
