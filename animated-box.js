
$C("animated-box", {
    initialState: {
        toggle: 0
    },
    $trigger: ({ state })=>{
        state.setWithoutCallback("toggle", state.toggle == 1 ? 0 : 1);
        Motion.animate("#idk", { rotate: 45 * state.toggle });
    }
}, () => {
    return /*html*/`
        <div
            id="idk"
            class="aspect-square w-64 rounded-xl bg-red-500"
        ></div>
        <button onclick="$trigger(event)">something</button>
    `;
});