import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { HashRouter } from 'react-router'
import { ApolloProvider } from '@apollo/client/react'

import App from './App.jsx'
import { store } from './store/store'
import { apolloClient } from './services/apolloClient'

import './index.css'

async function iniciarAplicacion() {
  const { worker } = await import('./mocks/browser')

  await worker.start({
    serviceWorker: {
      url: `${import.meta.env.BASE_URL}mockServiceWorker.js`,
    },

    // MSW 3: dejar pasar solicitudes sin handler
    onUnhandledFrame: 'bypass',
  })

  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Provider store={store}>
        <ApolloProvider client={apolloClient}>
          <HashRouter>
            <App />
          </HashRouter>
        </ApolloProvider>
      </Provider>
    </StrictMode>
  )
}

iniciarAplicacion().catch((error) => {
  console.error(
    'Error al iniciar Lecturas para Todos:',
    error
  )
})
