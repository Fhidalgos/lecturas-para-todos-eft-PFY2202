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
} from '@testing-library/react'

import { useQuery } from '@apollo/client/react'

import { obtenerUsuariosConPrestamos } from '../mocks/datosBiblioteca'

import Usuarios from './Usuarios'

// Simulamos solamente la capa GraphQL.
// La lógica y la interfaz del componente se prueban realmente.
jest.mock('@apollo/client/react', () => ({
  useQuery: jest.fn(),
}))

jest.mock('../services/consultasBiblioteca', () => ({
  OBTENER_USUARIOS_CON_PRESTAMOS: {},
}))

// Sustituimos Link para probar la navegación
// sin necesitar configurar React Router en Jest.
jest.mock('react-router', () => ({
  Link: ({ to, children, ...props }) => (
    <a href={to} {...props}>
      {children}
    </a>
  ),
}))

const usuariosPrueba = obtenerUsuariosConPrestamos()

describe('Página de Usuarios y Préstamos', () => {
  beforeEach(() => {
    jest.clearAllMocks()

    useQuery.mockReturnValue({
      data: {
        usuarios: usuariosPrueba,
      },
      loading: false,
      error: undefined,
      refetch: jest.fn().mockResolvedValue({
        data: {
          usuarios: usuariosPrueba,
        },
      }),
    })
  })

  test('muestra el título de la página', () => {
    render(<Usuarios />)

    expect(
      screen.getByRole('heading', {
        name: 'Usuarios y préstamos',
      })
    ).toBeInTheDocument()
  })

  test('muestra los seis usuarios registrados', () => {
    render(<Usuarios />)

    expect(
      screen.getByText('Camila Torres')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Felipe Rojas')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Valentina Muñoz')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Diego Herrera')
    ).toBeInTheDocument()

    expect(
      screen.getByText('6 usuarios')
    ).toBeInTheDocument()
  })

  test('muestra la cantidad de préstamos registrados', () => {
    render(<Usuarios />)

    expect(
      screen.getByText('8')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Préstamos registrados')
    ).toBeInTheDocument()
  })

  test('muestra libros y fechas de préstamo', () => {
    render(<Usuarios />)

    // El faro de papel aparece dos veces porque
    // está prestado a Camila Torres y Felipe Rojas.
    const librosEncontrados = screen.getAllByText(
      'El faro de papel'
    )

    expect(librosEncontrados).toHaveLength(2)

    // Verificar las fechas del préstamo de Camila.
    expect(
      screen.getByText('01-12-2026')
    ).toBeInTheDocument()

    expect(
      screen.getByText('22-12-2026')
    ).toBeInTheDocument()
  })

  test('filtra usuarios por nombre', () => {
    render(<Usuarios />)

    const buscador = screen.getByRole('searchbox')

    fireEvent.change(buscador, {
      target: {
        value: 'Camila',
      },
    })

    expect(
      screen.getByText('Camila Torres')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Diego Herrera')
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('1 usuarios')
    ).toBeInTheDocument()
  })

  test('filtra los préstamos activos', () => {
    render(<Usuarios />)

    const selector = screen.getByLabelText(
      'Estado del préstamo'
    )

    fireEvent.change(selector, {
      target: {
        value: 'Activo',
      },
    })

    expect(
      screen.getByText('Camila Torres')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Devuelto')
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('6 usuarios')
    ).toBeInTheDocument()
  })

  test('filtra los préstamos devueltos', () => {
    render(<Usuarios />)

    const selector = screen.getByLabelText(
      'Estado del préstamo'
    )

    fireEvent.change(selector, {
      target: {
        value: 'Devuelto',
      },
    })

    expect(
      screen.getByText('Camila Torres')
    ).toBeInTheDocument()

    expect(
      screen.getByText('Valentina Muñoz')
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Diego Herrera')
    ).not.toBeInTheDocument()

    expect(
      screen.getByText('2 usuarios')
    ).toBeInTheDocument()
  })

  test('muestra un mensaje cuando no hay resultados', () => {
    render(<Usuarios />)

    const buscador = screen.getByRole('searchbox')

    fireEvent.change(buscador, {
      target: {
        value: 'Usuario inexistente',
      },
    })

    expect(
      screen.getByText('No encontramos usuarios')
    ).toBeInTheDocument()
  })

  test('muestra un indicador durante la carga', () => {
    useQuery.mockReturnValue({
      data: undefined,
      loading: true,
      error: undefined,
      refetch: jest.fn(),
    })

    render(<Usuarios />)

    expect(
      screen.getByRole('status')
    ).toHaveTextContent(
      'Cargando usuarios y préstamos...'
    )
  })

  test('muestra el error de GraphQL y permite reintentar', () => {
    const refetch = jest.fn().mockResolvedValue({
      data: {
        usuarios: usuariosPrueba,
      },
    })

    useQuery.mockReturnValue({
      data: undefined,
      loading: false,
      error: new Error('Servicio no disponible'),
      refetch,
    })

    render(<Usuarios />)

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Servicio no disponible')

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Reintentar',
      })
    )

    expect(refetch).toHaveBeenCalledTimes(1)
  })

  test('muestra un usuario sin préstamos registrados', () => {
    useQuery.mockReturnValue({
      data: {
        usuarios: [
          {
            id: 99,
            nombre: 'Usuario de prueba',
            prestamos: [],
          },
        ],
      },
      loading: false,
      error: undefined,
      refetch: jest.fn(),
    })

    render(<Usuarios />)

    expect(
      screen.getByText('Usuario de prueba')
    ).toBeInTheDocument()

    expect(
      screen.getByText(
        'Este usuario no tiene préstamos registrados.'
      )
    ).toBeInTheDocument()
  })

  test('contiene enlaces al detalle de los libros', () => {
    render(<Usuarios />)

    const enlaces = screen.getAllByRole('link', {
      name: 'Ver detalles del libro',
    })

    expect(enlaces.length).toBeGreaterThan(0)

    expect(enlaces[0]).toHaveAttribute(
      'href',
      '/libros/1'
    )
  })
})
