$C(
    "rainbow-button",
    {
        initialState: {
            value: 1,
            clickCount: 0
        },
        $onChange: ({ event, state }) => {
            state.value = event.currentTarget.value;
        },
        $handleClick: ({ state }) => {
            state.clickCount++;
        }
    },
    ({ props, state }) => {
        console.log("rendered")
        return /*html*/`
            <h1>Button has been clicked ${state.clickCount} times</h1>
            <input type="text" placeholder="Count" value="${state.value}" onchange='$onChange(event)'/>
            ${
                Array.from({ length: parseInt(state.value ?? 1) }, (_, i) => i).map(e=>`<button onclick="$handleClick(event)">Click me!</button>`).reduce((p, c)=>p+c)
            }
        `;
    }
);