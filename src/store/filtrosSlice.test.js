import { describe, expect, test } from '@jest/globals'

import filtrosReducer, {
  seleccionarGenero,
  actualizarBusqueda,
  limpiarFiltros,
} from './filtrosSlice'

describe('Redux - Filtros del catálogo', () => {
  test('inicia con los filtros predeterminados', () => {
    const estado = filtrosReducer(undefined, {
      type: '@@INIT',
    })

    expect(estado).toEqual({
      generoSeleccionado: 'Todos',
      busqueda: '',
    })
  })

  test('permite seleccionar un género literario', () => {
    const estado = filtrosReducer(
      undefined,
      seleccionarGenero('Fantasía')
    )

    expect(estado.generoSeleccionado).toBe('Fantasía')
  })

  test('permite actualizar la búsqueda', () => {
    const estado = filtrosReducer(
      undefined,
      actualizarBusqueda('El faro')
    )

    expect(estado.busqueda).toBe('El faro')
  })

  test('limpia los filtros correctamente', () => {
    const estadoInicial = {
      generoSeleccionado: 'Misterio',
      busqueda: 'La última llave',
    }

    const estado = filtrosReducer(
      estadoInicial,
      limpiarFiltros()
    )

    expect(estado).toEqual({
      generoSeleccionado: 'Todos',
      busqueda: '',
    })
  })
})
