import { gql } from '@apollo/client'

// Consultar usuarios y todos sus préstamos
export const OBTENER_USUARIOS_CON_PRESTAMOS = gql`
  query ObtenerUsuariosConPrestamos {
    usuarios {
      id
      nombre
      prestamos {
        id
        fechaPrestamo
        fechaDevolucion
        estado
        libro {
          id
          titulo
          autor
          isbn
        }
      }
    }
  }
`

// Consultar préstamos activos de un libro
export const OBTENER_PRESTAMOS_LIBRO = gql`
  query ObtenerPrestamosLibro($libroId: Int!) {
    prestamosLibro(libroId: $libroId) {
      id
      fechaPrestamo
      fechaDevolucion
      estado
      usuario {
        id
        nombre
      }
    }
  }
`
