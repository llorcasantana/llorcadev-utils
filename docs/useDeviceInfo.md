# 📱 useDeviceInfo

Una pequeña utilidad en TypeScript para detectar si el dispositivo actual es **mobile, tablet, desktop, widescreen o fullhd**, basado en el ancho de la ventana (`window.innerWidth`).


---

## 🔑 Tipos Exportados

```ts
export type DeviceType = "mobile" | "tablet" | "desktop" | "widescreen" | "fullhd";

export interface DeviceInfo {
  type: DeviceType;
  width: number;
  height: number;
}
```

---

## 🚀 Funciones Exportadas

### `getDeviceType(width?: number): DeviceType`
Devuelve el tipo de dispositivo según el ancho.

- `width` *(opcional)*: Número que representa el ancho en píxeles.  
  Si no se pasa, usa `window.innerWidth`.

Ejemplo:
```ts
import { getDeviceType } from "./useDeviceInfo";

console.log(getDeviceType()); // "desktop"
console.log(getDeviceType(500)); // "mobile"
```

---

### `getDeviceInfo(): DeviceInfo`
Devuelve un objeto con la información del dispositivo:

- `type`: El tipo de dispositivo.  
- `width`: Ancho actual en píxeles.  
- `height`: Alto actual en píxeles.  

Ejemplo:
```ts
import { getDeviceInfo } from "./useDeviceInfo";

const info = getDeviceInfo();
console.log(info);
// { type: "desktop", width: 1366, height: 768 }
```

---

### `onDeviceChange(callback: (info: DeviceInfo) => void): () => void`
Ejecuta una función cada vez que cambia el tamaño de la ventana.

- `callback`: Función que recibe la nueva información del dispositivo.  
- Retorna una función para **desuscribirse** del evento.

Ejemplo:
```ts
import { onDeviceChange } from "./useDeviceInfo";

const unsubscribe = onDeviceChange((device) => {
  console.log("Nuevo tipo:", device.type);
});

// Más tarde puedes detener el listener
unsubscribe();
```

---

## ✅ Ejemplo Completo

```ts
import { getDeviceInfo, onDeviceChange } from "./useDeviceInfo";

const info = getDeviceInfo();
console.log("Dispositivo inicial:", info.type);

onDeviceChange((device) => {
  console.log("Cambio detectado:", device);
});
```

---

## 📊 Breakpoints usados

- `mobile`: `< 769px`
- `tablet`: `769px – 1023px`
- `desktop`: `1024px – 1215px`
- `widescreen`: `1216px – 1407px`
- `fullhd`: `≥ 1408px`

Son los breakpoints de Bulma. Desde 1.1.0 se pueden cambiar pasando un segundo argumento a `getDeviceType`/`getDeviceInfo`:

```
getDeviceType(950, { tablet: 600, desktop: 900, widescreen: 1200, fullhd: 1600 }); // "desktop"
```

---

## 🖥️ SSR (desde 1.1.0)

Sin `window` (servidor, tests) ninguna función lanza error: `getDeviceType()` devuelve `"desktop"`, `getDeviceInfo()` devuelve `{ type: "desktop", width: 0, height: 0 }` y `onDeviceChange` devuelve una función de desuscripción que no hace nada.

`onDeviceChange` acepta además `{ immediate: false }` para no recibir la llamada inicial al suscribirse, y solo avisa cuando el ancho o el alto cambian de verdad.

---

## 📜 Licencia
MIT
