// Starts the page once the DOM is ready and the catalog has loaded.
function whenReady(callback) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', callback);
  } else {
    callback();
  }
}

async function loadTools() {
  const response = await fetch('data/tools.json');
  if (!response.ok) {
    throw new Error(`Could not load data/tools.json (${response.status}).`);
  }
  TOOLS = await response.json();
}

function showLoadError(error) {
  document.getElementById('rmeta').textContent = `Could not load the tool catalog: ${error.message}`;
}

whenReady(() => loadTools().then(init).catch(showLoadError));
