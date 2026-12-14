# DaGoFit v0.2

Plataforma personal para organizar rutinas de ejercicio: **gestión de rutinas** y **temporizador por intervalos**, con los datos guardados en el navegador (LocalStorage).

## Requisitos

- Node.js 20 o superior (desarrollado con Node 24)
- npm 10 o superior

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

Abre <http://localhost:5173> en el navegador.

### Usarlo desde el celular (misma red Wi‑Fi)

```bash
npm run movil
```

Compila la app y la sirve en la red; abre la dirección «Network» que muestra la terminal (puerto 4173).
Se recomienda en lugar de `npm run dev -- --host` para entrenar: el servidor de desarrollo recarga la página
cada vez que el celular pierde la conexión al cambiar de aplicación. En cualquier caso, si el navegador recarga
la página, el entrenamiento en curso se retoma donde iba.

## Compilación

```bash
npm run build     # verifica tipos y genera la versión de producción en dist/
npm run preview   # sirve localmente la versión compilada (http://localhost:4173)
```

## Pruebas y verificación

```bash
npm test          # ejecuta las pruebas una vez (Vitest + Testing Library)
npm run test:watch
npm run typecheck # solo revisión de TypeScript
```

## Funcionalidades (v0.1)

- Crear, consultar, editar y eliminar rutinas (nombre y descripción opcional).
- Agregar, editar, eliminar y reordenar ejercicios dentro de una rutina (nombre, series, repeticiones y observaciones opcionales).
- Validación de formularios.
- Persistencia en LocalStorage: los datos se conservan al recargar o cerrar el navegador.
- Interfaz responsiva, pensada primero para móvil.
- Modo claro y nocturno (botón luna/sol del encabezado). Sin preferencia guardada, sigue el tema del sistema.

- Ocho rutinas iniciales de entrenamiento por intervalos ([initialRoutines.ts](src/modules/routines/data/initialRoutines.ts)), cargadas una sola vez y editables o eliminables como cualquier otra.

### Temporizador por intervalos (v0.2)

- Botón «Iniciar rutina» en las rutinas con parámetros de intervalos.
- Secuencia: preparación → entrenamiento → descanso (entre rondas) → descanso entre ciclos → fin. Sin descanso tras la última ronda ni tras el último ciclo; las etapas de 0 s se omiten.
- Duración total estimada antes de iniciar, anillo de cuenta regresiva, ronda/ciclo, siguiente etapa y progreso general.
- Colores: amarillo (preparación), verde (entrenamiento), azul (descanso), morado (descanso entre ciclos).
- Controles: iniciar, pausar, reanudar, reiniciar*, saltar etapa, finalizar*, sonidos on/off (*con confirmación).
- Sonidos con Web Audio API (últimos 3 s, inicio de entrenamiento, inicio de descanso, fin).
- Precisión por marcas temporales, resincronización al volver a la pestaña y Screen Wake Lock para mantener la pantalla encendida.
- El entrenamiento en curso se guarda y se retoma si la página se recarga.
- Para editar los parámetros de una rutina por intervalos: **Series = Ciclos**, **Repeticiones = Rondas**, y los tiempos se cambian en las Observaciones (p. ej. «Entrenamiento: 45 s»).

**Limitaciones del navegador:** con la pantalla bloqueada o la app en segundo plano, los móviles suspenden JavaScript, por lo que los sonidos no se reproducen en ese tiempo. El temporizador no se desfasa: al volver, muestra la etapa correcta. La solución definitiva llegará con la app móvil nativa (el núcleo en `src/modules/timer/core` no depende de React ni del DOM).

> Los datos viven solo en el navegador donde se crearon. Borrar los datos del sitio los elimina.

## Tecnologías

React 19 · TypeScript · Vite · CSS sin frameworks · Lucide Icons · Vitest

## Estructura

```
src/
├── app/                   # Raíz de la aplicación (aquí irá la navegación entre módulos)
├── components/
│   ├── layout/            # Encabezado y estructura general
│   └── ui/                # Componentes reutilizables: Button, Modal, FormField…
├── modules/
│   ├── timer/             # Temporizador por intervalos (independiente de rutinas)
│   │   ├── core/          # Lógica pura: plan de etapas, motor por marcas temporales, formato
│   │   ├── services/      # Sonidos (Web Audio API)
│   │   ├── hooks/         # useIntervalTimer, useTimerSounds, useWakeLock, useSoundPreference
│   │   └── components/    # Pantalla, anillo, controles, resumen
│   └── routines/          # Módulo de rutinas, independiente
│       ├── components/    # Tarjeta, lista, formulario, detalle, editor de ejercicios
│       ├── hooks/         # useRoutines: estado y operaciones CRUD
│       ├── pages/         # RoutinesPage
│       ├── services/      # Repositorio de datos (contrato + implementación LocalStorage)
│       ├── types/         # Tipos Routine, Exercise
│       ├── utils/         # Lógica del formulario y validación
│       ├── routines.css
│       └── index.ts       # API pública del módulo
├── services/storage/      # Acceso genérico a LocalStorage y claves
├── styles/                # Variables de diseño, estilos globales y de componentes
└── utils/                 # Utilidades compartidas (ids, arreglos, texto)
```

## Cómo crecer

- **Nuevo módulo** (p. ej. entrenamientos): crear `src/modules/<modulo>/` con la misma estructura y exponerlo desde su `index.ts`. Cuando haya más de una pantalla, agregar un router en `src/app/`.
- **Backend o base de datos**: implementar la interfaz `RoutineRepository` (`src/modules/routines/services/routineRepository.ts`) con llamadas a la API y cambiar la instancia exportada en `services/index.ts`. Los hooks y componentes no cambian, porque el contrato ya es asíncrono.
- **Formato de datos**: LocalStorage guarda `{ version, routines }` bajo la clave `dagofit.routines`. La versión 2 añade `routine.interval` (parámetros numéricos del temporizador). La migración desde v1 lee esos datos de las observaciones sin borrarlas y guarda una copia previa en `dagofit.routines.backup.v1`.
