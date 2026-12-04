# Vendored libraries

`three.min.js` is three.js r187 (MIT, Copyright 2010-2026 Three.js Authors, https://threejs.org), bundled as one script that sets `window.THREE`, so `docs/pitch.html` opens straight from the file with no server or network.

Rebuilt from `frontend/node_modules/three` with Vite in library mode (IIFE format, minified). Entry file:

```js
import * as THREE from 'three'
window.THREE = THREE
```
