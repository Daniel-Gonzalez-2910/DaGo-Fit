import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from './App';
import { STORAGE_KEYS } from '../services/storage/storageKeys';
import { INITIAL_ROUTINES, INITIAL_ROUTINES_VERSION } from '../modules/routines/data/initialRoutines';

const storedRoutines = () => JSON.parse(localStorage.getItem(STORAGE_KEYS.routines) ?? '{"routines":[]}').routines;
const type = (element: HTMLElement, value: string) => fireEvent.change(element, { target: { value } });
const click = (element: HTMLElement) => fireEvent.click(element);

describe('Flujo completo de rutinas', () => {
  beforeEach(() => {
    localStorage.clear();
    // Simula que las rutinas iniciales ya se cargaron y fueron eliminadas, para partir de cero.
    localStorage.setItem(STORAGE_KEYS.routinesSeedVersion, String(INITIAL_ROUTINES_VERSION));
  });
  afterEach(cleanup);

  it('crea, consulta, edita, reordena, persiste y elimina una rutina', async () => {
    const { unmount } = render(<App />);

    // Estado vacío
    expect(await screen.findByText('Aún no tienes rutinas')).toBeTruthy();
    expect(screen.getByRole('banner').textContent).toContain('DaGoFit');

    // Crear: la validación impide guardar un formulario vacío
    click(screen.getByRole('button', { name: 'Nueva rutina' }));
    let dialog = screen.getByRole('dialog', { name: 'Nueva rutina' });
    click(within(dialog).getByRole('button', { name: 'Crear rutina' }));
    expect(await within(dialog).findByText('Escribe un nombre para la rutina.')).toBeTruthy();
    expect(within(dialog).getByText('Escribe el nombre del ejercicio.')).toBeTruthy();

    type(within(dialog).getByLabelText('Nombre'), 'Pierna');
    type(within(dialog).getByLabelText('Nombre del ejercicio'), 'Sentadilla');
    type(within(dialog).getByLabelText('Series'), '4');
    click(within(dialog).getByRole('button', { name: 'Agregar ejercicio' }));
    const exerciseNames = within(dialog).getAllByLabelText('Nombre del ejercicio');
    expect(exerciseNames).toHaveLength(2);
    type(exerciseNames[1], 'Zancadas');
    type(within(dialog).getAllByLabelText('Repeticiones')[1], '15');
    click(within(dialog).getByRole('button', { name: 'Subir ejercicio 2' }));
    click(within(dialog).getByRole('button', { name: 'Crear rutina' }));

    const card = await screen.findByRole('article', { name: 'Pierna' });
    expect(within(card).getByText('2 ejercicios')).toBeTruthy();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(storedRoutines()[0].exercises.map((exercise: { name: string }) => exercise.name)).toEqual([
      'Zancadas',
      'Sentadilla',
    ]);

    // Persistencia: al volver a montar la app, los datos siguen ahí
    unmount();
    render(<App />);
    const reloadedCard = await screen.findByRole('article', { name: 'Pierna' });

    // Consultar
    click(within(reloadedCard).getByRole('button', { name: 'Ver' }));
    dialog = screen.getByRole('dialog', { name: 'Pierna' });
    const items = within(dialog).getAllByRole('listitem');
    expect(items[0].textContent).toContain('Zancadas');
    expect(items[0].textContent).toContain('15 repeticiones');
    expect(items[1].textContent).toContain('4 series');

    // Editar desde el detalle: renombrar y eliminar un ejercicio
    click(within(dialog).getByRole('button', { name: 'Editar' }));
    dialog = screen.getByRole('dialog', { name: 'Editar rutina' });
    type(within(dialog).getByLabelText('Nombre'), 'Pierna fuerte');
    click(within(dialog).getByRole('button', { name: 'Eliminar ejercicio 1' }));
    click(within(dialog).getByRole('button', { name: 'Guardar cambios' }));

    const editedCard = await screen.findByRole('article', { name: 'Pierna fuerte' });
    expect(within(editedCard).getByText('1 ejercicio')).toBeTruthy();
    expect(storedRoutines()[0].name).toBe('Pierna fuerte');

    // Eliminar con confirmación
    click(within(editedCard).getByRole('button', { name: 'Eliminar Pierna fuerte' }));
    dialog = screen.getByRole('dialog', { name: 'Eliminar rutina' });
    click(within(dialog).getByRole('button', { name: 'Eliminar' }));

    expect(await screen.findByText('Aún no tienes rutinas')).toBeTruthy();
    expect(storedRoutines()).toEqual([]);
  });

  it('muestra las rutinas iniciales en el primer uso sin duplicarlas al recargar', async () => {
    localStorage.clear();
    const { unmount } = render(<App />);
    expect(await screen.findByText('8 rutinas')).toBeTruthy();
    for (const routine of INITIAL_ROUTINES) {
      expect(screen.getByRole('article', { name: routine.name })).toBeTruthy();
    }

    unmount();
    render(<App />);
    expect(await screen.findByText('8 rutinas')).toBeTruthy();
    expect(storedRoutines()).toHaveLength(8);
  });

  it('inicia una rutina con intervalos y regresa a mis rutinas', async () => {
    localStorage.clear();
    render(<App />);
    expect(await screen.findAllByRole('button', { name: 'Iniciar rutina' })).toHaveLength(8);

    const card = screen.getByRole('article', { name: 'Flexiones' });
    click(within(card).getByRole('button', { name: 'Iniciar rutina' }));

    expect(screen.getByRole('heading', { name: 'Flexiones' })).toBeTruthy();
    expect(screen.getByText('10:28')).toBeTruthy(); // duración total estimada
    expect(screen.getByRole('button', { name: 'Iniciar' })).toBeTruthy();

    click(screen.getByRole('button', { name: 'Mis rutinas' }));
    expect(await screen.findByText('8 rutinas')).toBeTruthy();
  });

  it('retoma el entrenamiento en curso si la página se recarga', async () => {
    localStorage.clear();
    const { unmount } = render(<App />);
    const card = await screen.findByRole('article', { name: 'Cardio' });
    click(within(card).getByRole('button', { name: 'Iniciar rutina' }));
    click(screen.getByRole('button', { name: 'Iniciar' }));
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy();

    // Simula que el navegador descartó la pestaña y la vuelve a cargar.
    unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Cardio' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Pausar' })).toBeTruthy();

    // Al finalizar y salir, ya no se restaura.
    click(screen.getByRole('button', { name: 'Finalizar entrenamiento' }));
    click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Finalizar' }));
    click(screen.getByRole('button', { name: 'Volver a mis rutinas' }));
    expect(localStorage.getItem(STORAGE_KEYS.activeTimerSession)).toBeNull();
  });
});
