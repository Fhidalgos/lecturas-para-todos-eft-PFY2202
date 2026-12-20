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
  within,
} from '@testing-library/react'

import { useParams } from 'react-router'
import { useQuery } from '@apollo/client/react'

import { obtenerLibroPorId } from '../services/librosService'

import {
  obtenerLibrosConDisponibilidad,
  obtenerPrestamosActivosDeLibro,
} from '../mocks/datosBiblioteca'

import DetalleLibro from './DetalleLibro'

// Simulamos la llamada REST.
// El comportamiento del componente React se prueba realmente.
jest.mock('../services/librosService', () => ({
  obtenerLibroPorId: jest.fn(),
}))

// Simulamos las respuestas de Apollo GraphQL.
jest.mock('@apollo/client/react', () => ({
  useQuery: jest.fn(),
}))

// Simulamos el documento de consulta GraphQL.
jest.mock('../services/consultasBiblioteca', () => ({
  OBTENER_PRESTAMOS_LIBRO: {},
}))

// Simulamos los elementos de React Router.
jest.mock('react-router', () => ({
  useParams: jest.fn(),

  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

// Datos de prueba.
const librosPrueba = obtenerLibrosConDisponibilidad()

const libroPrincipal = librosPrueba.find(
  (libro) => libro.id === 1
)

const libroSinPrestamos = librosPrueba.find(
  (libro) => libro.id === 6
)

const prestamosPrueba = obtenerPrestamosActivosDeLibro(1)

// Respuesta simulada de GraphQL.
function respuestaGraphQL(prestamos = prestamosPrueba) {
  return {
    data: {
      prestamosLibro: prestamos,
    },

    loading: false,

    error: undefined,

    refetch: jest.fn().mockResolvedValue({
      data: {
        prestamosLibro: prestamos,
      },
    }),
  }
}

describe('Página de Detalle del Libro', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    // Libro predeterminado.
    useParams.mockReturnValue({
      id: '1',
    })

    // Respuesta REST predeterminada.
    obtenerLibroPorId.mockResolvedValue(
      libroPrincipal
    )

    // Respuesta GraphQL predeterminada.
    useQuery.mockReturnValue(
      respuestaGraphQL()
    )
  })

  // ------------------------------------
  // PRUEBAS DE INTEGRACIÓN REST
  // ------------------------------------

  test('consulta el libro por REST', async () => {
    render(<DetalleLibro />)

    await waitFor(() => {
      expect(obtenerLibroPorId).toHaveBeenCalledWith(
        1,
        expect.objectContaining({
          signal: expect.any(Object),
        })
      )
    })

    // Esperamos a que termine la actualización de React.
    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // PRUEBAS DE INTEGRACIÓN GRAPHQL
  // ------------------------------------

  test('consulta GraphQL con el ID correcto', async () => {
    render(<DetalleLibro />)

    await waitFor(() => {
      expect(useQuery).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          variables: {
            libroId: 1,
          },
          skip: false,
        })
      )
    })

    // También esperamos la actualización REST pendiente.
    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // INFORMACIÓN GENERAL DEL LIBRO
  // ------------------------------------

  test('muestra el título, autor, género e ISBN', async () => {
    render(<DetalleLibro />)

    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()

    expect(
      screen.getByText('Elena Morales')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Novela')
    ).toBeInTheDocument()

    expect(
      screen.getByText('ISBN: 9780000000019')
    ).toBeInTheDocument()
  })

  test('muestra correctamente las copias del libro', async () => {
    render(<DetalleLibro />)

    const disponibilidad = await screen.findByRole(
      'region',
      {
        name: 'Disponibilidad del libro',
      }
    )

    expect(
      within(disponibilidad).getByText('5')
    ).toBeInTheDocument()

    expect(
      within(disponibilidad).getByText('3')
    ).toBeInTheDocument()

    expect(
      within(disponibilidad).getByText('2')
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // PRÉSTAMOS ACTIVOS
  // ------------------------------------

  test('muestra los usuarios con préstamos activos', async () => {
    render(<DetalleLibro />)

    expect(
      await screen.findByText('Camila Torres')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Felipe Rojas')
    ).toBeInTheDocument()
  })

  test('muestra las fechas de préstamo y devolución', async () => {
    render(<DetalleLibro />)

    expect(
      await screen.findByText('01-12-2026')
    ).toBeInTheDocument()

    expect(
      screen.getByText('22-12-2026')
    ).toBeInTheDocument()

    expect(
      screen.getByText('05-12-2026')
    ).toBeInTheDocument()

    expect(
      screen.getByText('26-12-2026')
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // ESTADOS DE CARGA
  // ------------------------------------

  test('muestra el estado de carga de REST', async () => {
    render(<DetalleLibro />)

    // Comprobamos el indicador de carga inicial.
    expect(
      screen.getByRole('status')
    ).toHaveTextContent(
      'Cargando información del libro...'
    )

    // Esperamos a que React termine de actualizar el estado.
    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()
  })

  test('muestra el estado de carga de GraphQL', async () => {
    useQuery.mockReturnValue({
      data: undefined,
      loading: true,
      error: undefined,
      refetch: jest.fn(),
    })

    render(<DetalleLibro />)

    expect(
      await screen.findByText('Consultando préstamos...')
    ).toBeInTheDocument()

    // Verificamos también que REST haya terminado.
    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // LIBRO SIN PRÉSTAMOS
  // ------------------------------------

  test('muestra el mensaje cuando no hay préstamos activos', async () => {
    useParams.mockReturnValue({
      id: '6',
    })

    obtenerLibroPorId.mockResolvedValue(
      libroSinPrestamos
    )

    useQuery.mockReturnValue(
      respuestaGraphQL([])
    )

    render(<DetalleLibro />)

    expect(
      await screen.findByText(
        'Este libro no tiene préstamos activos.'
      )
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        name: 'Guardianes del amanecer',
      })
    ).toBeInTheDocument()
  })

  // ------------------------------------
  // ERRORES DE GRAPHQL
  // ------------------------------------

  test('muestra los errores de GraphQL y permite reintentar', async () => {
    const refetch = jest.fn().mockResolvedValue({
      data: {
        prestamosLibro: prestamosPrueba,
      },
    })

    useQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error: new Error('Error simulado de GraphQL'),
      refetch,
    })

    render(<DetalleLibro />)

    expect(
      await screen.findByText(
        'Error simulado de GraphQL'
      )
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      })
    )

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  // ------------------------------------
  // ERRORES DE REST
  // ------------------------------------

  test('muestra un error cuando falla REST', async () => {
    obtenerLibroPorId.mockRejectedValue(
      new Error('Error simulado de REST')
    )

    render(<DetalleLibro />)

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Error simulado de REST'
    )
  })

  test('permite reintentar después de un error REST', async () => {
    obtenerLibroPorId
      .mockRejectedValueOnce(
        new Error('Error temporal')
      )
      .mockResolvedValueOnce(
        libroPrincipal
      )

    render(<DetalleLibro />)

    expect(
      await screen.findByText('Error temporal')
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      })
    )

    expect(
      await screen.findByRole('heading', {
        name: 'El faro de papel',
      })
    ).toBeInTheDocument()

    expect(
      obtenerLibroPorId
    ).toHaveBeenCalledTimes(2)
  })

  // ------------------------------------
  // LIBRO NO ENCONTRADO
  // ------------------------------------

  test('muestra un mensaje si el libro no existe', async () => {
    obtenerLibroPorId.mockResolvedValue(null)

    render(<DetalleLibro />)

    expect(
      await screen.findByRole('heading', {
        name: 'Libro no encontrado',
      })
    ).toBeInTheDocument()
  })

  test('rechaza identificadores inválidos', () => {
    useParams.mockReturnValue({
      id: 'abc',
    })

    render(<DetalleLibro />)

    expect(
      screen.getByRole('heading', {
        name: 'Identificador de libro inválido',
      })
    ).toBeInTheDocument()

    expect(
      obtenerLibroPorId
    ).not.toHaveBeenCalled()

    expect(useQuery).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({
        skip: true,
      })
    )
  })

  // ------------------------------------
  // NAVEGACIÓN
  // ------------------------------------

  test('incluye el enlace para volver al catálogo', async () => {
    render(<DetalleLibro />)

    await screen.findByRole('heading', {
      name: 'El faro de papel',
    })

    expect(
      screen.getByRole('link', {
        name: /Volver al catálogo/i,
      })
    ).toHaveAttribute(
      'href',
      '/catalogo'
    )
  })

  // ------------------------------------
  // CANCELACIÓN DE SOLICITUDES
  // ------------------------------------

  test('cancela la solicitud REST al desmontar el componente', async () => {
    const { unmount } = render(
      <DetalleLibro />
    )

    await screen.findByRole('heading', {
      name: 'El faro de papel',
    })

    const opciones = obtenerLibroPorId.mock.calls[0][1]
    const signal = opciones.signal

    expect(signal.aborted).toBe(false)

    unmount()

    expect(signal.aborted).toBe(true)
  })
})
