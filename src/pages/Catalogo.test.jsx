import {
  beforeEach,
  describe,
  expect,
  jest,
  test,
} from '@jest/globals'

import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'

import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'

import filtrosReducer from '../store/filtrosSlice'

import {
  obtenerLibros as servicioObtenerLibros,
  obtenerGeneros as servicioObtenerGeneros,
} from '../services/librosService'

import {
  obtenerLibrosConDisponibilidad,
  obtenerGeneros as obtenerGenerosSimulados,
} from '../mocks/datosBiblioteca'

import Catalogo from './Catalogo'

// Simulamos las respuestas del servicio REST.
// Probamos el funcionamiento real de la página.
jest.mock('../services/librosService', () => ({
  obtenerLibros: jest.fn(),
  obtenerGeneros: jest.fn(),
}))

// Simulamos los enlaces para evitar problemas
// de compatibilidad de React Router con Jest.
jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

const librosPrueba = obtenerLibrosConDisponibilidad()
const generosPrueba = obtenerGenerosSimulados()

function renderizarCatalogo() {
  const store = configureStore({
    reducer: {
      filtros: filtrosReducer,
    },
  })

  const resultado = render(
    <Provider store={store}>
      <Catalogo />
    </Provider>
  )

  return {
    ...resultado,
    store,
  }
}

describe('Página del Catálogo', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    servicioObtenerGeneros.mockResolvedValue(
      generosPrueba
    )

    servicioObtenerLibros.mockImplementation(
      async ({ genero = 'Todos' } = {}) => {
        if (genero === 'Todos') {
          return librosPrueba
        }

        return librosPrueba.filter(
          (libro) => libro.genero === genero
        )
      }
    )
  })

  test('consulta los libros mediante REST', async () => {
    renderizarCatalogo()

    await waitFor(() => {
      expect(servicioObtenerLibros).toHaveBeenCalled()
      expect(servicioObtenerGeneros).toHaveBeenCalled()
    })
  })

  test('muestra los libros del catálogo', async () => {
    renderizarCatalogo()

    expect(
      await screen.findByText('El faro de papel')
    ).toBeInTheDocument()

    expect(
      screen.getByText('La torre de cristal')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Órbita silenciosa')
    ).toBeInTheDocument()

    expect(
      screen.getByText('La última llave')
    ).toBeInTheDocument()
  })

  test('consulta los 12 libros disponibles', async () => {
    renderizarCatalogo()

    await waitFor(() => {
      expect(servicioObtenerLibros).toHaveBeenCalled()
    })

    const resultado = await servicioObtenerLibros.mock
      .results.at(-1).value

    expect(resultado).toHaveLength(12)
  })

  test('filtra el catálogo por Fantasía usando Redux', async () => {
    const { container, store } = renderizarCatalogo()

    await screen.findByText('El faro de papel')

    const selector = container.querySelector('select')

    expect(selector).not.toBeNull()

    fireEvent.change(selector, {
      target: {
        value: 'Fantasía',
      },
    })

    expect(
      store.getState().filtros.generoSeleccionado
    ).toBe('Fantasía')

    await waitFor(() => {
      expect(servicioObtenerLibros).toHaveBeenCalledWith(
        expect.objectContaining({
          genero: 'Fantasía',
        })
      )
    })

    expect(
      await screen.findByText('La torre de cristal')
    ).toBeInTheDocument()

    await waitFor(() => {
      expect(
        screen.queryByText('El faro de papel')
      ).not.toBeInTheDocument()
    })
  })

  test('busca un libro por su título', async () => {
    const { container, store } = renderizarCatalogo()

    await screen.findByText('El faro de papel')

    const buscador = container.querySelector(
      'input[type="search"], input[type="text"]'
    )

    expect(buscador).not.toBeNull()

    fireEvent.change(buscador, {
      target: {
        value: 'El faro',
      },
    })

    expect(
      store.getState().filtros.busqueda
    ).toBe('El faro')

    expect(
      screen.getByText('El faro de papel')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('La torre de cristal')
    ).not.toBeInTheDocument()
  })

  test('busca libros por nombre de autor', async () => {
    const { container } = renderizarCatalogo()

    await screen.findByText('El faro de papel')

    const buscador = container.querySelector(
      'input[type="search"], input[type="text"]'
    )

    fireEvent.change(buscador, {
      target: {
        value: 'Andrés Vega',
      },
    })

    expect(
      screen.getByText('La torre de cristal')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('El faro de papel')
    ).not.toBeInTheDocument()
  })

  test('no muestra libros cuando la búsqueda no coincide', async () => {
    const { container } = renderizarCatalogo()

    await screen.findByText('El faro de papel')

    const buscador = container.querySelector(
      'input[type="search"], input[type="text"]'
    )

    fireEvent.change(buscador, {
      target: {
        value: 'Libro que no existe',
      },
    })

    expect(
      screen.queryByText('El faro de papel')
    ).not.toBeInTheDocument()

    expect(
      screen.queryByText('La torre de cristal')
    ).not.toBeInTheDocument()
  })

  test('muestra un error cuando falla el servicio REST', async () => {
    servicioObtenerLibros.mockRejectedValue(
      new Error('Fallo simulado de REST')
    )

    renderizarCatalogo()

    expect(
      await screen.findByText(/Fallo simulado de REST/i)
    ).toBeInTheDocument()
  })

  test('acepta una respuesta sin libros', async () => {
    servicioObtenerLibros.mockResolvedValue([])

    renderizarCatalogo()

    await waitFor(() => {
      expect(servicioObtenerLibros).toHaveBeenCalled()
    })

    await waitFor(() => {
      expect(
        screen.queryByText('El faro de papel')
      ).not.toBeInTheDocument()
    })
  })
})
