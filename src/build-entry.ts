// Build entry for the package: pulls in the stylesheet so Vite emits dist/styles.css, then re-exports
// the public API. Kept out of src/index.ts so the published type files don't import a .css file.
import './styles/index.css';

export * from './index';
