import { createSlice } from '@reduxjs/toolkit'

const estadoInicial = {
  generoSeleccionado: 'Todos',
  busqueda: '',
}

const filtrosSlice = createSlice({
  name: 'filtros',
  initialState: estadoInicial,
  reducers: {
    seleccionarGenero: (state, action) => {
      state.generoSeleccionado = action.payload
    },

    actualizarBusqueda: (state, action) => {
      state.busqueda = action.payload
    },

    limpiarFiltros: () => estadoInicial,
  },
})

export const {
  seleccionarGenero,
  actualizarBusqueda,
  limpiarFiltros,
} = filtrosSlice.actions

export default filtrosSlice.reducer
