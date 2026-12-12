import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Root mount element #root was not found.');
}

document.getElementById('boot-veil')?.remove();

const root = createRoot(rootEl);

void Promise.all([
  import('./components/sections/CraftWorksSection'),
  import('./components/sections/ContactColophonSection'),
])
  .then(([craftWorks, contactColophon]) => {
    root.render(
      <StrictMode>
        <App
          CraftWorksSection={craftWorks.default}
          ContactColophonSection={contactColophon.default}
        />
      </StrictMode>
    );
  })
  .catch((error: unknown) => {
    rootEl.setAttribute('role', 'alert');
    rootEl.textContent = 'The portfolio could not be loaded. Please refresh the page.';
    console.error('Unable to load portfolio sections.', error);
  });
