# drawboard

The board is a small browser module. Copy `drawbox.js`, `drawbox.css`, and `drawbox.html` into a static site and open the page through a web server.

The standalone page supports drawing, pan, zoom, undo, and PNG export. It has no backend connection by default. Shared layers and the admin panel are optional. To enable them with Firebase, initialize your own project and pass its `db`, `auth`, and modular SDK helpers to `createDrawbox`:

```js
import { db, auth } from "./your-firebase-config.js";
import {
  collection, deleteDoc, doc, getDocs, onSnapshot, orderBy,
  query, serverTimestamp, setDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { createDrawbox } from "./drawbox.js";

createDrawbox({
  container: "#drawboard",
  db,
  auth,
  firebase: {
    collection, deleteDoc, doc, getDocs, onSnapshot, onAuthStateChanged,
    orderBy, query, serverTimestamp, setDoc
  },
  collectionName: "drawboard_layers",
  canvasWidth: 1200,
  canvasHeight: 900,
  adminEmails: ["your-admin@example.com"],
  title: "drawboard"
});
```

Set `initialZoom` and `defaultBackgroundUrl` if needed. The admin panel stays hidden unless the current Firebase user is signed in with an address listed in `adminEmails`. Firestore security rules still need to protect write and delete access.
