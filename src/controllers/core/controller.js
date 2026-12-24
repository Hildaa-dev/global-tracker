// Wire the UI exactly once, before registering event listeners.
let draw;

let actionHandlers;

function connect({ drawWorkspace, handlers }) {
  if (draw) throw Error('The application has already started');
  draw = drawWorkspace;
  actionHandlers = handlers;
}

function render() {
  return draw();
}

function practiceAction(action, id) {
  return actionHandlers.some((handler) => handler(action, id));
}

export { connect, practiceAction, render };
