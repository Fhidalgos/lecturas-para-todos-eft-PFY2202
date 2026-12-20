import { http, HttpResponse } from 'msw/http'
import { graphql } from 'msw/graphql'

import {
  obtenerLibrosConDisponibilidad,
  obtenerGeneros,
  obtenerUsuariosConPrestamos,
  obtenerPrestamosActivosDeLibro,
} from './datosBiblioteca'

const apiGraphQL = graphql.link('*/graphql')

export const handlers = [
  // REST: consultar los géneros literarios
  http.get('*/api/generos', () => {
    return HttpResponse.json(obtenerGeneros())
  }),

  // REST: consultar libros y filtrar por género
  http.get('*/api/libros', ({ request }) => {
    const url = new URL(request.url)
    const genero = url.searchParams.get('genero')

    let resultado = obtenerLibrosConDisponibilidad()

    if (genero && genero !== 'Todos') {
      resultado = resultado
        .filter((libro) => libro.genero === genero)
        .slice(0, 10)
    }

    return HttpResponse.json(resultado)
  }),

  // REST: consultar un libro específico
  http.get('*/api/libros/:id', ({ params }) => {
    const libro = obtenerLibrosConDisponibilidad().find(
      (item) => item.id === Number(params.id)
    )

    if (!libro) {
      return HttpResponse.json(
        { mensaje: 'Libro no encontrado' },
        { status: 404 }
      )
    }

    return HttpResponse.json(libro)
  }),

  // GraphQL: consultar usuarios y sus préstamos
  apiGraphQL.query('ObtenerUsuariosConPrestamos', () => {
    return HttpResponse.json({
      data: {
        usuarios: obtenerUsuariosConPrestamos(),
      },
    })
  }),

  // GraphQL: consultar usuarios con copias actualmente prestadas
  apiGraphQL.query('ObtenerPrestamosLibro', ({ variables }) => {
    return HttpResponse.json({
      data: {
        prestamosLibro: obtenerPrestamosActivosDeLibro(
          variables.libroId
        ),
      },
    })
  }),
]
