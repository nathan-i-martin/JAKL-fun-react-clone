let internal$CMapping = null;
let internal$SMapping = null;
{
    const generateComponent = (componentName, componentClassConstructor) => {
        if(typeof componentName !== 'string') throw new Error('componentName must be a string');

        customElements.define(componentName, componentClassConstructor);
    }
    class StateMap {
        static _defaultCallback = (() => {});
        #_state;
        #_onStateChange;
        #readonly;
    
        constructor(initState, onStateChange, readonly) {
            this.#_onStateChange = onStateChange ?? StateMap._defaultCallback;
            this.#_state = { ...initState ?? {} };
            this.#readonly = readonly;
        }
    
        createProxy() {
            const instance = this;
            return new Proxy(this, {
                get: (target, prop) => {
                    if (prop === '_getInstance') {
                        return () => instance;
                    }
                    if (prop === 'setWithoutCallback') {
                        return (key, value) => instance.setWithoutCallback(key, value);
                    }
                    if (prop in target) {
                        return target[prop];
                    }
                    return target.#_state[prop];
                },
                set: (target, prop, value) => {
                    if (target.#readonly) throw new Error("You are not allowed to set component state from within the renderer.");
    
                    target.#_state[prop] = value;
                    if (typeof target.#_state[`_${prop}Changed`] === 'function') {
                        target.#_state[`_${prop}Changed`];
                    }
    
                    target.#_onStateChange();
                    return true;
                }
            });
        }
    
        copyImmutable() {
            return new StateMap(this.#_state, StateMap._defaultCallback, true).createProxy();
        }

        setWithoutCallback(prop, value) {
            if (this.#readonly) throw new Error("You are not allowed to set component state from within the renderer.");
    
            this.#_state[prop] = value;
            if (typeof this.#_state[`_${prop}Changed`] === 'function') {
                this.#_state[`_${prop}Changed`]();
            }
    
            return true;
        }
    }
     

    class $C_Component extends HTMLElement {
        static COMPONENT_INDEX = 0;

        constructor() {
            super();
            this.COMPONENT_ID = $C_Component.COMPONENT_INDEX;
            $C_Component.COMPONENT_INDEX++;
        }

        connectedCallback() {
            this.componentMetadata["onConnect"]?.(this.generateProperties())
            this.render();
        }

        disconnectedCallback() {
            this.componentMetadata["onDisconnect"]?.(this.generateProperties())
        }

        generateProperties() {
            return {
                internals: this,
                props: Array.from(this.attributes).reduce((acc, attr) => ({ ...acc, [attr.name]: attr.value }), {}),
                state: this.state
            };
        }
        
        attributeChangedCallback(name, oldValue, newValue) {
            const onMemo = this.componentMetadata["onMemo"] ?? null;

            if(onMemo === null) {
                if (oldValue === newValue) return;
            } else {
                const newProps = Array.from(this.attributes).reduce((acc, attr) => ({ ...acc, [attr.name]: attr.value }), {});
                const oldProps = {...newProps};
                oldProps[name] = oldValue;
                if(onMemo({ oldProps, newProps })) return;
            }

            this.render();
        }

        render() {
            this.innerHTML = this.prerender();
        }

        prerender() {
            const properties = this.generateProperties();
            let output = this.componentRender({ ...properties, state: properties.state._getInstance().copyImmutable() });
            Object.entries(this.componentMetadata).forEach(([key, value]) => {
                try {
                    if (!key.startsWith('$')) return;

                    const functionName = `l${this.COMPONENT_ID}l${key}`;

                    output = output.replaceAll(key, `$F.${functionName}`);
                    $F[functionName] = e => value({ ...properties, event: e });
                } catch(e) {
                    console.error(e);
                }
            });
            return output;
        }

        getInternalElement(selector) {
            return this.querySelector(selector);
        }

        triggerEvent(name, payload) {
            const eventCallback = this.componentMetadata[name];
            if(eventCallback == null || eventCallback == undefined) return null;
            if(typeof eventCallback !== "function") return null;

            return eventCallback(payload);
        }
    }
    internal$CMapping = (...deps) => {
        // This seems nonsensical (because it is). But it allows the caller to provide these deps in any order they want. This customizability is important.
        const builders = { name: undefined, renderer: undefined, dependencies: undefined };
        deps.forEach(e=>{
            if(typeof e === "string") builders.name = e;
            if(typeof e === "function") builders.renderer = e;
            if(typeof e === "object") builders.dependencies = e;
        });

        const dependencies = builders.dependencies ?? {};
        class CustomComponent extends $C_Component {
            constructor() {
                super();
                this.state = new StateMap(dependencies.initialState, ()=>this.render(), false).createProxy();
                this.componentName = builders.name;
                this.componentRender = builders.renderer;
                this.componentMetadata = dependencies;
            }

            static get observedAttributes() {
                return dependencies.dependsOn ?? [];
            }
        }

        generateComponent(builders.name, CustomComponent);
    };
    

    class $S_Component extends $C_Component {
        constructor() {
            super();
            this.attachShadow({ mode: 'open' });
        }

        render() {
            this.shadowRoot.innerHTML = this.prerender();
        }

        getInternalElement(selector) {
            return this.shadowRoot.querySelector(selector);
        }
    }
    internal$SMapping = (...deps) => {
        // This seems nonsensical (because it is). But it allows the caller to provide these deps in any order they want. This customizability is important.
        const builders = { name: undefined, renderer: undefined, dependencies: undefined };
        deps.forEach(e=>{
            if(typeof e === "string") builders.name = e;
            if(typeof e === "function") builders.renderer = e;
            if(typeof e === "object") builders.dependencies = e;
        });

        const dependencies = builders.dependencies ?? {};
        class CustomComponent extends $S_Component {
            constructor() {
                super();
                this.state = new StateMap(dependencies.initialState, ()=>this.render(), false).createProxy();
                this.componentName = builders.name;
                this.componentRender = builders.renderer;
                this.componentMetadata = dependencies;
            }

            static get observedAttributes() {
                return dependencies.dependsOn ?? [];
            }
        }

        generateComponent(builders.name, CustomComponent);
    };
}
const $F = {};
const $C = internal$CMapping;
const $S = internal$SMapping;